"use strict";
/*
 * Camada de dados do site Mult Portas.
 *
 * - Sem configuração em config.js: modo local (localStorage), como hoje.
 * - Com url + anonKey: usa Supabase Auth e as tabelas profiles,
 *   marketing_days e messages (ver supabase-schema.sql), mantendo o
 *   localStorage como cache/fallback de leitura.
 *
 * A manutenção continua abrindo somente com admin/admin. Criar conta
 * no Supabase usa signUp em um cliente secundário (sem derrubar a
 * sessão atual); excluir conta e redefinir senha de outra pessoa
 * exigem service_role e, por segurança, devem ser feitos por uma
 * Edge Function ou pelo painel do Supabase — nunca no navegador.
 */
(function () {
  const cfg = window.MP_SUPABASE_CONFIG || {};
  const configurado = Boolean(
    typeof cfg.url === "string" && cfg.url.trim() &&
    typeof cfg.anonKey === "string" && cfg.anonKey.trim()
  );

  let client = null;
  let clientPromise = null;
  let perfilAtual = null;

  const emailDoUsuario = (username) =>
    String(username || "").trim().toLowerCase() + "@multportas.local";

  function carregarSdk() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      s.onload = resolve;
      s.onerror = () => reject(new Error("Não foi possível carregar o Supabase."));
      document.head.appendChild(s);
    });
  }

  async function obterClient() {
    if (!configurado) return null;
    if (client) return client;
    if (!clientPromise) {
      clientPromise = carregarSdk().then(() => {
        client = window.supabase.createClient(cfg.url.trim(), cfg.anonKey.trim());
        return client;
      });
    }
    return clientPromise;
  }

  async function buscarPerfil(sb, userId) {
    const { data, error } = await sb
      .from("profiles")
      .select("id, username, nome, role, active, appearance")
      .eq("id", userId)
      .single();
    if (error) throw error;
    return data;
  }

  async function entrar(username, password) {
    const sb = await obterClient();
    if (!sb) return null;
    const { data, error } = await sb.auth.signInWithPassword({
      email: emailDoUsuario(username),
      password
    });
    if (error) throw error;
    perfilAtual = await buscarPerfil(sb, data.user.id);
    if (!perfilAtual.active) {
      await sb.auth.signOut();
      perfilAtual = null;
      throw new Error("Conta desativada. Fale com a manutenção.");
    }
    return perfilAtual;
  }

  async function sair() {
    perfilAtual = null;
    const sb = await obterClient().catch(() => null);
    if (sb) await sb.auth.signOut().catch(() => {});
  }

  async function sessaoAtual() {
    const sb = await obterClient();
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    if (!data.session) return null;
    if (!perfilAtual || perfilAtual.id !== data.session.user.id) {
      perfilAtual = await buscarPerfil(sb, data.session.user.id);
    }
    return perfilAtual.active ? perfilAtual : null;
  }

  function diaParaLinha(userId, day, v) {
    return {
      user_id: userId,
      day,
      interagindo: v.interagindo || 0,
      nao_interagindo: v.naoInteragindo || 0,
      via_fone: v.viaFone || 0,
      presencial_novo: v.presencialNovo || 0,
      presencial_cliente: v.presencialCliente || 0
    };
  }

  function linhaParaDia(r) {
    return {
      interagindo: r.interagindo || 0,
      naoInteragindo: r.nao_interagindo || 0,
      viaFone: r.via_fone || 0,
      presencialNovo: r.presencial_novo || 0,
      presencialCliente: r.presencial_cliente || 0
    };
  }

  async function carregarDados() {
    const perfil = await sessaoAtual();
    if (!perfil) return null;
    const sb = await obterClient();
    const [dias, msgs, estado] = await Promise.all([
      sb.from("marketing_days").select("*").eq("user_id", perfil.id).order("day"),
      sb.from("messages").select("*").eq("user_id", perfil.id).order("sort_order"),
      sb.from("user_state").select("state").eq("user_id", perfil.id).maybeSingle()
        .then(r => r, () => ({ data: null }))
    ]);
    if (dias.error) throw dias.error;
    if (msgs.error) throw msgs.error;
    const marketing = {};
    (dias.data || []).forEach(r => { marketing[r.day] = linhaParaDia(r); });
    return {
      perfil,
      marketing,
      mensagens: (msgs.data || []).map(r => ({
        id: r.id, titulo: r.title, categoria: r.category,
        texto: r.body, favorito: Boolean(r.favorite)
      })),
      aparencia: perfil.appearance || null,
      estado: (estado && estado.data && estado.data.state) || null
    };
  }

  let syncTimer = null;
  function sincronizar(dados) {
    if (!configurado || !perfilAtual) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(async () => {
      try {
        const sb = await obterClient();
        const linhas = Object.entries(dados.marketing || {})
          .map(([day, v]) => diaParaLinha(perfilAtual.id, day, v));
        if (linhas.length) {
          const { error } = await sb.from("marketing_days")
            .upsert(linhas, { onConflict: "user_id,day" });
          if (error) throw error;
        }
        // Mensagens: substitui o conjunto do usuário pelo estado atual.
        await sb.from("messages").delete().eq("user_id", perfilAtual.id);
        const msgs = (dados.mensagens || []).map((m, i) => ({
          user_id: perfilAtual.id,
          title: m.titulo, category: m.categoria, body: m.texto,
          favorite: Boolean(m.favorito), sort_order: i
        }));
        if (msgs.length) {
          const { error } = await sb.from("messages").insert(msgs);
          if (error) throw error;
        }
        const { marketing, mensagens, aparencia, ...estadoModulos } = dados;
        await sb.from("user_state").upsert(
          { user_id: perfilAtual.id, state: estadoModulos },
          { onConflict: "user_id" }).then(r => r, () => null);
        if (dados.aparencia) {
          await sb.from("profiles")
            .update({ appearance: dados.aparencia })
            .eq("id", perfilAtual.id);
        }
      } catch (e) {
        // Cache local continua valendo; próxima alteração tenta de novo.
        console.warn("Supabase: sincronização adiada.", e);
      }
    }, 600);
  }

  async function criarConta({ nome, username, password }) {
    if (!configurado) return null;
    await carregarSdk();
    // Cliente secundário sem persistência: criar a conta não derruba
    // a sessão de quem está na manutenção.
    const sb = window.supabase.createClient(cfg.url.trim(), cfg.anonKey.trim(), {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data, error } = await sb.auth.signUp({
      email: emailDoUsuario(username),
      password,
      options: { data: { username, nome } }
    });
    if (error) throw error;
    if (!data.user) throw new Error("Conta criada, aguardando confirmação no Supabase.");
    // Se o trigger do schema não tiver criado o perfil, cria agora
    // com a sessão do próprio usuário recém-criado.
    const { error: erroPerfil } = await sb.from("profiles").upsert({
      id: data.user.id, username, nome, role: "vendedor", active: true
    }, { onConflict: "id" });
    if (erroPerfil) throw erroPerfil;
    await sb.auth.signOut().catch(() => {});
    return data.user;
  }

  async function listarPerfis() {
    const sb = await obterClient();
    if (!sb) return null;
    const { data, error } = await sb.from("profiles")
      .select("id, username, nome, role, active")
      .order("nome");
    if (error) throw error;
    return data;
  }

  async function atualizarPerfil(id, campos) {
    const sb = await obterClient();
    if (!sb) return null;
    const { error } = await sb.from("profiles").update(campos).eq("id", id);
    if (error) throw error;
  }

  window.MPBackend = {
    configurado,
    entrar,
    sair,
    sessaoAtual,
    carregarDados,
    sincronizar,
    criarConta,
    listarPerfis,
    atualizarPerfil,
    perfil: () => perfilAtual
  };
})();

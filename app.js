"use strict";
const $ = (id) => document.getElementById(id);
const CHAVE_CONTAS = "mpn_contas_v1";
const CHAVE_SESSAO = "mpn_sessao_v1";
const CHAVE_MANUT = "mpn_manut_v1";
const dadosKey = (user) => "mpn_dados_" + user;

const MENSAGENS_PADRAO = [
  ["Primeiro contato","Primeiro contato","Oi, [nome]! Tudo bem? Sou o Ícaro, consultor da Mult Portas. Me conta um pouco do que você está precisando: é porta, janela ou os dois? E é para construção ou reforma?"],
  ["Pedir cidade","Primeiro contato","Perfeito! Você é de qual cidade? Assim já confirmo a entrega e te passo tudo certinho."],
  ["Pedir medidas","Orçamento","Oi! Tudo bem? Passando para ver se você conseguiu tirar aquelas medidas do vão. Assim que me mandar a largura, altura e a espessura da parede (ou do batente), já monto a cotação certinha para você!"],
  ["Orçamento enviado","Orçamento","Prontinho, [nome]! Te mandei o orçamento com todos os itens detalhados. Qualquer dúvida sobre medida, modelo ou condição de pagamento, pode me chamar por aqui que eu te explico."],
  ["Resumo de preço em texto","Orçamento","Resumindo pra ficar fácil de você comparar: [produto] [medida], [cor/material], completa com batente, por R$ [valor]. No cartão consigo parcelar e à vista no Pix tem condição especial. Quer que eu te passe as duas opções?"],
  ["Cliente comparando orçamento","Orçamento","Entendo, [nome], é importante comparar mesmo. Se ficar confortável para você, me manda o outro orçamento que eu confiro item por item. Sendo a mesma qualidade e medida, vejo o que consigo melhorar para você fechar comigo."],
  ["Aguardando fábrica (personalizado)","Orçamento","Oi, [nome]! Passando para te dar um posicionamento. A fábrica ainda não me retornou sobre a peça personalizada, mas já estou cobrando eles. Assim que me passarem a confirmação e o valor, te aviso aqui na hora."],
  ["Retomada dia 1","Retomada","Oi, [nome]! Ontem você me perguntou sobre [porta/janela]. Fiquei com uma dúvida pra te mandar a melhor opção: é pra reforma ou construção?"],
  ["Retomada dia 3","Retomada","[Nome], separei uma foto de um caso parecido com o seu. Te mando por aqui?"],
  ["Retomada dia 7","Retomada","Oi, [nome]! Ainda tenho a entrega de [dia] disponível pra você. Quer que eu reserve?"],
  ["Retomada depois de demora","Retomada","Oi, [nome]! Tudo bem? Te peço desculpa pela demora no retorno, a loja estava bem movimentada esses dias. Ainda posso te ajudar com [produto]? Retomo de onde paramos agora mesmo."],
  ["Cliente do feirão de sábado","Retomada","Oi, [nome]! Tudo bem? Sou o Ícaro, da Mult Portas. A gente se falou no feirão de sábado e você comentou que retornaria na segunda para fechar. Passando só para saber se ainda tem interesse no [produto] que você viu aqui. Se tiver, consigo verificar se ainda mantenho a condição do feirão para você. É só me chamar por aqui!"],
  ["Encerramento do roteiro","Retomada","[Nome], vou deixar seu atendimento pausado por aqui para não ficar te incomodando, sem compromisso. Se ainda fizer sentido, é só me chamar que eu retomo de onde paramos."],
  ["Encerramento formal","Retomada","Olá, bom dia. Como não tivemos um retorno até o momento, estou finalizando nosso contato. Referente ao nosso orçamento, fico inteiramente à disposição caso deseje retomar essa conversa em futuro próximo. Será um prazer poder te auxiliar no momento mais oportuno para você. 🤝"],
  ["Fechamento (sinal de compra)","Fechamento e entrega","Ótimo, [nome]! Para deixar tudo reservado, só preciso confirmar o lado de abertura e a forma de pagamento que fica melhor para você: Pix à vista ou cartão parcelado?"],
  ["Pagamento confirmado","Fechamento e entrega","Pagamento confirmado, [nome], obrigado pela confiança! Seu pedido já entrou na programação e te aviso aqui assim que sair para entrega."],
  ["Confirmar entrega","Fechamento e entrega","Bom dia. A equipe de expedição está buscando contato para organizar a sua entrega, que está prevista para hoje. Seria possível confirmarmos? É importante lembrar que a entrega acontece após a sua confirmação, e que, por seguirmos uma programação de rota, não conseguimos agendar um horário específico."],
  ["Garantias","Informações","Funcionamento das garantias:\n5 anos para pintura e perfis.\n1 ano para acessórios (fechadura, roldanas, braços articulados e fechos).\n1 ano para vedações (borrachas, escovas, silicone e vedações)."],
  ["Pós-venda","Pós-venda","Oi, [nome]! Tudo bem? Passando para saber se chegou tudo certinho e se ficou do jeito que você esperava. Qualquer dúvida na instalação, pode me chamar."],
  ["Pedir indicação/avaliação","Pós-venda","Que bom que gostou, [nome]! Se puder me indicar para alguém que esteja construindo ou reformando, fico muito agradecido. E qualquer outra peça que precisar, é só chamar."]
].map(([titulo, categoria, texto], i) => ({ id: "padrao-" + i, titulo, categoria, texto, favorito: false }));

const DIA_PADRAO = { interagindo:0, naoInteragindo:0, viaFone:0, presencialNovo:0,
  presencialCliente:0 };
// Ordem da lista do Marketing diário, igual ao guia atual.
// O total é soma automática de interagindo + não interagindo.
const CONTADORES = [
  { campo: "total", rotulo: "Contatos novos total", descricao: "Clientes novos que entraram na plataforma hoje.", total: true },
  { campo: "interagindo", rotulo: "Contatos interagindo", descricao: "Clientes que estão respondendo à conversa." },
  { campo: "naoInteragindo", rotulo: "Contatos não interagindo", descricao: "Clientes que ainda não responderam." },
  { campo: "viaFone", rotulo: "Contatos via fone", descricao: "Atendimentos realizados por telefone." },
  { campo: "presencialNovo", rotulo: "Atendimentos presenciais novos", descricao: "Novos clientes atendidos pessoalmente." },
  { campo: "presencialCliente", rotulo: "Atendimentos presenciais já cliente", descricao: "Clientes da casa atendidos pessoalmente." }
];
function normalizarDia(v) {
  const d = { ...DIA_PADRAO, ...(v || {}) };
  // Campos antigos fora do Marketing diário atual: não carregar para a tela.
  delete d.orcamentos; delete d.vendas; delete d.followups;
  return d;
}
function totalContatos(dia) { return (dia.interagindo || 0) + (dia.naoInteragindo || 0); }

let sessao = null; // {user, impersonando:boolean}
let manutLogado = false;

function lerJSON(chave, padrao) { try { const v = localStorage.getItem(chave); return v ? JSON.parse(v) : padrao; } catch { return padrao; } }
function gravarJSON(chave, valor) { localStorage.setItem(chave, JSON.stringify(valor)); }
function contas() { return lerJSON(CHAVE_CONTAS, []); }
function salvarContas(c) { gravarJSON(CHAVE_CONTAS, c); }
function contaAtual() { return contas().find(c => c.user === (sessao && sessao.user)); }

async function hash(texto) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.remove("oculto"); setTimeout(() => t.classList.add("oculto"), 2200); }
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); }
  catch { const ta = document.createElement("textarea"); ta.value = texto; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
  toast("Copiado!");
}
function hoje() { return new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }); }
function fmtData(iso) { const [a,m,d] = iso.split("-"); return `${d}/${m}/${a}`; }

const APARENCIA_VERSAO = 2;
const APARENCIA_PADRAO = { cor: "#174E42", tema: "claro", fonte: 16, densidade: "normal", raio: 18, versao: APARENCIA_VERSAO };
const PALETA = ["#174E42","#173F5E","#2563A8","#2E7D5B","#7A9B3A","#CFE39A","#C98A2B","#B85C38","#A63D40","#7C4D8C","#3A3A3A","#8A6D4B"];

function migrarAparencia(a) {
  // Migração única (versão 2): tema/cor antigos são resetados para o novo
  // padrão claro verde, preservando fonte, espaçamento e cantos. Tema escuro
  // só volta se a pessoa escolher de novo na Aparência depois desta versão.
  if (!a || typeof a !== "object") return { ...APARENCIA_PADRAO };
  if (a.versao !== APARENCIA_VERSAO) {
    return { ...APARENCIA_PADRAO,
      fonte: a.fonte ?? APARENCIA_PADRAO.fonte,
      densidade: a.densidade ?? APARENCIA_PADRAO.densidade,
      raio: a.raio ?? APARENCIA_PADRAO.raio };
  }
  return { ...APARENCIA_PADRAO, ...a, versao: APARENCIA_VERSAO };
}
function dadosConta() {
  const d = lerJSON(dadosKey(sessao.user), null);
  if (d) {
    d.marketing = d.marketing || {};
    Object.keys(d.marketing).forEach(data => { d.marketing[data] = normalizarDia(d.marketing[data]); });
    const migrada = migrarAparencia(d.aparencia);
    if (JSON.stringify(migrada) !== JSON.stringify(d.aparencia)) { d.aparencia = migrada; salvarDados(d); }
    else d.aparencia = migrada;
    return d;
  }
  return { marketing: {}, mensagens: JSON.parse(JSON.stringify(MENSAGENS_PADRAO)), aparencia: { ...APARENCIA_PADRAO } };
}
function tintaDaCor(hex) {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.6 ? "#000" : "#fff";
}
function aplicarAparencia(a) {
  const r = document.documentElement;
  r.style.setProperty("--accent", a.cor);
  r.style.setProperty("--accent-ink", tintaDaCor(a.cor));
  r.style.setProperty("--accent-suave", a.cor + "26");
  r.style.setProperty("--fonte", a.fonte + "px");
  r.style.setProperty("--radius", a.raio + "px");
  r.dataset.tema = a.tema;
  r.dataset.densidade = a.densidade;
  gravarJSON("mpn_aparencia_global", a);
}
function aparenciaAtual() {
  if (sessao && sessao.user) return dadosConta().aparencia;
  return migrarAparencia(lerJSON("mpn_aparencia_global", { ...APARENCIA_PADRAO }));
}
function salvarAparencia(a) {
  a = { ...a, versao: APARENCIA_VERSAO };
  aplicarAparencia(a);
  if (sessao && sessao.user) { const d = dadosConta(); d.aparencia = a; salvarDados(d); }
  renderAparencia();
}
function renderAparencia() {
  const a = aparenciaAtual();
  $("paleta").innerHTML = PALETA.map(c =>
    `<button class="amostra ${c.toLowerCase() === a.cor.toLowerCase() ? "sel" : ""}" data-cor="${c}" style="background:${c}" title="${c}" aria-label="Cor ${c}"></button>`).join("");
  $("paleta").querySelectorAll("button[data-cor]").forEach(b => b.onclick = () =>
    salvarAparencia({ ...aparenciaAtual(), cor: b.dataset.cor }));
  $("corLivre").value = a.cor; $("corAtual").textContent = a.cor.toUpperCase();
  const marcar = (id, attr, valor) => $(id).querySelectorAll("button").forEach(b =>
    b.classList.toggle("sel", String(b.dataset[attr]) === String(valor)));
  marcar("opcoesTema", "tema", a.tema);
  marcar("opcoesFonte", "fonte", a.fonte);
  marcar("opcoesDensidade", "densidade", a.densidade);
  $("raio").value = a.raio;
}
function salvarDados(d) {
  gravarJSON(dadosKey(sessao.user), d);
  if (window.MPBackend && MPBackend.configurado) MPBackend.sincronizar(d);
}
function diaAtual(d) {
  const h = hoje();
  d.marketing[h] = normalizarDia(d.marketing[h]);
  return d.marketing[h];
}

/* ---------- telas ---------- */
function mostrarApp() {
  $("telaLogin").classList.add("oculto");
  $("telaApp").classList.remove("oculto");
  const topo = $("topoApp");
  topo.classList.remove("oculto");
  topo.style.display = "block";
  const c = contaAtual();
  $("usuarioTopo").textContent = c ? c.nome : "Manutenção";
  $("avatarTopo").textContent = (c ? c.nome : "M").trim().charAt(0).toUpperCase() || "M";
  document.querySelectorAll(".aba[data-modulo]").forEach(b => b.style.display = (!c && sessao.soManutencao) ? "none" : "");
  $("btnPerfil").style.display = c ? "" : "none";
  const aviso = $("avisoImpersonando");
  if (sessao.impersonando && c) {
    aviso.classList.remove("oculto");
    aviso.innerHTML = `<span>Você está dentro da conta de <strong>${esc(c.nome)}</strong> pela manutenção.</span><button id="btnVoltarManut" class="primario">Voltar para manutenção</button>`;
    $("btnVoltarManut").onclick = () => { sessao = { user: sessao.user, impersonando: false, soManutencao: true }; gravarJSON(CHAVE_SESSAO, sessao); mostrarApp(); trocarAba("manutencao"); };
  } else aviso.classList.add("oculto");
  aplicarAparencia(aparenciaAtual());
  renderMarketing(); renderMensagens(); renderManutencao(); renderAparencia(); renderInicio(); renderGestao();
}
function mostrarLogin() {
  sessao = null; localStorage.removeItem(CHAVE_SESSAO);
  $("telaApp").classList.add("oculto");
  $("topoApp").classList.add("oculto");
  $("topoApp").style.display = "";
  $("telaLogin").classList.remove("oculto");
  $("usuarioTopo").textContent = "";
  aplicarAparencia(migrarAparencia(lerJSON("mpn_aparencia_global", { ...APARENCIA_PADRAO })));
}
const MODULOS = {
  inicio: [["inicio", "Visão geral"]],
  aprender: [["catalogos", "Catálogos"], ["vendedor", "Ser um bom vendedor"], ["treino", "Treino prático"]],
  atender: [["roteiro", "Roteiro de venda"], ["mensagens", "Mensagem rápida"], ["feirao", "Convite Feirão"], ["timing", "Timing"]],
  operacao: [["atendimentos", "Meus atendimentos"], ["pedidos", "Pedidos de orçamento"], ["marketing", "Marketing diário"], ["requisicao", "Requisição fábrica"]],
  indicadores: [["gestao", "Gestão"]]
};
const MODULO_PADRAO = { inicio: "inicio", aprender: "catalogos", atender: "mensagens", operacao: "marketing", indicadores: "gestao" };
const TODAS_ABAS = [...Object.values(MODULOS).flat().map(([a]) => a), "aparencia", "manutencao"];
function moduloDaAba(nome) {
  return Object.keys(MODULOS).find(m => MODULOS[m].some(([a]) => a === nome)) || null;
}
function trocarAba(nome) {
  const modulo = moduloDaAba(nome);
  document.querySelectorAll(".aba[data-modulo]").forEach(b => b.classList.toggle("ativa", b.dataset.modulo === modulo));
  document.querySelectorAll(".aba[data-aba]").forEach(b => b.classList.toggle("ativa", b.dataset.aba === nome));
  TODAS_ABAS.forEach(a => $("aba-" + a).classList.toggle("oculto", a !== nome));
  const sub = $("subnav");
  if (modulo) {
    sub.classList.remove("oculto");
    sub.innerHTML = MODULOS[modulo].map(([a, rotulo]) =>
      `<button class="subaba ${a === nome ? "ativa" : ""}" data-sub="${a}">${rotulo}</button>`).join("");
    sub.querySelectorAll("button[data-sub]").forEach(b => b.onclick = () => trocarAba(b.dataset.sub));
  } else { sub.classList.add("oculto"); sub.innerHTML = ""; }
  if (nome === "manutencao" && !manutLogado) { mostrarLogin(); return; }
  if (nome === "manutencao") renderManutencao();
  if (nome === "aparencia") renderAparencia();
  if (nome === "inicio") renderInicio();
  if (nome === "gestao") renderGestao();
  if (nome === "marketing") renderMarketing();
}
function kpisDoDia() {
  if (!sessao || !sessao.user) return null;
  const d = dadosConta(); const dia = diaAtual(d);
  return { dia, total: totalContatos(dia) };
}
function renderInicio() {
  const k = kpisDoDia(); if (!k) return;
  const c = contaAtual();
  $("boasVindas").textContent = c ? `Olá, ${c.nome}. Sua rotina de hoje.` : "Sua rotina comercial, em um só lugar.";
  $("inicioKpis").innerHTML = [
    ["Contatos novos", k.total], ["Interagindo", k.dia.interagindo],
    ["Via fone", k.dia.viaFone], ["Presencial", k.dia.presencialNovo + k.dia.presencialCliente]
  ].map(([r, v]) => `<div class="kpi"><strong>${v}</strong><span>${r}</span></div>`).join("");
}
function renderGestao() {
  const k = kpisDoDia(); if (!k) return;
  $("gestaoKpis").innerHTML = [
    ["Contatos novos", k.total], ["Interagindo", k.dia.interagindo],
    ["Via fone", k.dia.viaFone], ["Presencial", k.dia.presencialNovo + k.dia.presencialCliente]
  ].map(([r, v]) => `<div class="kpi"><strong>${v}</strong><span>${r}</span></div>`).join("");
  const pct = (a, b) => b > 0 ? Math.round(a / b * 100) + "%" : "—";
  $("gestaoConversao").innerHTML = `
    <div class="hist-item"><span>Contatos que interagiram</span><strong>${pct(k.dia.interagindo, k.total)}</strong></div>
    <div class="hist-item"><span>Atendimentos presenciais novos</span><strong>${k.dia.presencialNovo}</strong></div>
    <div class="hist-item"><span>Atendimentos presenciais já cliente</span><strong>${k.dia.presencialCliente}</strong></div>`;
  const d = dadosConta();
  const dias = Object.keys(d.marketing).sort().reverse().slice(0, 7);
  $("gestaoHistorico").innerHTML = dias.length ? dias.map(data => {
    const v = d.marketing[data];
    const n = normalizarDia(v);
    return `<div class="hist-item"><strong>${fmtData(data)}</strong><span class="muted">Novos: ${totalContatos(n)} · Fone: ${n.viaFone} · Presencial: ${n.presencialNovo + n.presencialCliente}</span></div>`;
  }).join("") : `<p class="muted">Sem registros ainda.</p>`;
}

function dadosContaSemSessao(user) {
  const d = lerJSON(dadosKey(user), null);
  if (d) {
    d.marketing = d.marketing || {};
    Object.keys(d.marketing).forEach(data => { d.marketing[data] = normalizarDia(d.marketing[data]); });
    d.aparencia = migrarAparencia(d.aparencia);
    return d;
  }
  return { marketing: {}, mensagens: JSON.parse(JSON.stringify(MENSAGENS_PADRAO)), aparencia: { ...APARENCIA_PADRAO } };
}

/* ---------- login ---------- */
$("btnLogin").onclick = async () => {
  const user = $("loginUser").value.trim().toLowerCase();
  const pass = $("loginPass").value;
  if (user === "admin" && await hash(pass) === await hash("admin")) {
    $("loginErro").textContent = ""; $("loginPass").value = ""; $("loginUser").value = "";
    manutLogado = true; sessionStorage.setItem(CHAVE_MANUT, "1");
    sessao = { user: null, impersonando: false, soManutencao: true };
    gravarJSON(CHAVE_SESSAO, sessao);
    mostrarApp(); trocarAba("manutencao"); renderManutencao();
    return;
  }
  if (window.MPBackend && MPBackend.configurado) {
    try {
      const perfil = await MPBackend.entrar(user, pass);
      // Conta espelho local: mantém a interface e o cache funcionando.
      const lista = contas();
      const existente = lista.find(x => x.user === user);
      if (existente) { existente.nome = perfil.nome; existente.ativa = perfil.active; }
      else lista.push({ nome: perfil.nome, user, senhaHash: await hash(pass), ativa: perfil.active, criadaEm: hoje(), supabaseId: perfil.id });
      salvarContas(lista);
      const remoto = await MPBackend.carregarDados().catch(() => null);
      if (remoto) {
        const d = dadosContaSemSessao(user);
        if (Object.keys(remoto.marketing).length) d.marketing = remoto.marketing;
        if (remoto.mensagens.length) d.mensagens = remoto.mensagens;
        if (remoto.aparencia) d.aparencia = migrarAparencia(remoto.aparencia);
        if (remoto.estado) Object.assign(d, remoto.estado);
        gravarJSON(dadosKey(user), d);
      }
      $("loginErro").textContent = ""; $("loginPass").value = "";
      sessao = { user, impersonando: false };
      gravarJSON(CHAVE_SESSAO, sessao);
      mostrarApp(); trocarAba("inicio");
    } catch (e) {
      $("loginErro").textContent = e && /desativada/i.test(e.message || "")
        ? "Conta desativada. Fale com a manutenção."
        : "Usuário ou senha incorretos.";
    }
    return;
  }
  const c = contas().find(x => x.user === user);
  if (!c || c.senhaHash !== await hash(pass)) { $("loginErro").textContent = "Usuário ou senha incorretos."; return; }
  if (!c.ativa) { $("loginErro").textContent = "Conta desativada. Fale com a manutenção."; return; }
  $("loginErro").textContent = ""; $("loginPass").value = "";
  sessao = { user, impersonando: false };
  gravarJSON(CHAVE_SESSAO, sessao);
  mostrarApp(); trocarAba("inicio");
};
$("loginPass").addEventListener("keydown", e => { if (e.key === "Enter") $("btnLogin").click(); });
$("btnSair").onclick = () => {
  if (window.MPBackend && MPBackend.configurado) MPBackend.sair();
  manutLogado = false; sessionStorage.removeItem(CHAVE_MANUT);
  mostrarLogin();
};
$("btnPerfil").onclick = () => {
  if (!sessao || !sessao.user) { toast("Entre com uma conta primeiro."); return; }
  trocarAba("aparencia");
};
document.querySelectorAll(".aba[data-aba]").forEach(b => b.onclick = () => trocarAba(b.dataset.aba));
document.querySelectorAll(".aba[data-modulo]").forEach(b => b.onclick = () => {
  if (!sessao || !sessao.user) { toast("Entre com uma conta primeiro."); return; }
  trocarAba(MODULO_PADRAO[b.dataset.modulo]);
});
document.querySelectorAll("button[data-ir]").forEach(b => b.onclick = () => trocarAba(b.dataset.ir));

/* ---------- marketing ---------- */
function renderMarketing() {
  if (!sessao || !sessao.user) return;
  const d = dadosConta(); const dia = diaAtual(d); salvarDados(d);
  $("dataHoje").textContent = fmtData(hoje());
  const total = totalContatos(dia);
  $("contadores").innerHTML = CONTADORES.map((c, i) => {
    const valor = c.total ? total : dia[c.campo];
    const botoes = c.total
      ? `<button disabled aria-label="Total automático">−</button><span class="valor">${valor}</span><button class="mais" disabled aria-label="Total automático">+</button>`
      : `<button data-campo="${c.campo}" data-delta="-1" aria-label="Diminuir ${esc(c.rotulo)}">−</button><span class="valor">${valor}</span><button class="mais" data-campo="${c.campo}" data-delta="1" aria-label="Aumentar ${esc(c.rotulo)}">+</button>`;
    return `<div class="linha-contador">
      <div class="linha-contador-texto">
        <span class="linha-contador-numero">${String(i + 1).padStart(2, "0")}</span>
        <div><strong>${esc(c.rotulo)}</strong><span>${esc(c.descricao)}${c.total ? " Soma automática." : ""}</span></div>
      </div>
      <div class="controle-contador ${c.total ? "total" : ""}">${botoes}</div>
    </div>`;
  }).join("");
  $("contadores").querySelectorAll("button[data-campo]").forEach(b => b.onclick = () => {
    const dd = dadosConta(); const hj = diaAtual(dd);
    hj[b.dataset.campo] = Math.max(0, hj[b.dataset.campo] + Number(b.dataset.delta));
    salvarDados(dd); renderMarketing();
  });
  const c = contaAtual();
  $("listinha").textContent =
`Vendedor: ${c ? c.nome.toUpperCase() : ""}
PLATAFORMA
Contatos novos total: ${total}
Contatos interagindo: ${dia.interagindo}
Contatos ñ interagindo: ${dia.naoInteragindo}
Contatos via fone: ${dia.viaFone}
Atendimentos presencial novos: ${dia.presencialNovo}
Atendimentos presencial já cliente: ${dia.presencialCliente}`;
  const dias = Object.keys(d.marketing).sort().reverse();
  $("historico").innerHTML = dias.length ? dias.map(data => {
    const v = normalizarDia(d.marketing[data]);
    return `<div class="hist-item"><strong>${fmtData(data)}</strong><span class="muted">Novos: ${totalContatos(v)} (interagindo ${v.interagindo} / não ${v.naoInteragindo}) · Fone: ${v.viaFone} · Presencial novo: ${v.presencialNovo} · Presencial já cliente: ${v.presencialCliente}</span></div>`;
  }).join("") : `<p class="muted">Sem registros ainda.</p>`;
}
$("btnCopiarListinha").onclick = () => copiar($("listinha").textContent);
$("btnZerar").onclick = () => {
  if (!confirm("Zerar os contadores de hoje?")) return;
  const d = dadosConta(); d.marketing[hoje()] = { ...DIA_PADRAO };
  salvarDados(d); renderMarketing(); toast("Dia zerado.");
};

/* ---------- mensagens ---------- */
function aplicarNome(texto) {
  const nome = $("nomeCliente").value.trim();
  if (!nome) return texto;
  return texto.replace(/\[nome\]/gi, nome).replace(/\[Nome\]/g, nome);
}
function renderMensagens() {
  if (!sessao || !sessao.user) return;
  const d = dadosConta();
  const cats = ["Todas", "Favoritas", ...new Set(d.mensagens.map(m => m.categoria))];
  const sel = $("filtroCategoria"); const atual = sel.value || "Todas";
  sel.innerHTML = cats.map(c => `<option ${c === atual ? "selected" : ""}>${esc(c)}</option>`).join("");
  const busca = $("buscaMsg").value.trim().toLowerCase();
  const lista = d.mensagens.filter(m =>
    (atual === "Todas" || (atual === "Favoritas" ? m.favorito : m.categoria === atual)) &&
    (!busca || (m.titulo + " " + m.texto + " " + m.categoria).toLowerCase().includes(busca)));
  $("listaMensagens").innerHTML = lista.length ? lista.map(m => `
    <div class="msg">
      <div><div class="cat">${esc(m.categoria)}</div><strong>${esc(m.titulo)}</strong></div>
      <p>${esc(aplicarNome(m.texto)).replace(/\n/g, "<br>")}</p>
      <div class="acoes">
        <button class="primario" data-acao="copiar" data-id="${m.id}">Copiar</button>
        <button data-acao="fav" data-id="${m.id}" class="${m.favorito ? "fav" : ""}">${m.favorito ? "★" : "☆"}</button>
        <button data-acao="editar" data-id="${m.id}">Editar</button>
        <button data-acao="excluir" data-id="${m.id}">Excluir</button>
      </div>
    </div>`).join("") : `<p class="muted">Nenhuma mensagem encontrada.</p>`;
  $("listaMensagens").querySelectorAll("button[data-acao]").forEach(b => b.onclick = () => acaoMensagem(b.dataset.acao, b.dataset.id));
}
function acaoMensagem(acao, id) {
  const d = dadosConta(); const m = d.mensagens.find(x => x.id === id); if (!m) return;
  if (acao === "copiar") copiar(aplicarNome(m.texto));
  if (acao === "fav") { m.favorito = !m.favorito; salvarDados(d); renderMensagens(); }
  if (acao === "excluir") { if (confirm(`Excluir "${m.titulo}"?`)) { d.mensagens = d.mensagens.filter(x => x.id !== id); salvarDados(d); renderMensagens(); } }
  if (acao === "editar") abrirEditorMensagem(m);
}
function abrirEditorMensagem(m) {
  const nova = !m;
  $("modalCaixa").innerHTML = `
    <h3>${nova ? "Nova mensagem" : "Editar mensagem"}</h3>
    <label>Título<input id="edTitulo" value="${esc(m ? m.titulo : "")}"></label>
    <label>Categoria<input id="edCategoria" value="${esc(m ? m.categoria : "")}" placeholder="Ex: Retomada"></label>
    <label>Texto<textarea id="edTexto" rows="6">${esc(m ? m.texto : "")}</textarea></label>
    <p class="muted" style="font-size:13px">Use [nome] para o nome do cliente entrar automático.</p>
    <div class="acoes"><button id="edSalvar" class="primario">Salvar</button><button id="edCancelar" class="fantasma">Cancelar</button></div>`;
  $("modal").classList.remove("oculto");
  $("edCancelar").onclick = () => $("modal").classList.add("oculto");
  $("edSalvar").onclick = () => {
    const titulo = $("edTitulo").value.trim(), categoria = $("edCategoria").value.trim() || "Geral", texto = $("edTexto").value.trim();
    if (!titulo || !texto) { toast("Preencha título e texto."); return; }
    const d = dadosConta();
    if (nova) d.mensagens.unshift({ id: "msg-" + Date.now(), titulo, categoria, texto, favorito: false });
    else Object.assign(d.mensagens.find(x => x.id === m.id), { titulo, categoria, texto });
    salvarDados(d); $("modal").classList.add("oculto"); renderMensagens(); toast("Mensagem salva.");
  };
}
$("btnNovaMsg").onclick = () => abrirEditorMensagem(null);
["buscaMsg","nomeCliente"].forEach(id => $(id).addEventListener("input", renderMensagens));
$("filtroCategoria").addEventListener("change", renderMensagens);
$("modal").addEventListener("click", e => { if (e.target === $("modal")) $("modal").classList.add("oculto"); });

/* ---------- manutenção ---------- */
$("btnManutSair").onclick = () => { manutLogado = false; sessionStorage.removeItem(CHAVE_MANUT); mostrarLogin(); };

function renderManutencao() {
  if (!manutLogado) { trocarAba(sessao && sessao.user ? "inicio" : "manutencao"); if (!(sessao && sessao.user)) mostrarLogin(); return; }
  $("manutPainel").classList.remove("oculto");
  const lista = contas();
  $("listaContas").innerHTML = lista.length ? lista.map(c => `
    <div class="conta">
      <div><strong>${esc(c.nome)}</strong> <span class="muted">(${esc(c.user)})</span>
      <span class="tag ${c.ativa ? "" : "off"}">${c.ativa ? "ativa" : "desativada"}</span></div>
      <div class="acoes">
        <button data-m="entrar" data-user="${esc(c.user)}">Entrar na conta</button>
        <button data-m="senha" data-user="${esc(c.user)}">Alterar senha</button>
        <button data-m="ativar" data-user="${esc(c.user)}">${c.ativa ? "Desativar" : "Ativar"}</button>
        <button data-m="excluir" data-user="${esc(c.user)}">Excluir</button>
      </div>
    </div>`).join("") : `<p class="muted">Nenhuma conta criada ainda. Crie a primeira acima.</p>`;
  $("listaContas").querySelectorAll("button[data-m]").forEach(b => b.onclick = () => acaoConta(b.dataset.m, b.dataset.user));
}
$("btnCriarConta").onclick = async () => {
  const nome = $("novaContaNome").value.trim();
  const user = $("novaContaUser").value.trim().toLowerCase();
  const pass = $("novaContaPass").value;
  if (!nome || !user || !pass) { $("criarErro").textContent = "Preencha nome, usuário e senha."; return; }
  if (user === "admin") { $("criarErro").textContent = "Usuário admin é reservado para a manutenção."; return; }
  const lista = contas();
  if (lista.some(c => c.user === user)) { $("criarErro").textContent = "Já existe uma conta com esse usuário."; return; }
  let supabaseId = null;
  if (window.MPBackend && MPBackend.configurado) {
    try {
      const criado = await MPBackend.criarConta({ nome, username: user, password: pass });
      supabaseId = criado && criado.id;
    } catch (e) {
      $("criarErro").textContent = "Não consegui criar no Supabase: " + (e.message || e);
      return;
    }
  }
  lista.push({ nome, user, senhaHash: await hash(pass), ativa: true, criadaEm: hoje(), supabaseId });
  salvarContas(lista);
  $("novaContaNome").value = $("novaContaUser").value = $("novaContaPass").value = "";
  $("criarErro").textContent = ""; renderManutencao(); toast("Conta criada.");
};
async function acaoConta(acao, user) {
  const lista = contas(); const c = lista.find(x => x.user === user); if (!c) return;
  if (acao === "entrar") {
    sessao = { user, impersonando: true };
    gravarJSON(CHAVE_SESSAO, sessao);
    mostrarApp(); trocarAba("inicio"); toast(`Dentro da conta de ${c.nome}.`);
  }
  if (acao === "ativar") { c.ativa = !c.ativa; salvarContas(lista); renderManutencao(); }
  if (acao === "excluir") {
    if (!confirm(`Excluir a conta de ${c.nome} (${c.user}) e todos os dados dela neste navegador?`)) return;
    salvarContas(lista.filter(x => x.user !== user));
    localStorage.removeItem(dadosKey(user));
    renderManutencao(); toast("Conta excluída.");
  }
  if (acao === "senha") {
    $("modalCaixa").innerHTML = `
      <h3>Alterar senha de ${esc(c.nome)}</h3>
      <label>Nova senha<input id="novaSenha" type="password"></label>
      <div class="acoes"><button id="salvarSenha" class="primario">Salvar senha</button><button id="cancelarSenha" class="fantasma">Cancelar</button></div>`;
    $("modal").classList.remove("oculto");
    $("cancelarSenha").onclick = () => $("modal").classList.add("oculto");
    $("salvarSenha").onclick = async () => {
      const nova = $("novaSenha").value;
      if (!nova) { toast("Digite a nova senha."); return; }
      c.senhaHash = await hash(nova); salvarContas(lista);
      $("modal").classList.add("oculto"); toast("Senha alterada.");
    };
  }
}

/* ---------- aparência ---------- */
$("corLivre").addEventListener("input", e => salvarAparencia({ ...aparenciaAtual(), cor: e.target.value }));
$("opcoesTema").querySelectorAll("button").forEach(b => b.onclick = () =>
  salvarAparencia({ ...aparenciaAtual(), tema: b.dataset.tema }));
$("opcoesFonte").querySelectorAll("button").forEach(b => b.onclick = () =>
  salvarAparencia({ ...aparenciaAtual(), fonte: Number(b.dataset.fonte) }));
$("opcoesDensidade").querySelectorAll("button").forEach(b => b.onclick = () =>
  salvarAparencia({ ...aparenciaAtual(), densidade: b.dataset.densidade }));
$("raio").addEventListener("input", e => salvarAparencia({ ...aparenciaAtual(), raio: Number(e.target.value) }));
$("btnAparenciaPadrao").onclick = () => { salvarAparencia({ ...APARENCIA_PADRAO }); toast("Aparência padrão restaurada."); };


/* ---------- módulos funcionais ---------- */
function garantirDados(d) {
  d.atendimentos = d.atendimentos || [];
  d.pedidos = d.pedidos || [];
  d.requisicoes = d.requisicoes || [];
  d.roteiros = d.roteiros || [];
  d.convites = d.convites || [];
  d.timings = d.timings || [];
  d.catalogoLidos = d.catalogoLidos || {};
  d.vendedorCheck = d.vendedorCheck || {};
  d.treino = d.treino || { melhor: 0, ultima: null, tentativas: 0 };
  d.rotina = d.rotina || {};
  return d;
}
const _dadosContaOrig = dadosConta;
dadosConta = function () { return garantirDados(_dadosContaOrig()); };
function uid(p) { return p + "-" + Date.now() + "-" + Math.floor(Math.random() * 9999); }
function somarDias(iso, n) { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
function diasAte(iso) { if (!iso) return null; return Math.round((new Date(iso + "T12:00:00") - new Date(hoje() + "T12:00:00")) / 864e5); }
function brl(v) { return Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
function progressoHTML(feitos, total, rotulo) {
  const pct = total ? Math.round(feitos / total * 100) : 0;
  return `<div class="card progresso-card"><div class="linha-titulo"><strong>${esc(rotulo)}</strong><span class="tag">${feitos}/${total} · ${pct}%</span></div><div class="barra"><span style="width:${pct}%"></span></div></div>`;
}
function vazio(msg, botao) { return `<div class="card vazio"><p class="muted">${esc(msg)}</p>${botao || ""}</div>`; }

/* Catálogos */
const CATALOGOS = [
  { marca: "Casmavi", material: "Madeira maciça", resumo: "Portas e esquadrias em madeira maciça.", fichas: [
    ["Folha, batente e guarnição", "Confira se folha, batente e guarnição são da mesma madeira e acabamento. Anote requadro e espessura da parede antes de orçar."],
    ["Medida do vão", "Meça largura, altura e espessura da parede em dois pontos. Vão fora de esquadro pede conferência antes do pedido."],
    ["Acabamento e verniz", "Pergunte se o cliente quer peça crua, selada ou envernizada e quem fará o acabamento. Não prometa prazo de verniz sem confirmar."]] },
  { marca: "Aluan", material: "Alumínio", resumo: "Esquadrias de alumínio para portas e janelas.", fichas: [
    ["Perfil e pintura", "Confirme linha do perfil, cor e pintura eletrostática. Garantia informada: 5 anos para pintura e perfis."],
    ["Vidro e vedação", "Defina tipo de vidro, borrachas e escovas. Vedações têm garantia informada de 1 ano."],
    ["Acessórios", "Fechadura, roldanas, braços articulados e fechos: confira o modelo e a garantia informada de 1 ano."]] },
  { marca: "Brasil Esquadrias", material: "Alumínio", resumo: "Linhas em alumínio e aço.", fichas: [
    ["Alumínio ou aço", "Compare peso, manutenção, vedação e uso do ambiente antes de indicar o material."],
    ["Medida padrão x personalizada", "Peça fora do padrão depende de confirmação da fábrica de produção, preço e prazo."],
    ["Lado de abertura", "Confirme esquerda ou direita olhando pelo lado das dobradiças, e registre no pedido."]] },
  { marca: "Metalume", material: "Aço", resumo: "Esquadrias em aço cru.", fichas: [
    ["Aço cru e pintura", "Peça crua exige pintura/fundo adequado. Alinhe com o cliente quem pinta e o prazo disso."],
    ["Grade e segurança", "Em venezianas e vitrôs com grade, confirme modelo da grade e sentido de abertura."],
    ["Conferência de vão", "Aço não aceita ajuste fácil em obra: medida errada vira retrabalho. Confira duas vezes."]] },
  { marca: "Ullian", material: "Alumínio", resumo: "Linhas em alumínio e aço.", fichas: [
    ["Janelas de correr", "Confira número de folhas, trilho, roldanas e vedação entre folhas."],
    ["Maxim-ar e veneziana", "Braços articulados e fechos precisam de espaço livre de abertura. Meça o vão completo."],
    ["Entrega e instalação", "A loja não faz instalação: oriente o cliente a contratar profissional e confirme a entrega por cidade."]] }
];
function renderCatalogos() {
  if (!sessao || !sessao.user) return;
  const d = dadosConta();
  const busca = ($("buscaCatalogo").value || "").toLowerCase();
  const mat = $("filtroMaterial").value;
  const todas = CATALOGOS.flatMap(c => c.fichas.map((f, i) => c.marca + "-" + i));
  const lidos = todas.filter(id => d.catalogoLidos[id]).length;
  $("catalogoProgresso").innerHTML = progressoHTML(lidos, todas.length, "Seu progresso de estudo");
  const lista = CATALOGOS.filter(c =>
    (!mat || c.material === mat || (mat === "Aço" && /aço/i.test(c.resumo)) || (mat === "PVC" && /pvc/i.test(c.resumo))) &&
    (!busca || (c.marca + c.material + c.resumo + c.fichas.flat().join(" ")).toLowerCase().includes(busca)));
  $("listaCatalogos").innerHTML = lista.length ? lista.map(c => `
    <div class="card"><p class="eyebrow">${esc(c.material).toUpperCase()}</p><h3>${esc(c.marca)}</h3><p class="muted">${esc(c.resumo)}</p>
    ${c.fichas.map((f, i) => { const id = c.marca + "-" + i; return `
      <div class="ficha"><div><strong>${esc(f[0])}</strong><p class="muted">${esc(f[1])}</p></div>
      <button data-lido="${esc(id)}" class="${d.catalogoLidos[id] ? "primario" : ""}">${d.catalogoLidos[id] ? "✓ Lido" : "Marcar lido"}</button></div>`; }).join("")}
    </div>`).join("") : vazio("Nenhuma marca encontrada nessa busca.");
  $("listaCatalogos").querySelectorAll("button[data-lido]").forEach(b => b.onclick = () => {
    const dd = dadosConta(); dd.catalogoLidos[b.dataset.lido] = !dd.catalogoLidos[b.dataset.lido];
    salvarDados(dd); renderCatalogos();
  });
}

/* Ser um bom vendedor */
const LICOES = [
  ["Diagnóstico antes do preço", "Nome, cidade, construção ou reforma, ambiente e prazo da obra antes de falar valor.", ["Perguntei cidade e tipo de obra", "Confirmei ambiente e medida", "Anotei o prazo do cliente"]],
  ["Preço com resumo em texto", "Áudio de preço sempre fecha com resumo escrito: produto, medida, valor e condição.", ["Mandei o resumo em texto", "Incluí medida e material", "Deixei as duas condições de pagamento"]],
  ["Medida sem chute", "Sem largura, altura e espessura da parede, não prometa preço fechado.", ["Pedi as três medidas", "Confirmei lado de abertura", "Registrei no atendimento"]],
  ["Objeção de preço", "Compare item por item com o concorrente: medida, material, batente, vidro e garantia.", ["Pedi o outro orçamento", "Comparei item por item", "Mostrei a diferença de qualidade"]],
  ["Próximo passo combinado", "Toda conversa termina com data e ação combinadas, sem pressionar.", ["Combinei data de retorno", "Registrei a próxima ação", "Deixei a porta aberta no encerramento"]],
  ["Pós-venda e indicação", "Depois da entrega, confirme se chegou tudo e peça indicação com leveza.", ["Confirmei a entrega", "Perguntei da instalação", "Pedi indicação"]]
];
function renderVendedor() {
  if (!sessao || !sessao.user) return;
  const d = dadosConta();
  const total = LICOES.reduce((n, l) => n + l[2].length, 0);
  const feitos = Object.values(d.vendedorCheck).filter(Boolean).length;
  $("vendedorProgresso").innerHTML = progressoHTML(feitos, total, "Prática marcada");
  $("listaLicoes").innerHTML = LICOES.map((l, i) => `
    <div class="card"><h3>0${i + 1} · ${esc(l[0])}</h3><p class="muted">${esc(l[1])}</p>
    ${l[2].map((item, j) => { const id = i + "-" + j; return `
      <label class="check"><input type="checkbox" data-check="${id}" ${d.vendedorCheck[id] ? "checked" : ""}> ${esc(item)}</label>`; }).join("")}
    </div>`).join("");
  $("listaLicoes").querySelectorAll("input[data-check]").forEach(c => c.onchange = () => {
    const dd = dadosConta(); dd.vendedorCheck[c.dataset.check] = c.checked;
    salvarDados(dd); renderVendedor();
  });
}

/* Treino prático */
const TREINO = [
  { c: "Cliente: achei mais barato no concorrente.", op: ["Baixo o preço na hora sem conferir", "Peço o orçamento e comparo item por item", "Digo que o concorrente é ruim"], certa: 1, fb: "Comparar item por item mostra diferença de medida, material, batente e garantia sem queimar margem." },
  { c: "Cliente quer preço fechado mas não tem a medida do vão.", op: ["Passo um valor aproximado como fechado", "Oriento medir largura, altura e espessura e só então fecho", "Peço para ele chutar a medida"], certa: 1, fb: "Sem medida, preço fechado vira problema na entrega. Oriente a medição primeiro." },
  { c: "Cliente pediu maxim-ar 70x40, medida fora do padrão.", op: ["Confirmo com a fábrica se produz, preço e prazo", "Vendo como padrão 60x60 sem avisar", "Digo que não fazemos e encerro"], certa: 0, fb: "Fora do padrão depende da fábrica. Ofereça também a medida padrão mais próxima para comparar." },
  { c: "Cliente fechou, mas não confirmou o lado de abertura.", op: ["Reserva assim mesmo", "Confirma lado e pagamento antes de reservar", "Manda a porta e troca depois"], certa: 1, fb: "Lado de abertura errado é troca e atraso. Confirme antes de reservar." },
  { c: "Cliente sumiu há 3 dias depois do orçamento.", op: ["Mando foto de um caso parecido e retomo leve", "Mando cinco mensagens seguidas", "Encerro dizendo que vou fechar o atendimento"], certa: 0, fb: "Retomada leve com algo útil reabre a conversa sem pressionar." },
  { c: "Cliente pergunta quem instala a porta.", op: ["Prometo instalação da loja", "Explico que a loja não instala e oriento contratar profissional", "Ignoro a pergunta"], certa: 1, fb: "Clareza evita frustração: a loja não faz instalação." }
];
let treinoAtual = null;
function renderTreino() {
  if (!sessao || !sessao.user) return;
  const d = dadosConta();
  if (!treinoAtual) {
    $("treinoArea").innerHTML = `<div class="card"><h3>Simulação de conversa</h3>
      <p class="muted">${TREINO.length} situações reais de atendimento, com feedback na hora.</p>
      <p>${d.treino.tentativas ? `Melhor placar: <strong>${d.treino.melhor}/${TREINO.length}</strong> · Última: ${d.treino.ultima}/${TREINO.length} · Tentativas: ${d.treino.tentativas}` : "Você ainda não fez o treino."}</p>
      <button id="btnTreinoIniciar" class="primario">Começar treino →</button></div>`;
    $("btnTreinoIniciar").onclick = () => { treinoAtual = { i: 0, acertos: 0, respondida: false }; renderTreino(); };
    return;
  }
  if (treinoAtual.i >= TREINO.length) {
    const d2 = dadosConta();
    $("treinoArea").innerHTML = `<div class="card"><h3>Placar: ${treinoAtual.acertos}/${TREINO.length}</h3>
      <p class="muted">Melhor placar salvo: ${d2.treino.melhor}/${TREINO.length}.</p>
      <div class="acoes"><button id="btnTreinoDeNovo" class="primario">Treinar de novo →</button>
      <button id="btnTreinoMensagens">Ver textos prontos</button></div></div>`;
    $("btnTreinoDeNovo").onclick = () => { treinoAtual = { i: 0, acertos: 0, respondida: false }; renderTreino(); };
    $("btnTreinoMensagens").onclick = () => { treinoAtual = null; trocarAba("mensagens"); };
    return;
  }
  const q = TREINO[treinoAtual.i];
  $("treinoArea").innerHTML = `<div class="card"><p class="eyebrow">PERGUNTA ${treinoAtual.i + 1} DE ${TREINO.length} · ACERTOS ${treinoAtual.acertos}</p>
    <h3>${esc(q.c)}</h3>
    <div class="opcoes-treino">${q.op.map((o, i) => `<button data-op="${i}" ${treinoAtual.respondida ? "disabled" : ""} class="${treinoAtual.respondida ? (i === q.certa ? "certa" : (i === treinoAtual.escolha ? "errada" : "")) : ""}">${esc(o)}</button>`).join("")}</div>
    ${treinoAtual.respondida ? `<p class="feedback">${treinoAtual.escolha === q.certa ? "✓ Boa." : "Não foi dessa vez."} ${esc(q.fb)}</p>
    <button id="btnTreinoProxima" class="primario">${treinoAtual.i + 1 === TREINO.length ? "Ver placar →" : "Próxima →"}</button>` : ""}
    </div>`;
  $("treinoArea").querySelectorAll("button[data-op]").forEach(b => b.onclick = () => {
    treinoAtual.escolha = Number(b.dataset.op);
    treinoAtual.respondida = true;
    if (treinoAtual.escolha === q.certa) treinoAtual.acertos++;
    renderTreino();
  });
  const prox = $("btnTreinoProxima");
  if (prox) prox.onclick = () => {
    treinoAtual.i++; treinoAtual.respondida = false; treinoAtual.escolha = null;
    if (treinoAtual.i >= TREINO.length) {
      const dd = dadosConta();
      dd.treino.tentativas++; dd.treino.ultima = treinoAtual.acertos;
      dd.treino.melhor = Math.max(dd.treino.melhor, treinoAtual.acertos);
      salvarDados(dd);
    }
    renderTreino();
  };
}

/* Roteiro de venda */
const ETAPAS_ROTEIRO = ["1. Abertura: nome, cidade, construção ou reforma", "2. Produto e medida: ambiente, material, vão, lado de abertura", "3. Orçamento: resumo em texto com valor e condição", "4. Objeções e comparação", "5. Fechamento: lado, pagamento, prazo de entrega"];
let roteiroAberto = null;
function renderRoteiro() {
  if (!sessao || !sessao.user) return;
  const d = dadosConta();
  const r = d.roteiros.find(x => x.id === roteiroAberto);
  $("roteiroArea").innerHTML = `
    <div class="card"><h3>${r ? "Roteiro de " + esc(r.cliente) : "Novo roteiro"}</h3>
      <div class="filtros"><input id="rotCliente" placeholder="Nome do cliente" value="${esc(r ? r.cliente : "")}">
      <select id="rotAtendimento"><option value="">Vincular a atendimento (opcional)</option>
      ${d.atendimentos.map(a => `<option value="${a.id}" ${r && r.atendimentoId === a.id ? "selected" : ""}>${esc(a.cliente)} · ${esc(a.etapa)}</option>`).join("")}</select></div>
      ${ETAPAS_ROTEIRO.map((e, i) => `<label>${esc(e)}<textarea id="rotEtapa${i}" rows="2" placeholder="Anotação desta etapa...">${esc(r ? (r.notas[i] || "") : "")}</textarea></label>`).join("")}
      <div class="acoes"><button id="btnRotSalvar" class="primario">Salvar roteiro →</button>
      ${r ? `<button id="btnRotNovo">Novo roteiro</button><button id="btnRotExcluir" class="perigo-fantasma">Excluir</button>` : ""}</div>
    </div>
    <div class="card"><h3>Roteiros salvos</h3>
    ${d.roteiros.length ? d.roteiros.map(x => `<div class="hist-item"><div><strong>${esc(x.cliente)}</strong> <span class="muted">${fmtData(x.atualizadoEm)} · ${x.notas.filter(Boolean).length}/${ETAPAS_ROTEIRO.length} etapas anotadas</span></div>
      <button data-rot="${x.id}">Retomar</button></div>`).join("") : `<p class="muted">Nenhum roteiro salvo ainda.</p>`}
    </div>`;
  $("btnRotSalvar").onclick = () => {
    const cliente = $("rotCliente").value.trim();
    if (!cliente) { toast("Informe o nome do cliente."); return; }
    const dd = dadosConta();
    const notas = ETAPAS_ROTEIRO.map((_, i) => $("rotEtapa" + i).value.trim());
    const atId = $("rotAtendimento").value || null;
    if (r) Object.assign(dd.roteiros.find(x => x.id === r.id), { cliente, notas, atendimentoId: atId, atualizadoEm: hoje() });
    else { const novo = { id: uid("rot"), cliente, notas, atendimentoId: atId, atualizadoEm: hoje() }; dd.roteiros.unshift(novo); roteiroAberto = novo.id; }
    salvarDados(dd); renderRoteiro(); toast("Roteiro salvo.");
  };
  const bn = $("btnRotNovo"); if (bn) bn.onclick = () => { roteiroAberto = null; renderRoteiro(); };
  const be = $("btnRotExcluir"); if (be) be.onclick = () => {
    if (!confirm("Excluir este roteiro?")) return;
    const dd = dadosConta(); dd.roteiros = dd.roteiros.filter(x => x.id !== r.id);
    salvarDados(dd); roteiroAberto = null; renderRoteiro();
  };
  $("roteiroArea").querySelectorAll("button[data-rot]").forEach(b => b.onclick = () => { roteiroAberto = b.dataset.rot; renderRoteiro(); });
}

/* Convite Feirão */
function textoConvite(v) {
  const data = v.data ? fmtData(v.data) : "[data]";
  const perfil = { "Construindo": "quem está construindo", "Reformando": "quem está reformando", "Comparando preços": "quem está comparando orçamentos", "Cliente antigo": "nossos clientes" }[v.perfil] || "você";
  return `Oi, ${v.nome || "[nome]"}! Tudo bem? Sou da Mult Portas e te convido para o nosso Feirão, no dia ${data}${v.local ? ", em " + v.local : ""}. É uma boa oportunidade para ${perfil} ver de perto ${v.produto || "portas, janelas e esquadrias"}${v.condicao ? " e aproveitar " + v.condicao : ""}. Quer que eu já deixe seu nome na lista e te passe os detalhes?`;
}
function renderFeirao() {
  if (!sessao || !sessao.user) return;
  const d = dadosConta();
  $("feiraoArea").innerHTML = `
    <div class="card"><h3>Montar convite</h3>
      <div class="filtros">
        <input id="feiNome" placeholder="Nome do cliente">
        <input id="feiData" type="date">
        <input id="feiLocal" placeholder="Local (ex: loja de Araraquara)">
        <select id="feiPerfil"><option>Construindo</option><option>Reformando</option><option>Comparando preços</option><option>Cliente antigo</option></select>
        <input id="feiProduto" placeholder="Produto em destaque">
        <input id="feiCondicao" placeholder="Condição confirmada (opcional)">
      </div>
      <pre id="feiPrevia"></pre>
      <div class="acoes"><button id="btnFeiCopiar" class="primario">Copiar convite</button>
      <button id="btnFeiSalvar">Salvar convite</button></div>
    </div>
    <div class="card"><h3>Convites salvos</h3>
    ${d.convites.length ? d.convites.map(c => `<div class="hist-item"><div><strong>${esc(c.nome || "Sem nome")}</strong> <span class="muted">${c.data ? fmtData(c.data) : ""} · ${esc(c.perfil)}</span></div>
      <div class="acoes"><button data-fei-copiar="${c.id}">Copiar</button><button data-fei-excluir="${c.id}">Excluir</button></div></div>`).join("") : `<p class="muted">Nenhum convite salvo ainda.</p>`}
    </div>`;
  const ler = () => ({ nome: $("feiNome").value.trim(), data: $("feiData").value, local: $("feiLocal").value.trim(), perfil: $("feiPerfil").value, produto: $("feiProduto").value.trim(), condicao: $("feiCondicao").value.trim() });
  const atualizar = () => { $("feiPrevia").textContent = textoConvite(ler()); };
  ["feiNome","feiData","feiLocal","feiPerfil","feiProduto","feiCondicao"].forEach(id => $(id).addEventListener("input", atualizar));
  atualizar();
  $("btnFeiCopiar").onclick = () => copiar($("feiPrevia").textContent);
  $("btnFeiSalvar").onclick = () => {
    const v = ler(); const dd = dadosConta();
    dd.convites.unshift({ id: uid("fei"), ...v, texto: textoConvite(v) });
    salvarDados(dd); renderFeirao(); toast("Convite salvo.");
  };
  $("feiraoArea").querySelectorAll("button[data-fei-copiar]").forEach(b => b.onclick = () => {
    const c = dadosConta().convites.find(x => x.id === b.dataset.feiCopiar); if (c) copiar(c.texto);
  });
  $("feiraoArea").querySelectorAll("button[data-fei-excluir]").forEach(b => b.onclick = () => {
    const dd = dadosConta(); dd.convites = dd.convites.filter(x => x.id !== b.dataset.feiExcluir);
    salvarDados(dd); renderFeirao();
  });
}

/* Timing */
const CADENCIA = [
  [0, "Primeiro contato", "Abertura: nome, cidade, construção ou reforma."],
  [1, "Retomada dia 1", "Dúvida útil: é pra reforma ou construção?"],
  [3, "Retomada dia 3", "Foto de um caso parecido com o do cliente."],
  [7, "Retomada dia 7", "Disponibilidade de entrega e reserva, se fizer sentido."],
  [14, "Encerramento suave", "Atendimento pausado, sem compromisso e com a porta aberta."]
];
function renderTiming() {
  if (!sessao || !sessao.user) return;
  const d = dadosConta();
  $("timingArea").innerHTML = `
    <div class="card"><h3>Nova cadência</h3>
      <div class="filtros"><input id="timNome" placeholder="Nome do cliente">
      <input id="timData" type="date" value="${hoje()}">
      <button id="btnTimCriar" class="primario">Gerar cadência →</button></div>
      <p class="muted">As datas de retorno são calculadas a partir da data inicial.</p>
    </div>
    ${d.timings.length ? d.timings.map(t => `
    <div class="card"><div class="linha-titulo"><h3>${esc(t.nome)}</h3>
      <button data-tim-excluir="${t.id}" class="perigo-fantasma">Excluir</button></div>
      ${CADENCIA.map(([dias, titulo, desc], i) => { const data = somarDias(t.inicio, dias); const falta = diasAte(data); return `
      <label class="check ${falta < 0 && !t.feitos[i] ? "atrasado" : ""}"><input type="checkbox" data-tim="${t.id}" data-i="${i}" ${t.feitos[i] ? "checked" : ""}>
        <span><strong>${fmtData(data)}</strong> · ${esc(titulo)} <span class="muted">${esc(desc)}${falta === 0 ? " (hoje)" : falta < 0 ? " (atrasado)" : ""}</span></span></label>`; }).join("")}
    </div>`).join("") : vazio("Nenhuma cadência criada ainda.")}
  `;
  $("btnTimCriar").onclick = () => {
    const nome = $("timNome").value.trim(); const inicio = $("timData").value;
    if (!nome || !inicio) { toast("Informe cliente e data inicial."); return; }
    const dd = dadosConta();
    dd.timings.unshift({ id: uid("tim"), nome, inicio, feitos: {} });
    salvarDados(dd); renderTiming(); toast("Cadência criada.");
  };
  $("timingArea").querySelectorAll("input[data-tim]").forEach(c => c.onchange = () => {
    const dd = dadosConta(); const t = dd.timings.find(x => x.id === c.dataset.tim);
    if (t) { t.feitos[c.dataset.i] = c.checked; salvarDados(dd); renderTiming(); }
  });
  $("timingArea").querySelectorAll("button[data-tim-excluir]").forEach(b => b.onclick = () => {
    if (!confirm("Excluir esta cadência?")) return;
    const dd = dadosConta(); dd.timings = dd.timings.filter(x => x.id !== b.dataset.timExcluir);
    salvarDados(dd); renderTiming();
  });
}

/* Meus atendimentos */
const ETAPAS_ATEND = ["Novo contato", "Aguardando medida", "Orçamento enviado", "Comparando", "Fechamento", "Pós-venda", "Concluído"];
function renderAtendimentos() {
  if (!sessao || !sessao.user) return;
  const d = dadosConta();
  const sel = $("filtroEtapaAtend"); const atual = sel.value || "";
  sel.innerHTML = `<option value="">Todas as etapas</option>` + ETAPAS_ATEND.map(e => `<option ${e === atual ? "selected" : ""}>${e}</option>`).join("");
  const busca = ($("buscaAtend").value || "").toLowerCase();
  const lista = d.atendimentos.filter(a =>
    (!atual || a.etapa === atual) &&
    (!busca || (a.cliente + a.cidade + a.produto + a.proximaAcao).toLowerCase().includes(busca)))
    .sort((x, y) => (x.dataRetorno || "9999") < (y.dataRetorno || "9999") ? -1 : 1);
  $("listaAtendimentos").innerHTML = lista.length ? lista.map(a => {
    const falta = diasAte(a.dataRetorno);
    const alerta = a.etapa !== "Concluído" && falta !== null && falta <= 0;
    return `<div class="card item-carteira">
      <div><strong>${esc(a.cliente)}</strong> <span class="tag">${esc(a.etapa)}</span>
      ${alerta ? `<span class="tag alerta">${falta < 0 ? "retorno atrasado" : "retorno hoje"}</span>` : ""}
      <div class="muted">${esc(a.cidade || "Cidade não informada")} · ${esc(a.produto || "Produto não informado")}</div>
      <div>Próxima ação: ${esc(a.proximaAcao || "—")}${a.dataRetorno ? ` · <strong>${fmtData(a.dataRetorno)}</strong>` : ""}</div></div>
      <div class="acoes">
        <button data-at-roteiro="${a.id}">Roteiro</button>
        <button data-at-editar="${a.id}">Editar</button>
        ${a.etapa !== "Concluído" ? `<button data-at-concluir="${a.id}" class="primario">Concluir</button>` : ""}
        <button data-at-excluir="${a.id}">Excluir</button>
      </div></div>`;
  }).join("") : vazio("Nenhum atendimento aqui ainda. Crie o primeiro no botão acima.");
  const ligar = (attr, fn) => $("listaAtendimentos").querySelectorAll(`button[${attr}]`).forEach(b => b.onclick = () => fn(b.getAttribute(attr)));
  ligar("data-at-editar", id => abrirEditorAtendimento(dadosConta().atendimentos.find(x => x.id === id)));
  ligar("data-at-concluir", id => { const dd = dadosConta(); dd.atendimentos.find(x => x.id === id).etapa = "Concluído"; salvarDados(dd); renderAtendimentos(); renderInicio(); });
  ligar("data-at-excluir", id => { if (!confirm("Excluir este atendimento?")) return; const dd = dadosConta(); dd.atendimentos = dd.atendimentos.filter(x => x.id !== id); salvarDados(dd); renderAtendimentos(); });
  ligar("data-at-roteiro", id => {
    const dd = dadosConta(); const a = dd.atendimentos.find(x => x.id === id);
    let r = dd.roteiros.find(x => x.atendimentoId === id);
    if (!r) { r = { id: uid("rot"), cliente: a.cliente, notas: [], atendimentoId: id, atualizadoEm: hoje() }; dd.roteiros.unshift(r); salvarDados(dd); }
    roteiroAberto = r.id; trocarAba("roteiro");
  });
}
function abrirEditorAtendimento(a) {
  const novo = !a; a = a || {};
  $("modalCaixa").innerHTML = `<h3>${novo ? "Novo atendimento" : "Editar atendimento"}</h3>
    <label>Cliente<input id="atCliente" value="${esc(a.cliente || "")}"></label>
    <label>Cidade<input id="atCidade" value="${esc(a.cidade || "")}"></label>
    <label>Produto<input id="atProduto" value="${esc(a.produto || "")}" placeholder="Ex: porta laminada 80, janela 1x1,50"></label>
    <label>Etapa<select id="atEtapa">${ETAPAS_ATEND.map(e => `<option ${e === a.etapa ? "selected" : ""}>${e}</option>`).join("")}</select></label>
    <label>Próxima ação<input id="atAcao" value="${esc(a.proximaAcao || "")}" placeholder="Ex: cobrar medidas, enviar orçamento"></label>
    <label>Data de retorno<input id="atData" type="date" value="${esc(a.dataRetorno || "")}"></label>
    <div class="acoes"><button id="atSalvar" class="primario">Salvar</button><button id="atCancelar" class="fantasma">Cancelar</button></div>`;
  $("modal").classList.remove("oculto");
  $("atCancelar").onclick = () => $("modal").classList.add("oculto");
  $("atSalvar").onclick = () => {
    const cliente = $("atCliente").value.trim();
    if (!cliente) { toast("Informe o cliente."); return; }
    const dd = dadosConta();
    const dados = { cliente, cidade: $("atCidade").value.trim(), produto: $("atProduto").value.trim(), etapa: $("atEtapa").value, proximaAcao: $("atAcao").value.trim(), dataRetorno: $("atData").value };
    if (novo) dd.atendimentos.unshift({ id: uid("at"), ...dados });
    else Object.assign(dd.atendimentos.find(x => x.id === a.id), dados);
    salvarDados(dd); $("modal").classList.add("oculto"); renderAtendimentos(); renderInicio(); toast("Atendimento salvo.");
  };
}

/* Pedidos de orçamento */
const STATUS_PEDIDO = ["Aguardando fábrica", "Enviado ao cliente", "Comparando", "Aprovado", "Recusado", "Expirado"];
function renderPedidos() {
  if (!sessao || !sessao.user) return;
  const d = dadosConta();
  const sel = $("filtroStatusPedido"); const atual = sel.value || "";
  sel.innerHTML = `<option value="">Todos os status</option>` + STATUS_PEDIDO.map(e => `<option ${e === atual ? "selected" : ""}>${e}</option>`).join("");
  const busca = ($("buscaPedido").value || "").toLowerCase();
  const lista = d.pedidos.filter(p =>
    (!atual || p.status === atual) &&
    (!busca || (p.cliente + p.itens).toLowerCase().includes(busca)))
    .sort((x, y) => (x.prazo || "9999") < (y.prazo || "9999") ? -1 : 1);
  const totalAberto = d.pedidos.filter(p => !["Aprovado","Recusado","Expirado"].includes(p.status)).reduce((n, p) => n + Number(p.valor || 0), 0);
  $("listaPedidos").innerHTML = `<div class="card"><strong>Em aberto: ${brl(totalAberto)}</strong> <span class="muted">em ${d.pedidos.filter(p => !["Aprovado","Recusado","Expirado"].includes(p.status)).length} pedido(s)</span></div>` +
    (lista.length ? lista.map(p => {
      const falta = diasAte(p.prazo);
      const alerta = !["Aprovado","Recusado","Expirado"].includes(p.status) && falta !== null && falta <= 3;
      return `<div class="card item-carteira">
        <div><strong>${esc(p.cliente)}</strong> <span class="tag">${esc(p.status)}</span>
        ${alerta ? `<span class="tag alerta">${falta < 0 ? "prazo vencido" : falta === 0 ? "vence hoje" : "vence em " + falta + " dia(s)"}</span>` : ""}
        <div class="muted">${esc(p.itens || "Itens não descritos")}</div>
        <div><strong>${brl(p.valor)}</strong>${p.prazo ? ` · validade/prazo ${fmtData(p.prazo)}` : ""}</div></div>
        <div class="acoes"><button data-pd-editar="${p.id}">Editar</button>
        ${p.status !== "Aprovado" ? `<button data-pd-aprovar="${p.id}" class="primario">Aprovar</button>` : ""}
        <button data-pd-excluir="${p.id}">Excluir</button></div></div>`;
    }).join("") : vazio("Nenhum pedido aqui ainda. Crie o primeiro no botão acima."));
  const ligar = (attr, fn) => $("listaPedidos").querySelectorAll(`button[${attr}]`).forEach(b => b.onclick = () => fn(b.getAttribute(attr)));
  ligar("data-pd-editar", id => abrirEditorPedido(dadosConta().pedidos.find(x => x.id === id)));
  ligar("data-pd-aprovar", id => { const dd = dadosConta(); dd.pedidos.find(x => x.id === id).status = "Aprovado"; salvarDados(dd); renderPedidos(); });
  ligar("data-pd-excluir", id => { if (!confirm("Excluir este pedido?")) return; const dd = dadosConta(); dd.pedidos = dd.pedidos.filter(x => x.id !== id); salvarDados(dd); renderPedidos(); });
}
function abrirEditorPedido(p) {
  const novo = !p; p = p || {};
  $("modalCaixa").innerHTML = `<h3>${novo ? "Novo pedido de orçamento" : "Editar pedido"}</h3>
    <label>Cliente<input id="pdCliente" value="${esc(p.cliente || "")}"></label>
    <label>Itens<textarea id="pdItens" rows="3" placeholder="Ex: 3 portas completas 80 com batente, 1 janela 1x1,50">${esc(p.itens || "")}</textarea></label>
    <label>Valor (R$)<input id="pdValor" type="number" min="0" step="0.01" value="${esc(p.valor ?? "")}"></label>
    <label>Status<select id="pdStatus">${STATUS_PEDIDO.map(e => `<option ${e === p.status ? "selected" : ""}>${e}</option>`).join("")}</select></label>
    <label>Validade / prazo<input id="pdPrazo" type="date" value="${esc(p.prazo || "")}"></label>
    <div class="acoes"><button id="pdSalvar" class="primario">Salvar</button><button id="pdCancelar" class="fantasma">Cancelar</button></div>`;
  $("modal").classList.remove("oculto");
  $("pdCancelar").onclick = () => $("modal").classList.add("oculto");
  $("pdSalvar").onclick = () => {
    const cliente = $("pdCliente").value.trim();
    if (!cliente) { toast("Informe o cliente."); return; }
    const dd = dadosConta();
    const dados = { cliente, itens: $("pdItens").value.trim(), valor: Number($("pdValor").value || 0), status: $("pdStatus").value, prazo: $("pdPrazo").value };
    if (novo) dd.pedidos.unshift({ id: uid("pd"), ...dados });
    else Object.assign(dd.pedidos.find(x => x.id === p.id), dados);
    salvarDados(dd); $("modal").classList.add("oculto"); renderPedidos(); toast("Pedido salvo.");
  };
}

/* Requisição fábrica */
const FABRICAS = ["Casmavi", "Aluan", "Brasil Esquadrias", "Metalume", "Ullian"];
let reqAtual = null;
function textoRequisicao(v) {
  return `REQUISIÇÃO FÁBRICA · ${v.fabrica}
Cliente: ${v.cliente || "-"}
Produto: ${v.produto || "-"}
Medida: ${v.largura || "-"} x ${v.altura || "-"} (largura x altura)
Material/cor: ${v.cor || "-"}
Vidro: ${v.vidro || "-"}
Lado de abertura: ${v.lado || "-"}
Cidade de entrega: ${v.cidade || "-"}
Observações: ${v.obs || "-"}
Favor confirmar se produz nesta medida, valor e prazo.`;
}
function renderRequisicao() {
  if (!sessao || !sessao.user) return;
  const d = dadosConta();
  if (!reqAtual) reqAtual = { passo: 0, fabrica: FABRICAS[0], cliente: "", produto: "", largura: "", altura: "", cor: "", vidro: "", lado: "Direita", cidade: "", obs: "" };
  const passos = ["Fábrica e cliente", "Produto e medida", "Acabamento e abertura", "Revisar e copiar"];
  const v = reqAtual;
  let corpo = "";
  if (v.passo === 0) corpo = `
    <label>Fábrica<select id="rqFabrica">${FABRICAS.map(f => `<option ${f === v.fabrica ? "selected" : ""}>${f}</option>`).join("")}</select></label>
    <label>Cliente<input id="rqCliente" value="${esc(v.cliente)}"></label>
    <label>Cidade de entrega<input id="rqCidade" value="${esc(v.cidade)}"></label>`;
  if (v.passo === 1) corpo = `
    <label>Produto<input id="rqProduto" value="${esc(v.produto)}" placeholder="Ex: maxim-ar, porta laminada, veneziana"></label>
    <div class="filtros"><input id="rqLargura" placeholder="Largura (ex: 0,70)" value="${esc(v.largura)}">
    <input id="rqAltura" placeholder="Altura (ex: 0,40)" value="${esc(v.altura)}"></div>`;
  if (v.passo === 2) corpo = `
    <label>Material / cor<input id="rqCor" value="${esc(v.cor)}" placeholder="Ex: alumínio branco, madeira maciça"></label>
    <label>Vidro<input id="rqVidro" value="${esc(v.vidro)}" placeholder="Ex: jateado, transparente, sem vidro"></label>
    <label>Lado de abertura<select id="rqLado">${["Direita","Esquerda","Não se aplica"].map(l => `<option ${l === v.lado ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    <label>Observações<textarea id="rqObs" rows="3">${esc(v.obs)}</textarea></label>`;
  if (v.passo === 3) corpo = `<pre id="rqTexto">${esc(textoRequisicao(v))}</pre>
    <div class="acoes"><button id="btnRqCopiar" class="primario">Copiar requisição</button>
    <button id="btnRqSalvar">Salvar no histórico</button></div>`;
  $("requisicaoArea").innerHTML = `
    <div class="card"><p class="eyebrow">PASSO ${v.passo + 1} DE ${passos.length}</p><h3>${passos[v.passo]}</h3>
      <div class="barra"><span style="width:${(v.passo + 1) / passos.length * 100}%"></span></div>
      ${corpo}
      <div class="acoes" style="margin-top:14px">
        ${v.passo > 0 ? `<button id="btnRqVoltar">← Voltar</button>` : ""}
        ${v.passo < 3 ? `<button id="btnRqAvancar" class="primario">Avançar →</button>` : `<button id="btnRqNova">Nova requisição</button>`}
      </div>
    </div>
    <div class="card"><h3>Histórico de requisições</h3>
    ${d.requisicoes.length ? d.requisicoes.map(r => `<div class="hist-item"><div><strong>${esc(r.fabrica)}</strong> · ${esc(r.produto || "-")} ${esc(r.largura)}x${esc(r.altura)} <span class="muted">${esc(r.cliente || "")} · ${fmtData(r.criadaEm)}</span></div>
      <div class="acoes"><button data-rq-copiar="${r.id}">Copiar</button><button data-rq-excluir="${r.id}">Excluir</button></div></div>`).join("") : `<p class="muted">Nenhuma requisição salva ainda.</p>`}
    </div>`;
  const ler = () => {
    const mapa = { rqFabrica: "fabrica", rqCliente: "cliente", rqCidade: "cidade", rqProduto: "produto", rqLargura: "largura", rqAltura: "altura", rqCor: "cor", rqVidro: "vidro", rqLado: "lado", rqObs: "obs" };
    Object.entries(mapa).forEach(([id, campo]) => { if ($(id)) reqAtual[campo] = $(id).value.trim(); });
  };
  const voltar = $("btnRqVoltar"); if (voltar) voltar.onclick = () => { ler(); reqAtual.passo--; renderRequisicao(); };
  const avancar = $("btnRqAvancar"); if (avancar) avancar.onclick = () => {
    ler();
    if (reqAtual.passo === 1 && !reqAtual.produto) { toast("Informe o produto."); return; }
    reqAtual.passo++; renderRequisicao();
  };
  const copiarBtn = $("btnRqCopiar"); if (copiarBtn) copiarBtn.onclick = () => copiar(textoRequisicao(reqAtual));
  const salvarBtn = $("btnRqSalvar"); if (salvarBtn) salvarBtn.onclick = () => {
    const dd = dadosConta();
    dd.requisicoes.unshift({ id: uid("rq"), ...reqAtual, passo: undefined, criadaEm: hoje(), texto: textoRequisicao(reqAtual) });
    salvarDados(dd); renderRequisicao(); toast("Requisição salva.");
  };
  const nova = $("btnRqNova"); if (nova) nova.onclick = () => { reqAtual = null; renderRequisicao(); };
  $("requisicaoArea").querySelectorAll("button[data-rq-copiar]").forEach(b => b.onclick = () => {
    const r = dadosConta().requisicoes.find(x => x.id === b.dataset.rqCopiar); if (r) copiar(r.texto);
  });
  $("requisicaoArea").querySelectorAll("button[data-rq-excluir]").forEach(b => b.onclick = () => {
    const dd = dadosConta(); dd.requisicoes = dd.requisicoes.filter(x => x.id !== b.dataset.rqExcluir);
    salvarDados(dd); renderRequisicao();
  });
}

/* Início e Gestão ampliados */
const _renderInicioOrig = renderInicio;
renderInicio = function () {
  _renderInicioOrig();
  if (!sessao || !sessao.user) return;
  const d = dadosConta();
  const abertos = d.atendimentos.filter(a => a.etapa !== "Concluído");
  const vencidos = abertos.filter(a => diasAte(a.dataRetorno) !== null && diasAte(a.dataRetorno) <= 0);
  const pedidosAlerta = d.pedidos.filter(p => !["Aprovado","Recusado","Expirado"].includes(p.status) && diasAte(p.prazo) !== null && diasAte(p.prazo) <= 3);
  const itens = [
    ...vencidos.map(a => ({ texto: `${a.cliente}: ${a.proximaAcao || "retornar"} (${fmtData(a.dataRetorno)})`, aba: "atendimentos", rotulo: "Atendimento" })),
    ...pedidosAlerta.map(p => ({ texto: `Pedido de ${p.cliente} vence em ${fmtData(p.prazo)} (${brl(p.valor)})`, aba: "pedidos", rotulo: "Pedido" }))
  ];
  $("inicioPendencias").innerHTML = itens.length ? itens.map((it, i) => `
    <div class="hist-item"><span><span class="tag alerta">${it.rotulo}</span> ${esc(it.texto)}</span>
    <button data-pend="${i}">Abrir →</button></div>`).join("")
    : `<p class="muted">Nada vencendo hoje. ${abertos.length ? `Você tem ${abertos.length} atendimento(s) em andamento.` : "Cadastre um atendimento para acompanhar retornos aqui."}</p>
       <div class="acoes"><button data-pend-novo class="primario">Novo atendimento →</button></div>`;
  $("inicioPendencias").querySelectorAll("button[data-pend]").forEach(b => b.onclick = () => trocarAba(itens[Number(b.dataset.pend)].aba));
  const novo = $("inicioPendencias").querySelector("button[data-pend-novo]");
  if (novo) novo.onclick = () => { trocarAba("atendimentos"); abrirEditorAtendimento(null); };
  $("inicioResumoAtend").textContent = abertos.length
    ? `${abertos.length} em andamento, ${vencidos.length} com retorno para hoje ou atrasado.`
    : "Nenhum atendimento cadastrado ainda.";
  const fichas = CATALOGOS.reduce((n, c) => n + c.fichas.length, 0);
  const lidos = Object.values(d.catalogoLidos).filter(Boolean).length;
  $("inicioResumoAprender").textContent = `Catálogos: ${lidos}/${fichas} fichas lidas. Treino: melhor placar ${d.treino.melhor}/${TREINO.length}.`;
};
const ROTINA = ["Conferir retornos de hoje nos atendimentos", "Responder contatos novos da plataforma", "Atualizar o Marketing diário", "Cobrar medidas pendentes", "Revisar pedidos perto de vencer", "Copiar a listinha do dia para a equipe"];
const _renderGestaoOrig = renderGestao;
renderGestao = function () {
  _renderGestaoOrig();
  if (!sessao || !sessao.user) return;
  const d = dadosConta();
  const abertos = d.atendimentos.filter(a => a.etapa !== "Concluído");
  const aprovados = d.pedidos.filter(p => p.status === "Aprovado");
  const emAberto = d.pedidos.filter(p => !["Aprovado","Recusado","Expirado"].includes(p.status));
  $("gestaoConversao").innerHTML += `
    <div class="hist-item"><span>Atendimentos em andamento</span><strong>${abertos.length}</strong></div>
    <div class="hist-item"><span>Pedidos em aberto</span><strong>${emAberto.length} · ${brl(emAberto.reduce((n, p) => n + Number(p.valor || 0), 0))}</strong></div>
    <div class="hist-item"><span>Pedidos aprovados</span><strong>${aprovados.length} · ${brl(aprovados.reduce((n, p) => n + Number(p.valor || 0), 0))}</strong></div>`;
  const h = hoje();
  const feitosHoje = ROTINA.filter((_, i) => d.rotina[h] && d.rotina[h][i]).length;
  $("gestaoRotina").innerHTML = progressoHTML(feitosHoje, ROTINA.length, "Rotina de hoje") +
    ROTINA.map((item, i) => `<label class="check"><input type="checkbox" data-rotina="${i}" ${d.rotina[h] && d.rotina[h][i] ? "checked" : ""}> ${esc(item)}</label>`).join("");
  $("gestaoRotina").querySelectorAll("input[data-rotina]").forEach(c => c.onchange = () => {
    const dd = dadosConta(); dd.rotina[h] = dd.rotina[h] || {};
    dd.rotina[h][c.dataset.rotina] = c.checked;
    salvarDados(dd); renderGestao();
  });
};
function renderModulos() {
  renderCatalogos(); renderVendedor(); renderTreino(); renderRoteiro();
  renderFeirao(); renderTiming(); renderAtendimentos(); renderPedidos(); renderRequisicao();
}
const RENDER_POR_ABA = { catalogos: renderCatalogos, vendedor: renderVendedor, treino: renderTreino,
  roteiro: renderRoteiro, feirao: renderFeirao, timing: renderTiming,
  atendimentos: renderAtendimentos, pedidos: renderPedidos, requisicao: renderRequisicao };
const _trocarAbaOrig = trocarAba;
trocarAba = function (nome) {
  _trocarAbaOrig(nome);
  if (RENDER_POR_ABA[nome] && sessao && sessao.user) RENDER_POR_ABA[nome]();
};
$("buscaCatalogo").addEventListener("input", renderCatalogos);
$("filtroMaterial").addEventListener("change", renderCatalogos);
$("buscaAtend").addEventListener("input", renderAtendimentos);
$("filtroEtapaAtend").addEventListener("change", renderAtendimentos);
$("btnNovoAtend").onclick = () => abrirEditorAtendimento(null);
$("buscaPedido").addEventListener("input", renderPedidos);
$("filtroStatusPedido").addEventListener("change", renderPedidos);
$("btnNovoPedido").onclick = () => abrirEditorPedido(null);
document.querySelectorAll("#aba-aparencia .previa button").forEach(b => b.onclick = () => toast("Prévia da sua cor atual."));


/* ---------- início ---------- */
aplicarAparencia(migrarAparencia(lerJSON("mpn_aparencia_global", { ...APARENCIA_PADRAO })));
manutLogado = sessionStorage.getItem(CHAVE_MANUT) === "1";
const sessaoSalva = lerJSON(CHAVE_SESSAO, null);
if (sessaoSalva && sessaoSalva.soManutencao && manutLogado) {
  sessao = sessaoSalva; mostrarApp(); trocarAba("manutencao");
} else if (sessaoSalva && sessaoSalva.user && contas().some(c => c.user === sessaoSalva.user && c.ativa)) {
  sessao = sessaoSalva; mostrarApp(); trocarAba(sessaoSalva.impersonando ? "inicio" : "inicio");
} else mostrarLogin();

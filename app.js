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
  presencialCliente:0, orcamentos:0, vendas:0, followups:0 };
// Ordem da lista do Marketing diário, igual ao guia atual.
// O total é soma automática de interagindo + não interagindo.
const CONTADORES = [
  { campo: "total", rotulo: "Contatos novos total", descricao: "Clientes novos que entraram na plataforma hoje.", total: true },
  { campo: "interagindo", rotulo: "Contatos interagindo", descricao: "Clientes que estão respondendo à conversa." },
  { campo: "naoInteragindo", rotulo: "Contatos não interagindo", descricao: "Clientes que ainda não responderam." },
  { campo: "viaFone", rotulo: "Contatos via fone", descricao: "Atendimentos realizados por telefone." },
  { campo: "presencialNovo", rotulo: "Atendimentos presenciais novos", descricao: "Novos clientes atendidos pessoalmente." },
  { campo: "presencialCliente", rotulo: "Atendimentos presenciais já cliente", descricao: "Clientes da casa atendidos pessoalmente." },
  { campo: "orcamentos", rotulo: "Orçamentos enviados", descricao: "Orçamentos que saíram hoje para o cliente." },
  { campo: "vendas", rotulo: "Vendas fechadas", descricao: "Pedidos fechados e confirmados hoje." },
  { campo: "followups", rotulo: "Follow-ups", descricao: "Retomadas feitas com clientes em andamento." }
];
function normalizarDia(v) { return { ...DIA_PADRAO, ...(v || {}) }; }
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
    ["Contatos novos", k.total], ["Orçamentos", k.dia.orcamentos],
    ["Vendas fechadas", k.dia.vendas], ["Follow-ups", k.dia.followups]
  ].map(([r, v]) => `<div class="kpi"><strong>${v}</strong><span>${r}</span></div>`).join("");
}
function renderGestao() {
  const k = kpisDoDia(); if (!k) return;
  $("gestaoKpis").innerHTML = [
    ["Contatos novos", k.total], ["Interagindo", k.dia.interagindo],
    ["Orçamentos", k.dia.orcamentos], ["Vendas fechadas", k.dia.vendas]
  ].map(([r, v]) => `<div class="kpi"><strong>${v}</strong><span>${r}</span></div>`).join("");
  const pct = (a, b) => b > 0 ? Math.round(a / b * 100) + "%" : "—";
  $("gestaoConversao").innerHTML = `
    <div class="hist-item"><span>Contatos que interagiram</span><strong>${pct(k.dia.interagindo, k.total)}</strong></div>
    <div class="hist-item"><span>Contatos que viraram orçamento</span><strong>${pct(k.dia.orcamentos, k.total)}</strong></div>
    <div class="hist-item"><span>Orçamentos que viraram venda</span><strong>${pct(k.dia.vendas, k.dia.orcamentos)}</strong></div>`;
  const d = dadosConta();
  const dias = Object.keys(d.marketing).sort().reverse().slice(0, 7);
  $("gestaoHistorico").innerHTML = dias.length ? dias.map(data => {
    const v = d.marketing[data];
    const n = normalizarDia(v);
    return `<div class="hist-item"><strong>${fmtData(data)}</strong><span class="muted">Novos: ${totalContatos(n)} · Fone: ${n.viaFone} · Presencial: ${n.presencialNovo + n.presencialCliente} · Orçamentos: ${n.orcamentos} · Vendas: ${n.vendas} · Follow-ups: ${n.followups}</span></div>`;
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
  mostrarLogin();
};
$("btnPerfil").onclick = () => {
  if (!sessao || !sessao.user) { toast("Entre com uma conta primeiro."); return; }
  trocarAba("aparencia");
};
$("btnIrManutencao").onclick = () => {
  // abre o app só na manutenção, sem conta de vendedor
  sessao = { user: null, impersonando: false, soManutencao: true };
  $("telaLogin").classList.add("oculto");
  $("telaApp").classList.remove("oculto");
  $("topoApp").classList.remove("oculto");
  $("topoApp").style.display = "block";
  $("usuarioTopo").textContent = "Manutenção";
  $("avatarTopo").textContent = "M";
  trocarAba("manutencao"); renderManutencao();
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
Contatos não interagindo: ${dia.naoInteragindo}
Contatos via fone: ${dia.viaFone}
Atendimentos presenciais novos: ${dia.presencialNovo}
Atendimentos presenciais já cliente: ${dia.presencialCliente}
Orçamentos enviados: ${dia.orcamentos}
Vendas fechadas: ${dia.vendas}
Follow-ups: ${dia.followups}`;
  const dias = Object.keys(d.marketing).sort().reverse();
  $("historico").innerHTML = dias.length ? dias.map(data => {
    const v = normalizarDia(d.marketing[data]);
    return `<div class="hist-item"><strong>${fmtData(data)}</strong><span class="muted">Novos: ${totalContatos(v)} (interagindo ${v.interagindo} / não ${v.naoInteragindo}) · Fone: ${v.viaFone} · Presencial novo: ${v.presencialNovo} · Presencial já cliente: ${v.presencialCliente} · Orçamentos: ${v.orcamentos} · Vendas: ${v.vendas} · Follow-ups: ${v.followups}</span></div>`;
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
$("btnManutEntrar").onclick = async () => {
  const ok = $("manutUser").value.trim().toLowerCase() === "admin" && await hash($("manutPass").value) === await hash("admin");
  if (!ok) { $("manutErro").textContent = "Credenciais de manutenção incorretas."; return; }
  $("manutErro").textContent = ""; $("manutPass").value = "";
  manutLogado = true; sessionStorage.setItem(CHAVE_MANUT, "1");
  renderManutencao();
};
$("manutPass").addEventListener("keydown", e => { if (e.key === "Enter") $("btnManutEntrar").click(); });
$("btnManutSair").onclick = () => { manutLogado = false; sessionStorage.removeItem(CHAVE_MANUT); renderManutencao(); };

function renderManutencao() {
  $("manutLogin").classList.toggle("oculto", manutLogado);
  $("manutPainel").classList.toggle("oculto", !manutLogado);
  if (!manutLogado) return;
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

/* ---------- início ---------- */
aplicarAparencia(migrarAparencia(lerJSON("mpn_aparencia_global", { ...APARENCIA_PADRAO })));
manutLogado = sessionStorage.getItem(CHAVE_MANUT) === "1";
const sessaoSalva = lerJSON(CHAVE_SESSAO, null);
if (sessaoSalva && sessaoSalva.user && contas().some(c => c.user === sessaoSalva.user && c.ativa)) {
  sessao = sessaoSalva; mostrarApp(); trocarAba("inicio");
} else mostrarLogin();

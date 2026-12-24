// Página principal da biblioteca de modelos 3D do Max.
// Usa os dados de dados.js (gerado a partir de index.json + prompts) para funcionar
// também quando o index.html é aberto direto pelo navegador (file://).
(function () {
  "use strict";

  const dados = window.BIBLIOTECA_DADOS;
  if (!dados || !Array.isArray(dados.modelos)) return;

  const modelos = dados.modelos;
  const prompts = dados.prompts || {};

  const $ = (seletor) => document.querySelector(seletor);

  const secaoBiblioteca = $("#biblioteca");
  const secaoDetalhe = $("#detalhe");
  const vitrine = $("#vitrine");
  const vazio = $("#vazio");
  const vazioTexto = $("#vazio-texto");
  const campoBusca = $("#busca");
  const botaoLimparBusca = $("#limpar-busca");
  const filtrosEl = $("#filtros");
  const contagemEl = $("#contagem");
  const botaoLimparFiltros = $("#limpar-filtros");
  const marca = $("#marca");

  const preview = $("#preview");
  const carregando = $("#detalhe-carregando");
  const detalheNome = $("#detalhe-nome");
  const detalheNicho = $("#detalhe-nicho");
  const botaoVoltar = $("#botao-voltar");
  const botaoPrompt = $("#botao-prompt");
  const botaoTelaCheia = $("#botao-tela-cheia");
  const rotuloTelaCheia = $("#rotulo-tela-cheia");

  const painelPrompt = $("#prompt");
  const fundoPrompt = $("#prompt-fundo");
  const promptTitulo = $("#prompt-titulo");
  const promptTexto = $("#prompt-texto");
  const botaoCopiar = $("#copiar-prompt");
  const rotuloCopiar = $("#rotulo-copiar");
  const statusPrompt = $("#prompt-status");
  const botaoFecharPrompt = $("#fechar-prompt");

  const app = $("#app");
  const telaLogin = $("#login");
  const caixaLogin = $("#login-caixa");
  const formLogin = $("#login-form");
  const campoSenha = $("#senha");
  const botaoEntrar = $("#botao-entrar");
  const botaoOlho = $("#mostrar-senha");
  const erroLogin = $("#login-erro");
  const botaoSair = $("#botao-sair");

  const tituloOriginal = document.title;
  const TITULO_LOGIN = "Acesso restrito · Biblioteca de modelos 3D do Max";
  const CHAVE_ACESSO = "biblioteca.max.acesso";
  const senhaConfig = window.BIBLIOTECA_SENHA || null;
  const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const temPonteiroFino = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const estado = { busca: "", nicho: "" };
  const cartoes = [];
  let modeloAtual = null;
  let scrollBiblioteca = 0;
  let timerCopiar = null;
  let acessoLiberado = false;

  // ---------- Utilidades ----------

  function normalizar(texto) {
    return String(texto || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  // Texto de busca de cada modelo, já normalizado (sem acentos e em minúsculas).
  const textoBusca = new Map(
    modelos.map((modelo) => [
      modelo.id,
      normalizar(
        [
          modelo.nome,
          modelo.nicho,
          modelo.descricao,
          (modelo.tags || []).join(" "),
          (modelo.palavras_chave || []).join(" "),
          modelo.id,
        ].join(" ")
      ),
    ])
  );

  // ---------- Acesso: login com senha única (hash SHA-256 em senha.js) ----------

  // SHA-256 em JavaScript puro, usado só se crypto.subtle não estiver disponível
  // (alguns navegadores restringem crypto.subtle quando a página abre por file://).
  function sha256HexLocal(bytes) {
    const K = new Uint32Array([
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ]);
    const h = new Uint32Array([
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
    ]);
    const total = ((bytes.length + 9 + 63) >> 6) << 6;
    const bloco = new Uint8Array(total);
    bloco.set(bytes);
    bloco[bytes.length] = 0x80;
    const vista = new DataView(bloco.buffer);
    const bits = bytes.length * 8;
    vista.setUint32(total - 8, Math.floor(bits / 0x100000000));
    vista.setUint32(total - 4, bits >>> 0);
    const w = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let inicio = 0; inicio < total; inicio += 64) {
      for (let i = 0; i < 16; i += 1) w[i] = vista.getUint32(inicio + i * 4);
      for (let i = 16; i < 64; i += 1) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h[0];
      let b = h[1];
      let c = h[2];
      let d = h[3];
      let e = h[4];
      let f = h[5];
      let g = h[6];
      let hh = h[7];
      for (let i = 0; i < 64; i += 1) {
        const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (hh + s1 + ch + K[i] + w[i]) >>> 0;
        const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (s0 + maj) >>> 0;
        hh = g;
        g = f;
        f = e;
        e = (d + t1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (t1 + t2) >>> 0;
      }
      h[0] = (h[0] + a) >>> 0;
      h[1] = (h[1] + b) >>> 0;
      h[2] = (h[2] + c) >>> 0;
      h[3] = (h[3] + d) >>> 0;
      h[4] = (h[4] + e) >>> 0;
      h[5] = (h[5] + f) >>> 0;
      h[6] = (h[6] + g) >>> 0;
      h[7] = (h[7] + hh) >>> 0;
    }
    return Array.from(h, (valor) => valor.toString(16).padStart(8, "0")).join("");
  }

  async function sha256Hex(texto) {
    const bytes = new TextEncoder().encode(texto);
    if (window.crypto && window.crypto.subtle && typeof window.crypto.subtle.digest === "function") {
      try {
        const buffer = await window.crypto.subtle.digest("SHA-256", bytes);
        return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");
      } catch (erro) {
        // Cai no cálculo local abaixo.
      }
    }
    return sha256HexLocal(bytes);
  }

  function hashEsperado() {
    const hash = senhaConfig && typeof senhaConfig.hash === "string" ? senhaConfig.hash.toLowerCase() : "";
    return /^[0-9a-f]{64}$/.test(hash) ? hash : "";
  }

  // O navegador guarda só um aviso de acesso liberado (ligado ao hash da senha atual), nunca a senha.
  function acessoSalvo() {
    const hash = hashEsperado();
    if (!hash) return false;
    try {
      return window.localStorage.getItem(CHAVE_ACESSO) === "liberado:" + hash.slice(0, 12);
    } catch (erro) {
      return false;
    }
  }

  function salvarAcesso() {
    const hash = hashEsperado();
    if (!hash) return;
    try {
      window.localStorage.setItem(CHAVE_ACESSO, "liberado:" + hash.slice(0, 12));
    } catch (erro) {
      // Sem localStorage (ex.: navegação privada): o acesso vale só até fechar a página.
    }
  }

  function esquecerAcesso() {
    try {
      window.localStorage.removeItem(CHAVE_ACESSO);
    } catch (erro) {
      // Nada para limpar.
    }
  }

  function esconderErroLogin() {
    erroLogin.hidden = true;
    erroLogin.textContent = "";
    campoSenha.removeAttribute("aria-invalid");
    caixaLogin.classList.remove("tremer");
  }

  function mostrarErroLogin(mensagem) {
    erroLogin.textContent = mensagem;
    erroLogin.hidden = false;
    campoSenha.setAttribute("aria-invalid", "true");
    caixaLogin.classList.remove("tremer");
    void caixaLogin.offsetWidth;
    caixaLogin.classList.add("tremer");
  }

  function abrirBiblioteca() {
    acessoLiberado = true;
    telaLogin.hidden = true;
    app.hidden = false;
    esconderErroLogin();
    if (location.hash) {
      aoMudarHash();
    } else {
      document.title = tituloOriginal;
    }
  }

  function sair() {
    acessoLiberado = false;
    esquecerAcesso();
    fecharPrompt(false);
    sairTelaCheia();
    modeloAtual = null;
    secaoDetalhe.hidden = true;
    secaoBiblioteca.hidden = false;
    preview.classList.remove("carregado");
    carregando.hidden = false;
    preview.src = "about:blank";
    limparHash();
    app.hidden = true;
    telaLogin.hidden = false;
    campoSenha.value = "";
    campoSenha.type = "password";
    botaoOlho.setAttribute("aria-pressed", "false");
    botaoOlho.setAttribute("aria-label", "Mostrar senha");
    esconderErroLogin();
    document.title = TITULO_LOGIN;
    campoSenha.focus({ preventScroll: true });
  }

  async function processarLogin(evento) {
    evento.preventDefault();
    esconderErroLogin();

    const esperado = hashEsperado();
    if (!esperado) {
      mostrarErroLogin("A senha da biblioteca não está configurada. Rode biblioteca_sites/atualizar_senha.py.");
      return;
    }

    const valor = campoSenha.value;
    if (!valor) {
      mostrarErroLogin("Digite a senha.");
      campoSenha.focus();
      return;
    }

    botaoEntrar.disabled = true;
    botaoEntrar.textContent = "Entrando…";
    try {
      const hash = await sha256Hex(valor);
      if (hash === esperado) {
        salvarAcesso();
        campoSenha.value = "";
        abrirBiblioteca();
      } else {
        mostrarErroLogin("Senha incorreta. Tente de novo.");
        campoSenha.select();
        campoSenha.focus();
      }
    } catch (erro) {
      mostrarErroLogin("Não foi possível conferir a senha neste navegador.");
    } finally {
      botaoEntrar.disabled = false;
      botaoEntrar.textContent = "Entrar";
    }
  }

  function iniciarAcesso() {
    if (acessoSalvo()) {
      abrirBiblioteca();
      return;
    }
    acessoLiberado = false;
    app.hidden = true;
    telaLogin.hidden = false;
    document.title = TITULO_LOGIN;
  }

  // ---------- Cards da vitrine ----------

  const svgSeta =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function criarCartao(modelo, indice) {
    const flutua = document.createElement("div");
    flutua.className = "cartao-flutua";
    flutua.dataset.nicho = modelo.nicho;
    flutua.dataset.id = modelo.id;
    flutua.style.setProperty("--i", String(indice));
    flutua.style.setProperty("--cor", modelo.cor_destaque);

    const link = document.createElement("a");
    link.className = "cartao";
    link.href = "#modelo/" + modelo.id;
    link.dataset.id = modelo.id;
    link.setAttribute("aria-label", "Abrir o modelo " + modelo.nome + " — " + modelo.nicho);
    link.style.setProperty("--cor", modelo.cor_destaque);

    const brilho = document.createElement("span");
    brilho.className = "cartao__brilho";
    brilho.setAttribute("aria-hidden", "true");

    const capa = document.createElement("div");
    capa.className = "cartao__capa";

    const img = document.createElement("img");
    img.src = modelo.capa;
    img.alt = "Capa do modelo " + modelo.nome;
    img.loading = indice < 3 ? "eager" : "lazy";
    img.draggable = false;

    const nicho = document.createElement("span");
    nicho.className = "cartao__nicho";
    const pontoNicho = document.createElement("i");
    pontoNicho.setAttribute("aria-hidden", "true");
    nicho.append(pontoNicho, document.createTextNode(modelo.nicho));

    const abrir = document.createElement("span");
    abrir.className = "cartao__abrir";
    abrir.innerHTML = "Abrir modelo " + svgSeta;

    capa.append(img, nicho, abrir);

    const corpo = document.createElement("div");
    corpo.className = "cartao__corpo";

    const topo = document.createElement("div");
    topo.className = "cartao__topo";

    const titulo = document.createElement("h3");
    titulo.textContent = modelo.nome;

    const cor = document.createElement("span");
    cor.className = "cartao__cor";
    cor.title = "Cor de destaque: " + modelo.cor_destaque;
    const pontoCor = document.createElement("i");
    pontoCor.setAttribute("aria-hidden", "true");
    cor.append(pontoCor, document.createTextNode(modelo.cor_destaque));

    topo.append(titulo, cor);

    const desc = document.createElement("p");
    desc.className = "cartao__desc";
    desc.textContent = modelo.descricao;

    const tags = document.createElement("ul");
    tags.className = "cartao__tags";
    tags.setAttribute("aria-label", "Tags do modelo");
    const listaTags = modelo.tags || [];
    listaTags.slice(0, 4).forEach((tag) => {
      const li = document.createElement("li");
      li.textContent = tag;
      tags.append(li);
    });
    if (listaTags.length > 4) {
      const mais = document.createElement("li");
      mais.className = "cartao__mais";
      mais.textContent = "+" + (listaTags.length - 4);
      mais.title = listaTags.slice(4).join(", ");
      tags.append(mais);
    }

    corpo.append(topo, desc, tags);
    link.append(brilho, capa, corpo);
    flutua.append(link);

    // Inclinação 3D que acompanha o ponteiro (só em telas com mouse)
    if (temPonteiroFino && !reduzirMovimento) {
      link.addEventListener("pointermove", (evento) => {
        const r = link.getBoundingClientRect();
        const px = (evento.clientX - r.left) / r.width;
        const py = (evento.clientY - r.top) / r.height;
        const ry = ((px - 0.5) * 12).toFixed(2);
        const rx = ((0.5 - py) * 12).toFixed(2);
        link.style.setProperty("--rx", rx + "deg");
        link.style.setProperty("--ry", ry + "deg");
        link.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
        link.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
      });
      link.addEventListener("pointerleave", () => {
        link.style.setProperty("--rx", "0deg");
        link.style.setProperty("--ry", "0deg");
      });
    }

    link.addEventListener("click", (evento) => {
      if (evento.defaultPrevented || evento.button !== 0) return;
      if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
      evento.preventDefault();
      if (location.hash === link.hash) return;
      location.hash = "modelo/" + modelo.id;
    });

    return flutua;
  }

  function montarVitrine() {
    const fragmento = document.createDocumentFragment();
    modelos.forEach((modelo, indice) => {
      const cartao = criarCartao(modelo, indice);
      cartoes.push(cartao);
      fragmento.append(cartao);
    });
    vitrine.append(fragmento);
  }

  // ---------- Filtros ----------

  function montarFiltros() {
    const nichos = [];
    modelos.forEach((modelo) => {
      if (!nichos.includes(modelo.nicho)) nichos.push(modelo.nicho);
    });

    const opcoes = [{ valor: "", rotulo: "Todos" }].concat(
      nichos.map((nicho) => ({ valor: nicho, rotulo: nicho }))
    );

    opcoes.forEach((opcao) => {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "filtro";
      botao.dataset.nicho = opcao.valor;
      botao.textContent = opcao.rotulo;
      botao.setAttribute("aria-pressed", opcao.valor === estado.nicho ? "true" : "false");
      botao.addEventListener("click", () => {
        estado.nicho = opcao.valor;
        atualizarFiltros();
        aplicarFiltros();
      });
      filtrosEl.append(botao);
    });
  }

  function atualizarFiltros() {
    filtrosEl.querySelectorAll(".filtro").forEach((botao) => {
      botao.setAttribute("aria-pressed", botao.dataset.nicho === estado.nicho ? "true" : "false");
    });
  }

  function aplicarFiltros() {
    const termos = normalizar(estado.busca).split(/\s+/).filter(Boolean);
    let visiveis = 0;

    cartoes.forEach((cartao) => {
      const modelo = modelos.find((m) => m.id === cartao.dataset.id);
      let combina = !estado.nicho || cartao.dataset.nicho === estado.nicho;
      if (combina && termos.length) {
        const texto = textoBusca.get(modelo.id) || "";
        combina = termos.every((termo) => texto.includes(termo));
      }
      cartao.hidden = !combina;
      if (combina) visiveis += 1;
    });

    const total = modelos.length;
    contagemEl.textContent =
      visiveis === total ? total + " modelos" : visiveis + " de " + total + " modelos";

    const nenhum = visiveis === 0;
    vazio.hidden = !nenhum;
    vitrine.hidden = nenhum;
    if (nenhum) {
      const busca = estado.busca.trim();
      if (busca) {
        vazioTexto.textContent =
          "Não achamos nenhum modelo para “" + busca + "”. Tente outra palavra ou limpe os filtros.";
      } else {
        vazioTexto.textContent =
          "Não achamos nenhum modelo com esse filtro. Escolha outro nicho ou limpe os filtros.";
      }
    }

    botaoLimparBusca.hidden = estado.busca.length === 0;
  }

  function limparTudo() {
    estado.busca = "";
    estado.nicho = "";
    campoBusca.value = "";
    atualizarFiltros();
    aplicarFiltros();
    campoBusca.focus();
  }

  // ---------- Detalhe e navegação ----------

  function lerHash() {
    const encontrado = (location.hash || "").match(/^#modelo\/([A-Za-z0-9_-]+)$/);
    return encontrado ? encontrado[1] : null;
  }

  function limparHash() {
    if (!location.hash) return;
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch (erro) {
      location.hash = "";
    }
  }

  function preencherDetalhe(modelo) {
    secaoDetalhe.style.setProperty("--cor", modelo.cor_destaque);
    detalheNome.textContent = modelo.nome;
    detalheNicho.textContent = modelo.nicho + " · " + modelo.cor_destaque;
    preview.title = "Preview do modelo " + modelo.nome;
  }

  function abrirModelo(id) {
    const modelo = modelos.find((m) => m.id === id);
    if (!modelo) {
      mostrarBiblioteca();
      return;
    }
    if (modeloAtual && modeloAtual.id === id && !secaoDetalhe.hidden) return;

    if (!secaoDetalhe.hidden) {
      // Já havia um modelo aberto (ex.: link direto com hash trocado).
    } else {
      scrollBiblioteca = window.scrollY;
    }

    modeloAtual = modelo;
    fecharPrompt(false);
    sairTelaCheia();
    preencherDetalhe(modelo);

    secaoBiblioteca.hidden = true;
    secaoDetalhe.hidden = false;

    preview.classList.remove("carregado");
    carregando.hidden = false;
    preview.src = modelo.pasta + "/" + (modelo.arquivo_entrada || "index.html");

    document.title = modelo.nome + " · Biblioteca de modelos 3D do Max";
    window.scrollTo(0, 0);
    botaoVoltar.focus({ preventScroll: true });
  }

  function mostrarBiblioteca() {
    const estavaNoDetalhe = !secaoDetalhe.hidden || modeloAtual !== null;
    modeloAtual = null;
    fecharPrompt(false);
    sairTelaCheia();

    secaoDetalhe.hidden = true;
    secaoBiblioteca.hidden = false;

    preview.classList.remove("carregado");
    carregando.hidden = false;
    preview.src = "about:blank";
    document.title = tituloOriginal;

    if (estavaNoDetalhe) window.scrollTo(0, scrollBiblioteca);
  }

  function aoMudarHash() {
    // Com a biblioteca bloqueada, nada de abrir modelo (nem por mudança no endereço).
    if (!acessoLiberado) return;
    const id = lerHash();
    if (id) {
      if (!modelos.some((m) => m.id === id)) {
        limparHash();
        mostrarBiblioteca();
        return;
      }
      abrirModelo(id);
    } else {
      mostrarBiblioteca();
    }
  }

  function voltarParaBiblioteca() {
    // Limpa o hash sem criar entrada nova e volta para a vitrine. Assim o botão
    // Voltar funciona sempre, mesmo com o histórico do iframe no meio.
    limparHash();
    mostrarBiblioteca();
  }

  // ---------- Tela cheia ----------

  function sairTelaCheia() {
    if (!secaoDetalhe.classList.contains("detalhe--cheia")) return;
    secaoDetalhe.classList.remove("detalhe--cheia");
    document.body.classList.remove("tela-cheia-ativa");
    botaoTelaCheia.setAttribute("aria-pressed", "false");
    rotuloTelaCheia.textContent = "Tela cheia";
  }

  function alternarTelaCheia() {
    const ativar = !secaoDetalhe.classList.contains("detalhe--cheia");
    secaoDetalhe.classList.toggle("detalhe--cheia", ativar);
    document.body.classList.toggle("tela-cheia-ativa", ativar);
    botaoTelaCheia.setAttribute("aria-pressed", ativar ? "true" : "false");
    rotuloTelaCheia.textContent = ativar ? "Sair da tela cheia" : "Tela cheia";
  }

  // ---------- Prompt ----------

  function resetarBotaoCopiar() {
    if (timerCopiar) {
      window.clearTimeout(timerCopiar);
      timerCopiar = null;
    }
    botaoCopiar.classList.remove("copiado");
    rotuloCopiar.textContent = "Copiar prompt";
  }

  function abrirPrompt() {
    if (!modeloAtual) return;
    resetarBotaoCopiar();
    statusPrompt.textContent = "";
    statusPrompt.classList.remove("erro");

    promptTitulo.textContent = modeloAtual.nome;
    promptTexto.textContent =
      prompts[modeloAtual.id] || "O prompt deste modelo ainda não foi gerado. Rode atualizar_dados.py.";
    promptTexto.scrollTop = 0;

    painelPrompt.hidden = false;
    fundoPrompt.hidden = false;
    document.body.classList.add("prompt-aberto");
    botaoPrompt.setAttribute("aria-expanded", "true");
    botaoCopiar.focus();
  }

  function fecharPrompt(devolverFoco) {
    if (painelPrompt.hidden) return;
    painelPrompt.hidden = true;
    fundoPrompt.hidden = true;
    document.body.classList.remove("prompt-aberto");
    botaoPrompt.setAttribute("aria-expanded", "false");
    if (devolverFoco && !secaoDetalhe.hidden) botaoPrompt.focus();
  }

  function copiarComTextarea(texto) {
    const area = document.createElement("textarea");
    area.value = texto;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "0";
    area.style.width = "1px";
    area.style.height = "1px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, texto.length);
    let deuCerto = false;
    try {
      deuCerto = document.execCommand("copy");
    } catch (erro) {
      deuCerto = false;
    }
    area.remove();
    return deuCerto;
  }

  async function copiarPrompt() {
    const texto = promptTexto.textContent || "";
    if (!texto) return;

    resetarBotaoCopiar();
    statusPrompt.classList.remove("erro");
    statusPrompt.textContent = "";

    let copiou = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(texto);
        copiou = true;
      }
    } catch (erro) {
      copiou = false;
    }

    if (!copiou) copiou = copiarComTextarea(texto);

    if (copiou) {
      botaoCopiar.classList.add("copiado");
      rotuloCopiar.textContent = "Copiado!";
      statusPrompt.textContent = "Prompt copiado para a área de transferência.";
      timerCopiar = window.setTimeout(resetarBotaoCopiar, 2600);
    } else {
      statusPrompt.classList.add("erro");
      statusPrompt.textContent =
        "Não foi possível copiar sozinho. Selecione o texto abaixo e copie com Ctrl+C.";
      const intervalo = document.createRange();
      intervalo.selectNodeContents(promptTexto);
      const selecao = window.getSelection();
      selecao.removeAllRanges();
      selecao.addRange(intervalo);
    }
  }

  // ---------- Eventos ----------

  campoBusca.addEventListener("input", () => {
    estado.busca = campoBusca.value;
    aplicarFiltros();
  });

  botaoLimparBusca.addEventListener("click", () => {
    estado.busca = "";
    campoBusca.value = "";
    aplicarFiltros();
    campoBusca.focus();
  });

  botaoLimparFiltros.addEventListener("click", limparTudo);

  marca.addEventListener("click", (evento) => {
    if (!secaoDetalhe.hidden) {
      evento.preventDefault();
      voltarParaBiblioteca();
      return;
    }
    if (location.hash && !lerHash()) {
      evento.preventDefault();
      limparHash();
      window.scrollTo({ top: 0, behavior: reduzirMovimento ? "auto" : "smooth" });
    }
  });

  preview.addEventListener("load", () => {
    if (!modeloAtual) return;
    const src = preview.getAttribute("src") || "";
    if (!src || src === "about:blank") return;
    carregando.hidden = true;
    preview.classList.add("carregado");
  });

  formLogin.addEventListener("submit", processarLogin);
  campoSenha.addEventListener("input", () => {
    if (!erroLogin.hidden) esconderErroLogin();
  });
  botaoOlho.addEventListener("click", () => {
    const mostrar = campoSenha.type === "password";
    campoSenha.type = mostrar ? "text" : "password";
    botaoOlho.setAttribute("aria-pressed", mostrar ? "true" : "false");
    botaoOlho.setAttribute("aria-label", mostrar ? "Ocultar senha" : "Mostrar senha");
    campoSenha.focus();
  });
  botaoSair.addEventListener("click", sair);

  botaoVoltar.addEventListener("click", voltarParaBiblioteca);
  botaoPrompt.addEventListener("click", () => {
    if (painelPrompt.hidden) abrirPrompt();
    else fecharPrompt(true);
  });
  botaoFecharPrompt.addEventListener("click", () => fecharPrompt(true));
  fundoPrompt.addEventListener("click", () => fecharPrompt(true));
  botaoCopiar.addEventListener("click", copiarPrompt);
  botaoTelaCheia.addEventListener("click", alternarTelaCheia);

  document.addEventListener("keydown", (evento) => {
    if (evento.key !== "Escape") return;
    if (!painelPrompt.hidden) {
      fecharPrompt(true);
    } else if (secaoDetalhe.classList.contains("detalhe--cheia")) {
      sairTelaCheia();
      botaoTelaCheia.focus();
    }
  });

  window.addEventListener("hashchange", aoMudarHash);

  // ---------- Início ----------

  montarVitrine();
  montarFiltros();
  aplicarFiltros();

  iniciarAcesso();
})();

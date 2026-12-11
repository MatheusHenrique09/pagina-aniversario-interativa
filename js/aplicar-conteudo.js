/**
 * aplicar-conteudo.js — escreve os dados de conteudo.js (window.CONTEUDO) na página.
 *
 * Também expõe window.__t(caminho, padrão), usada pelo script.js para ler senha, data,
 * mensagens etc. Se o conteudo.js não existir ou um campo estiver vazio, vale o texto
 * original do HTML. Qualquer erro vira apenas um aviso no console (a página continua).
 */
/* Aplica o conteudo.js (se existir) aos textos da página.
   Sem o arquivo, ou com campos vazios, valem os textos originais escritos no HTML. */
(function () {
  const C = window.CONTEUDO || {};
  window.__t = (path, fallback) => {
    const value = path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), C);
    return value === undefined || value === null || value === "" ? fallback : value;
  };
  const t = window.__t;
  const $q = (selector, root = document) => root.querySelector(selector);
  const setText = (el, value) => { if (el && typeof value === "string" && value) el.textContent = value; };
  // cola as 2 últimas palavras ao final (evita emoji sozinho na última linha)
  const keepTail = text => text.replace(/\s(\S+)\s(\S+)$/, "\u00a0$1\u00a0$2");

  try {
    if (C.tituloAba) document.title = C.tituloAba;

    // cadeado
    setText($q("#lockTitle"), t("cadeado.titulo"));
    setText($q(".lock-card p"), t("cadeado.instrucao"));
    setText($q("#lockMsg"), t("cadeado.dica"));
    const senha = String(t("cadeado.senha", "0101"));
    const dots = $q("#lockDots");
    if (dots && dots.children.length !== senha.length) {
      dots.textContent = "";
      for (let i = 0; i < senha.length; i++) dots.appendChild(document.createElement("i"));
    }

    // presente, envelope e ursinho
    setText($q(".gift-text .gold-text"), t("presente.texto"));
    setText($q(".seal small"), t("envelope.toque"));
    setText($q(".bear-caption"), t("envelope.legendaUrso"));
    setText($q("#hint"), t("envelope.dica"));

    // carta
    setText($q(".stamp-header .date"), t("carta.de"));
    setText($q(".stamp-header .date")?.nextElementSibling, t("carta.assunto"));
    setText($q(".letter h1"), t("carta.titulo"));
    setText($q("#letterContent"), t("carta.texto"));
    setText($q("#signature"), t("carta.assinatura"));
    const selo = t("carta.selo");
    const stamp = $q(".stamp");
    if (stamp && Array.isArray(selo) && selo.length) {
      stamp.textContent = "";
      selo.forEach((linha, i) => {
        if (i) stamp.appendChild(document.createElement("br"));
        stamp.appendChild(document.createTextNode(linha));
      });
    }

    // contador e mensagem secreta (a data e o texto são lidos pelo script principal)
    setText($q(".together .section-title"), t("contador.titulo"));
    setText($q(".together-sub"), t("contador.descricao"));

    // bolo
    setText($q(".cake-section .section-title"), t("bolo.titulo"));
    setText($q(".cake-section > p"), t("bolo.instrucao"));
    setText($q(".cake-middle .cake-sign"), t("bolo.placaMeio"));
    setText($q(".cake-bottom .cake-sign"), t("bolo.placaBaixo"));
    setText($q("#wish h3"), t("bolo.desejoTitulo"));
    setText($q("#wish p"), t("bolo.desejoTexto"));

    // balões
    setText($q(".balloons .section-title"), t("baloes.titulo"));
    setText($q("#balloonNote"), t("baloes.instrucao"));
    const motivos = t("baloes.motivos");
    const baloes = [...document.querySelectorAll(".balloon")];
    if (Array.isArray(motivos) && motivos.length) {
      baloes.forEach((balao, i) => {
        if (i < motivos.length) balao.dataset.reason = motivos[i];
        else balao.remove();
      });
      const total = Math.min(baloes.length, motivos.length);
      setText($q("#balloonCount"), `0 de ${total} estourados`);
    }

    // fotos
    const galerias = [...document.querySelectorAll(".gallery")];
    setText(galerias[0]?.previousElementSibling?.previousElementSibling, t("fotos.titulo"));
    setText(galerias[0]?.previousElementSibling, t("fotos.instrucao"));
    const dicas = [...document.querySelectorAll(".gallery-hint")];
    setText(dicas[0], t("fotos.dica1"));
    setText(dicas[1], t("fotos.dica2"));
    [t("fotos.varal1"), t("fotos.varal2")].forEach((lista, g) => {
      if (!Array.isArray(lista) || !galerias[g]) return;
      [...galerias[g].querySelectorAll(".polaroid")].forEach((card, i) => {
        const item = lista[i];
        if (!item) return;
        const img = $q("img", card);
        if (item.imagem) {
          const ilustracao = img.dataset.fallback || img.getAttribute("src");
          img.dataset.fallback = ilustracao;
          img.onerror = () => { if (img.src !== ilustracao) img.src = ilustracao; };
          img.src = item.imagem;
        }
        setText($q(".caption", card), item.legenda);
        setText($q(".back-text", card), item.verso);
        if (item.legenda) {
          img.alt = item.descricao || `Foto: ${item.legenda}`;
          card.setAttribute("aria-label", `Virar foto: ${item.legenda}`);
        }
      });
    });

    // final da carta
    setText($q(".closing h2"), t("rodape.titulo"));
    const paragrafos = [...document.querySelectorAll(".closing > p:not(.celebrate-msg)")];
    const p1 = t("rodape.paragrafo1"), p2 = t("rodape.paragrafo2");
    if (p1 && paragrafos[0]) paragrafos[0].textContent = keepTail(p1);
    if (p2 && paragrafos[1]) paragrafos[1].textContent = keepTail(p2);
    const ps = t("rodape.ps");
    const nota = $q(".ps-note");
    if (nota && ps) {
      nota.textContent = "";
      const rotulo = document.createElement("b");
      rotulo.textContent = t("rodape.psRotulo", "P.S.");
      nota.append(rotulo, document.createTextNode(" " + ps));
    }
    setText($q("#celebrateButton"), t("rodape.botaoComemorar"));
    setText($q("#closeButton"), t("rodape.botaoFechar"));

    // tela final
    setText($q("#cinematicTitle"), t("final.titulo"));
    setText($q(".cinematic-content p"), t("final.texto"));
    setText($q("#returnButton"), t("final.botao"));

    // músicas
    const audio = $q("#music");
    const arq1 = t("musicas.0.arquivo"), arq2 = t("musicas.1.arquivo");
    if (audio && arq1) audio.setAttribute("src", arq1);
    if (audio && arq2) audio.dataset.altSrc = arq2;
    const nome1 = t("musicas.0.nome", "Caixinha de música");
    $q("#trackButton")?.setAttribute("aria-label", `Trocar música (1 de 2: ${nome1})`);
  } catch (erro) {
    console.warn("Não foi possível aplicar o conteudo.js:", erro);
  }
})();

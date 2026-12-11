/* ==========================================================================
   conteudo.js  —  TODOS OS TEXTOS DA PÁGINA FICAM AQUI
   ==========================================================================
   Como usar
   1) Deixe este arquivo na MESMA pasta do index.html.
   2) Mude só o que está entre aspas "assim". Não apague as aspas, vírgulas nem chaves.
   3) Linhas que começam com // são comentários (anotações) e podem ser ignoradas.
   4) Emojis podem ser usados à vontade. 😊
   5) Para usar aspas dentro de um texto, escreva \"assim\" (com a barra antes).
   6) Se algum campo ficar vazio (""), a página usa o texto original.
   7) A carta usa crases (`) em vez de aspas: assim dá para escrever em várias linhas.
   ========================================================================== */

window.CONTEUDO = {

  // Título que aparece na aba do navegador
  tituloAba: "Para [nome] ❤️ | Feliz Aniversário",

  // ---------- Tela do cadeado ----------
  cadeado: {
    senha: "0101",          // só números. Pode ter 4, 6 ou 8 dígitos (ex.: "01012024")
    titulo: "Só para você, [nome]",
    instrucao: "Digite o dia e o mês em que nos conhecemos",
    dica: "Dica: DD MM",
    acerto: "Era essa mesma! 💞",
    erro: "Hmm… essa não é a data certa 💭"
  },

  // ---------- Tela do presente ----------
  presente: {
    texto: "Toque no presente para abrir!"
  },

  // ---------- Envelope e ursinho ----------
  envelope: {
    toque: "Toque para abrir",
    legendaUrso: "Um presente feito com todo meu amor! 🧸❤️",
    dica: "Uma cartinha feita especialmente para você, [nome]. ❤️"
  },

  // ---------- A carta ----------
  carta: {
    de: "De [remetente] • Para [nome] ❤️",
    assunto: "COM TODO O MEU AMOR",
    selo: ["♥", "2026", "BR"],               // as 3 linhas do selo de correio
    titulo: "Feliz Aniversário, [nome]! ✨",
    // Cada linha nova vira um novo parágrafo. A última linha antes da assinatura é o fecho.
    texto: `[nome], minha estrela,

Hoje é um daqueles dias em que o coração transborda gratidão. É o dia em que o mundo ganhou a pessoa mais doce, incrível e luminosa que eu já conheci. ❤️

Olhar para você é ter a certeza diária de que a vida fica muito mais bonita quando compartilhada com quem amamos de verdade. Você tem o dom de transformar a rotina em abrigo e qualquer lugar comum no meu cantinho favorito do mundo.

Quero que você nunca se esqueça do quanto é especial, inteligente e infinitamente amada. Que a vida te presenteie com sorrisos sinceros, sonhos realizados, muita saúde, paz no coração e alegrias abundantes neste novo ano que se inicia.

Obrigado por ser essa pessoa tão linda por dentro e por fora, por me inspirar e por tornar cada dia meu mais leve e feliz. Se eu pudesse te dar um único presente hoje, seria a chance de se enxergar através dos meus olhos: só assim você entenderia a imensidão do seu brilho.

Feliz aniversário, minha estrela! Que este novo ciclo venha repleto de bênçãos e momentos inesquecíveis.

Com todo o amor que existe em mim,`,
    assinatura: "[remetente] ❤️",
    dicaAberta: "Leia com carinho e revele a mensagem secreta. ❤️"
  },

  // ---------- Contador de tempo juntos ----------
  contador: {
    inicio: [2024, 1, 1, 12, 0],           // [ano, mês (1 a 12), dia, hora, minuto]
    titulo: "Nosso tempo juntos 💞",
    descricao: "Desde 01/01/2024 às 12:00, quando nossos caminhos se cruzaram.",
    total: "Isso dá {dias} dias de nós ❤️"   // {dias} vira o número automaticamente
  },

  // ---------- Mensagem secreta (aparece ao passar o dedo) ----------
  segredo: {
    texto: "Você é a minha escolha diária, o meu porto seguro e o maior presente que a vida me deu. Te amo infinitamente, [nome]! ❤️✨"
  },

  // ---------- Bolo ----------
  bolo: {
    titulo: "Faça um pedido, [nome] ✨",
    instrucao: "Feche os olhos, escolha um desejo e sopre em direção ao microfone ou use o botão.",
    placaMeio: "Feliz aniversário",     // escrito na camada do meio (texto curto)
    placaBaixo: "Mais um ano de luz ✨",     // escrito na camada de baixo (texto curto)
    desejoTitulo: "Que seu desejo se realize! 💖",
    desejoTexto: "Que nunca faltem amor, alegria e motivos para acreditar nos seus sonhos."
  },

  // ---------- Balões de motivos ----------
  baloes: {
    titulo: "Motivos para te amar 🎈",
    instrucao: "Toque nos balões para estourar e descobrir 💭",
    // Um motivo por balão (são 6 balões). Se colocar menos, sobram menos balões.
    motivos: [
      "Seu sorriso ilumina até o dia mais cinzento.",
      "Você me faz rir até quando eu não quero.",
      "Com você, o simples vira especial.",
      "Seu jeito de cuidar de quem ama.",
      "Você me deixa ser exatamente quem eu sou.",
      "Ao seu lado eu me sinto em casa."
    ],
    final: "E ainda tem mil motivos que não cabem em balão ❤️"
  },

  // ---------- Fotos (dois varais, 4 fotos cada) ----------
  fotos: {
    titulo: "Pequenos momentos, grandes lembranças 📸",
    instrucao: "Toque nas fotos para virar e ler uma mensagem.",
    dica1: "Deslize (ou arraste, ou use as setas) e toque nas fotos 💌",
    dica2: "Tem mais lembranças para descobrir 💞",
    // imagem: caminho da foto. Ex.: "assets/fotos/foto-01.jpg". Vazio = foto de teste.
    // legenda: texto embaixo da foto. verso: mensagem que aparece ao virar a foto.
    varal1: [
      { imagem: "", legenda: "Meu lugar favorito ❤️", verso: "Meu lugar favorito no mundo é onde posso estar bem pertinho de você." },
      { imagem: "", legenda: "Seu sorriso 🌷", verso: "Seu sorriso ilumina tudo ao redor e consegue deixar lindo até o dia mais difícil." },
      { imagem: "", legenda: "Nós e o futuro ✨", verso: "Que a gente continue colecionando momentos mágicos e escolhendo um ao outro todos os dias." },
      { imagem: "", legenda: "Domingos juntos ☕", verso: "Qualquer domingo vira o melhor dia da semana quando é ao seu lado." }
    ],
    varal2: [
      { imagem: "", legenda: "Primeiro encontro 💌", verso: "Você chegou e o mundo ficou mais bonito." },
      { imagem: "", legenda: "Dias de chuva ☔", verso: "Até a chuva fica boa quando é ao seu lado." },
      { imagem: "", legenda: "Nosso cantinho 🏡", verso: "Qualquer lugar vira lar com você." },
      { imagem: "", legenda: "Todo dia com você 🌅", verso: "Todo amanhecer é melhor porque você existe." }
    ]
  },

  // ---------- Final da carta ----------
  rodape: {
    titulo: "Uma última coisa, minha estrela… 💌",
    paragrafo1: "Não importa quantos aniversários ainda virão: eu espero estar sempre por perto para celebrar cada um deles ao seu lado. Você merece o mundo e todo o carinho que existe nele.",
    paragrafo2: "Feliz vida, [nome]. Eu te amo demais! ❤️",
    psRotulo: "P.S.",
    ps: "Guarde esta página: sempre que sentir saudade, é só voltar aqui. 💌",
    botaoComemorar: "Celebrar seu dia 🎉",
    botaoFechar: "Fechar a carta 💌",
    // Cada toque em "Comemorar" mostra a próxima frase (e volta ao começo no fim)
    mensagensComemorar: [
      "Parabéns, [nome]! 🎉",
      "Que seja o seu melhor ano! ✨",
      "Você merece o mundo todo! 💖",
      "Eu te amo demais, minha estrela! ❤️"
    ]
  },

  // ---------- Tela final (depois de apagar a vela) ----------
  final: {
    titulo: "Mais um ano de conquistas e de luz!",
    texto: "Que a vida continue te presenteando com amor, sorrisos e momentos inesquecíveis. Feliz aniversário, [nome]! ✨",
    botao: "Reviver esse momento 💌"
  },

  // ---------- Músicas ----------
  // arquivo: caminho do MP3. Ex.: "assets/audio/musica-1.mp3". Vazio = música de teste.
  musicas: [
    { nome: "Caixinha de música", arquivo: "" },
    { nome: "Valsa ao piano", arquivo: "" }
  ]
};

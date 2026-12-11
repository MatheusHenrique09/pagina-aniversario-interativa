# 🎂 Página de Aniversário Interativa

> Um presente digital em **HTML, CSS e JavaScript puros** — sem framework, sem build, sem servidor. Uma pequena história interativa: cadeado, presente, envelope com selo de cera, carta que se escreve sozinha, bolo com vela que se apaga **soprando no microfone**, balões, varais de fotos e uma tela final.

**🔗 Demonstração:** _(adicione aqui o link depois de publicar — veja [docs/PUBLICACAO.md](docs/PUBLICACAO.md))_

<!-- Capturas de tela: adicione imagens em docs/capturas/ (veja o LEIA-ME dessa pasta) e troque este comentário, por exemplo:
<p>
  <img src="docs/capturas/01-cadeado.png" width="200" alt="Cadeado numérico">
  <img src="docs/capturas/03-envelope.png" width="200" alt="Envelope com selo de cera e ursinho">
  <img src="docs/capturas/04-carta.png" width="200" alt="Carta aberta">
</p>
-->

> ℹ️ Este repositório contém a **versão genérica e fictícia** (personagens "Alex" e "Sam"). Nenhum dado pessoal real, foto ou música de terceiros está incluído.

## Sumário

- [Por que este projeto](#-por-que-este-projeto)
- [Destaques técnicos](#-destaques-técnicos)
- [Funcionalidades](#-funcionalidades)
- [Como rodar](#-como-rodar)
- [Personalização sem mexer no código](#-personalização-sem-mexer-no-código)
- [Arquitetura](#-arquitetura)
- [Qualidade e verificação](#-qualidade-e-verificação)
- [Acessibilidade](#-acessibilidade)
- [Decisões e aprendizados](#-decisões-e-aprendizados)
- [Limitações conhecidas](#-limitações-conhecidas)
- [Roadmap](#-roadmap)
- [Uso de IA no desenvolvimento](#-uso-de-ia-no-desenvolvimento)
- [Documentação](#-documentação) · [Licença](#-licença) · [Autor](#-autor)

## 💡 Por que este projeto

Nasceu como um presente de aniversário feito à mão e virou um laboratório de front-end: como criar uma experiência **rica, acessível e leve** usando apenas a plataforma web — animação, áudio, microfone, toque, vibração — e como **separar conteúdo de código** para que qualquer pessoa personalize a página editando um único arquivo de texto.

## 🧩 Destaques técnicos

| Tema | Onde ver | O que demonstra |
|---|---|---|
| **Separação conteúdo × código** | `conteudo.js`, `js/aplicar-conteudo.js` | Configuração declarativa, valores padrão, tolerância a falhas (a página abre mesmo sem o arquivo) |
| **Áudio sintetizado (Web Audio API)** | `playSound`, `tone`, `noiseBurst` em `js/script.js` | Efeitos sonoros (papel, estouro, carimbo, teclas) gerados por osciladores e ruído filtrado — **zero arquivos de efeitos** |
| **Soprar para apagar a vela** | `requestMicrophone`, `detectBreath` | `getUserMedia`, `AnalyserNode`, filtro passa-baixa e limiar de duração para distinguir sopro de voz/música |
| **Efeito "máquina de escrever" sem reflow** | `startTypewriter` | O texto completo já ocupa o espaço (parte pendente transparente), então a folha **não cresce** durante a digitação |
| **Gestos confiáveis em WebViews** | mensagem secreta, varais | Eventos de ponteiro **e** de toque, `touch-action`, plano B com botão |
| **Acessibilidade** | `inert`, `aria-*`, `prefers-reduced-motion` | Telas cheias bloqueiam o conteúdo de fundo; teclado; menos movimento sob demanda |
| **Ilustração em SVG** | ursinho de pelúcia, selo de cera, girassóis | Gradientes, filtros (`feTurbulence`), animação por CSS sem imagens rasterizadas |
| **Verificação automática** | `scripts/verificar.mjs`, GitHub Actions | Sintaxe, referências de arquivos, ids e estrutura do conteúdo checados em CI |

## ✨ Funcionalidades

| Etapa | O que acontece |
|---|---|
| 🔒 Cadeado | Teclado numérico; só abre com a senha configurada |
| 🎁 Presente | Caixa 3D que abre com luz, confete e música |
| ✉️ Envelope | Selo de cera derretida, carimbo postal e ursinho de pelúcia com girassóis |
| 💌 Carta | Papel texturizado, texto digitado letra por letra (toque para pular), assinatura manuscrita |
| ⏳ Contador | Meses, dias, horas, minutos e segundos desde uma data configurável, ao vivo |
| 🖤 Mensagem secreta | Tarja de tinta revelada com o dedo (ou botão "Revelar tudo") |
| 🎂 Bolo | Vela apagada **soprando no microfone** (ou por botão), fumaça e tela final animada |
| 🎈 Balões | Seis balões que estouram revelando um motivo cada; no fim, um coração e os balões voltam |
| 📸 Varais | Dois varais de fotos que balançam, viram ao toque e rolam (setas e arrastar no computador) |
| 🎉 Comemorar | Chuva de confete e uma frase carinhosa diferente a cada toque |
| 🎵 Músicas | Duas faixas à escolha (botão ♫) |

Também: efeitos sonoros e vibração no celular, pétalas caindo e respeito a quem prefere menos animação.

## 🚀 Como rodar

Requisitos: um navegador atual. Opcional: Node.js 18+ (para a verificação) e Python 3 (servidor local).

```bash
git clone https://github.com/SEU-USUARIO/pagina-aniversario-interativa.git
cd pagina-aniversario-interativa

# Opção 1: abra o index.html (duplo clique)
# Opção 2: servidor local (necessário para testar o microfone em localhost)
python3 -m http.server 8000     # http://localhost:8000
```

Senha de exemplo do cadeado: **0101**.

> O **microfone só funciona em HTTPS** (ou `localhost`). Veja [docs/PUBLICACAO.md](docs/PUBLICACAO.md) para publicar de graça.

## ✏️ Personalização sem mexer no código

Quase tudo está em **`conteudo.js`**: textos, senha, data do contador, motivos dos balões, legendas, fotos e músicas.

```js
window.CONTEUDO = {
  cadeado:  { senha: "0101", titulo: "Só para você, Alex" },
  contador: { inicio: [2024, 1, 1, 12, 0] },          // [ano, mês, dia, hora, minuto]
  baloes:   { motivos: ["Seu sorriso ilumina...", "..."] },
  fotos:    { varal1: [{ imagem: "assets/fotos/foto-01.jpg", legenda: "…", verso: "…" }] }
};
```

Campo vazio = usa o texto original. Guia completo: **[docs/PERSONALIZACAO.md](docs/PERSONALIZACAO.md)**.

## 🏗️ Arquitetura

Visão geral da experiência:

```mermaid
flowchart LR
  A[🔒 Cadeado] --> B[🎁 Presente] --> C[✉️ Envelope] --> D[💌 Carta]
  D --> E[⏳ Contador]
  D --> F[🖤 Mensagem secreta]
  D --> G[🎂 Bolo + sopro] --> H[✨ Tela final]
  D --> I[🎈 Balões]
  D --> J[📸 Varais]
```

Fluxo dos dados (ordem de carregamento dos scripts):

```mermaid
flowchart LR
  C["conteudo.js<br/>window.CONTEUDO"] --> AP["aplicar-conteudo.js<br/>preenche o DOM e expõe window.__t()"]
  AP --> DOM[("index.html")]
  AP --> S["script.js<br/>comportamento"]
```

```
pagina-aniversario-interativa/
├── index.html              Estrutura (marcação e ilustrações SVG)
├── conteudo.js             ✏️ Textos, senha, datas, fotos e músicas
├── css/style.css           Visual, animações, responsividade
├── js/
│   ├── aplicar-conteudo.js Lê o conteudo.js e preenche a página
│   ├── script.js           Comportamento (cadeado, carta, bolo, balões, sons…)
│   └── vendor/             canvas-confetti (ISC), cópia local
├── assets/
│   ├── audio/              Duas faixas de exemplo sintetizadas
│   └── fotos/              Ilustrações de exemplo (SVG) e lugar para as suas fotos
├── scripts/verificar.mjs   Verificações automáticas
├── docs/                   Documentação detalhada
└── .github/workflows/      CI
```

Detalhes e mapa das funções: **[docs/ARQUITETURA.md](docs/ARQUITETURA.md)**.

## ✅ Qualidade e verificação

```bash
npm run verificar     # ou: node scripts/verificar.mjs
```

Checa a sintaxe de todos os JavaScripts, se os arquivos referenciados existem, ids repetidos no HTML, ids usados pelo script e a estrutura do `conteudo.js`. O mesmo script roda no **GitHub Actions** a cada push e pull request (`.github/workflows/verificar.yml`).

Roteiro de testes manuais: seção final de [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

> **Ainda não há** testes automatizados de interface nem medição de desempenho publicada (veja [Roadmap](#-roadmap)).

## ♿ Acessibilidade

- Idioma (`pt-BR`), rótulos `aria-*` e regiões com `role`/`aria-live`.
- O que fica atrás de uma tela cheia (cadeado, presente, final) é desativado com `inert`.
- Cadeado e presente funcionam pelo teclado; cartões e botões são elementos `<button>`.
- `prefers-reduced-motion` reduz animações e desliga pétalas e confete.
- Plano B para gestos: botão "Revelar tudo" e setas nos varais (no computador).

Pendente: teste com leitores de tela reais e revisão formal de contraste.

## 🧠 Decisões e aprendizados

Problemas reais encontrados no caminho e como foram resolvidos:

| Problema | Causa | Solução |
|---|---|---|
| Cartões de foto invisíveis | Contêiner interno era um `<span>` "em linha"; o cartão (posicionado) colapsava para tamanho ~0 | `display: block` no contêiner |
| Giro 3D das fotos falhava em alguns navegadores embutidos | `preserve-3d` + `backface-visibility` | Giro 2D com `scaleX` |
| Mensagem secreta não respondia em WebViews | Eventos de ponteiro do toque eram cancelados | Eventos de toque diretos + `touch-action: none` + botão de reserva |
| Envelope encolhia ao fechar a carta | Classe `stamp` reutilizada (já existia, com outro tamanho) | Nome de classe único; documentado |
| Emoji virava silhueta no texto dourado | `background-clip: text` aplicado ao emoji | Efeito só nas palavras, emojis fora |
| A folha "crescia" enquanto o texto era digitado | O texto era inserido aos poucos | Texto completo reservado (parte pendente transparente) |
| Palavras coladas na tela final | Espaço dentro de `inline-block` é ignorado | Espaço como nó de texto entre os elementos |
| Fotos preguiçosas escondidas por engano | `complete` é verdadeiro e `naturalWidth` zero em imagens `lazy` ainda não carregadas | Marcar como ausente só no evento `error` |

Outras escolhas: música só começa no toque do presente (exigência de autoplay); confete carregado de **cópia local** (sem CDN); efeitos sonoros **sintetizados** para não depender de arquivos.

## ⚠️ Limitações conhecidas

- O CSS foi construído em camadas: blocos de refinamento no fim sobrescrevem regras anteriores (há seletores repetidos). Funciona, mas é frágil para manutenção. Veja [docs/ARQUITETURA.md](docs/ARQUITETURA.md#organização-do-css).
- `script.js` é um arquivo único e longo; dividir em módulos está no roadmap.
- A senha do cadeado fica **visível no código**: cria a surpresa, **não é segurança**.
- Não foi medido o desempenho em celulares de entrada; há muitas animações contínuas e filtros SVG.
- Vibração (`navigator.vibrate`) não existe no iPhone (opcional).
- Fontes vêm do Google Fonts; sem internet, usam-se fontes de reserva.
- Testado manualmente em um celular Android; falta cobertura em iPhone/Safari e outros navegadores.

## 🗺️ Roadmap

- [ ] Consolidar o CSS (um bloco por componente) e dividir o `script.js` em módulos ES
- [ ] Medir com Lighthouse e publicar os resultados aqui
- [ ] Capturas de tela e demonstração em vídeo no README
- [ ] Editor com pré-visualização ao vivo e geração do link da página
- [ ] Modelos adicionais (namoro, Dia das Mães, amizade) como temas
- [ ] Testes de interface (Playwright)
- [ ] Hospedar as fontes localmente

## 🤖 Uso de IA no desenvolvimento

O código foi desenvolvido de forma **iterativa com o assistente de IA Claude (Anthropic)**: o autor definiu o produto e os requisitos, testou a página em um celular real, apontou os problemas (por captura de tela) e decidiu os rumos; o assistente gerou e ajustou o código a cada rodada. Registro isso por transparência — e porque os problemas listados em [Decisões e aprendizados](#-decisões-e-aprendizados) vieram desse ciclo de teste e correção.

## 📚 Documentação

| Documento | Para quê |
|---|---|
| [docs/PERSONALIZACAO.md](docs/PERSONALIZACAO.md) | Todos os campos do `conteudo.js`, fotos e músicas |
| [docs/ARQUITETURA.md](docs/ARQUITETURA.md) | Como o projeto funciona por dentro |
| [docs/PUBLICACAO.md](docs/PUBLICACAO.md) | Netlify, GitHub Pages e HTTPS |
| [docs/SOLUCAO-DE-PROBLEMAS.md](docs/SOLUCAO-DE-PROBLEMAS.md) | Perguntas e erros comuns |
| [CHANGELOG.md](CHANGELOG.md) | Histórico de versões |
| [CREDITOS.md](CREDITOS.md) | Bibliotecas, fontes e licenças de terceiros |

## 📄 Licença

Código sob licença **MIT** ([LICENSE](LICENSE)). Bibliotecas e fontes de terceiros: [CREDITOS.md](CREDITOS.md).

## 👤 Autor

**Matheus Henrique de Oliveira Mendes**
Tecnólogo em Análise e Desenvolvimento de Sistemas.

<!-- Adicione aqui seus links: GitHub, LinkedIn, e-mail. -->

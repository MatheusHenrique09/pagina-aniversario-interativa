# Guia de personalização

Tudo que é texto, senha, data, foto ou música é configurado em **`conteudo.js`**. Você não precisa mexer em HTML, CSS ou JavaScript.

## Regras de ouro

1. Edite apenas o que está **entre aspas** `"assim"`. Não apague aspas, vírgulas nem chaves.
2. Linhas começando com `//` são comentários.
3. Para usar aspas dentro de um texto, escreva `\"assim\"`.
4. Campo **vazio** (`""`) = a página usa o texto original do HTML.
5. Emojis são bem-vindos. 😊
6. Depois de salvar, **recarregue** a página (use Ctrl+F5 / "recarregar sem cache" se não mudar).

Se o `conteudo.js` estiver ausente ou com erro de digitação, a página ainda abre, com os textos originais (e um aviso no console do navegador).

## Campos

### Geral
| Campo | O que é |
|---|---|
| `tituloAba` | Título na aba do navegador |

### `cadeado`
| Campo | O que é |
|---|---|
| `senha` | Só números. 4, 6 ou 8 dígitos (as bolinhas se ajustam). Ex.: `"0101"` ou `"01012024"` |
| `titulo`, `instrucao`, `dica` | Textos da tela do cadeado |
| `acerto`, `erro` | Mensagens ao acertar ou errar |

### `presente` e `envelope`
| Campo | O que é |
|---|---|
| `presente.texto` | Frase da tela do presente (os emojis ficam fixos) |
| `envelope.toque` | Texto no selo ("Toque para abrir") |
| `envelope.legendaUrso` | Frase embaixo do ursinho |
| `envelope.dica` | Frase embaixo, antes de abrir a carta |

### `carta`
| Campo | O que é |
|---|---|
| `de` | Linha "De … • Para …" |
| `assunto` | Linha em maiúsculas abaixo |
| `selo` | As 3 linhas do selo de correio, ex.: `["♥", "2026", "BR"]` |
| `titulo` | Título grande da carta |
| `texto` | O corpo da carta. Usa **crases** (`` ` ``): pode ter várias linhas. Cada linha vira parágrafo; linha em branco vira espaço |
| `assinatura` | Assinatura manuscrita |
| `dicaAberta` | Frase embaixo da página enquanto a carta está aberta |

> A carta é "digitada" letra por letra. Textos muito longos demoram; o toque no texto pula a digitação.

### `contador`
| Campo | O que é |
|---|---|
| `inicio` | `[ano, mês, dia, hora, minuto]`. **Mês de 1 a 12.** Ex.: `[2024, 1, 1, 12, 0]` |
| `titulo`, `descricao` | Textos do cartão |
| `total` | Frase com o total de dias. `{dias}` é trocado pelo número |

### `segredo`
| Campo | O que é |
|---|---|
| `texto` | Mensagem que aparece ao passar o dedo na tarja preta |

### `bolo`
| Campo | O que é |
|---|---|
| `titulo`, `instrucao` | Textos acima do bolo |
| `placaMeio`, `placaBaixo` | Escritos na camada do meio e de baixo (**curtos**, ~15 letras) |
| `desejoTitulo`, `desejoTexto` | Caixa que aparece depois de apagar a vela |

### `baloes`
| Campo | O que é |
|---|---|
| `titulo`, `instrucao` | Textos da seção |
| `motivos` | Lista de frases, uma por balão (hoje, 6). Com menos frases, sobram menos balões |
| `final` | Frase que fecha o último balão |

### `fotos`
| Campo | O que é |
|---|---|
| `titulo`, `instrucao`, `dica1`, `dica2` | Textos da seção |
| `varal1`, `varal2` | Cada um com 4 fotos |

Cada foto: `{ imagem: "assets/fotos/foto-01.jpg", legenda: "…", verso: "…" }`
- `imagem` vazio → usa a foto/ilustração de teste.
- `legenda` aparece embaixo da foto; `verso` aparece ao virá-la.
- Opcional: `descricao` (texto alternativo para leitores de tela).

### `rodape`
| Campo | O que é |
|---|---|
| `titulo`, `paragrafo1`, `paragrafo2` | Fecho da carta |
| `psRotulo`, `ps` | Bilhete amarelo (rótulo e texto) |
| `botaoComemorar`, `botaoFechar` | Textos dos botões |
| `mensagensComemorar` | Lista de frases; cada toque mostra a próxima |

### `final`
| Campo | O que é |
|---|---|
| `titulo`, `texto`, `botao` | Tela final (depois de apagar a vela) |

### `musicas`
Lista com 2 itens: `{ nome: "…", arquivo: "assets/audio/minha-musica.mp3" }`. `arquivo` vazio usa a música de teste.

## Fotos

1. Coloque os arquivos em `assets/fotos/`.
2. Indique cada um no campo `imagem` do `conteudo.js`.

Recomendações:
- Formato **JPG** (ou PNG/WebP), **800–1000 px** no lado maior, **100–300 KB** cada.
- Fotos **na vertical ou quase quadradas** (o cartão corta as laterais).
- Nomes em minúsculas, sem espaços nem acentos: `foto-01.jpg`.
- Se o caminho estiver errado, a página mostra a ilustração de teste no lugar.

Precisa de **mais de 8 fotos**? Copie um bloco `<button class="polaroid">…</button>` no `index.html`; o `conteudo.js` atende as 4 primeiras de cada varal e as demais mantêm o texto do HTML.

## Músicas

1. Coloque os MP3 em `assets/audio/` (ou troque os arquivos `musica-1.mp3` e `musica-2.mp3` mantendo o nome).
2. Opcional: indique outros caminhos e nomes em `musicas`.

Recomendações: MP3 de **96–128 kbps**, até ~3 MB cada. Use músicas das quais você tenha direito de uso.

## O que ainda exige mexer no código

| Quero… | Onde |
|---|---|
| Mudar cores | `css/style.css`, bloco `:root` (variáveis `--wine`, `--gold`, `--rose`…) |
| Mudar a velocidade da escrita da carta | `js/script.js`, constante `speed` em `startTypewriter` |
| Mais balões ou mais fotos | Copiar blocos no `index.html` |
| Mudar cores dos balões | `index.html`, atributo `style="--c:#…"` de cada `class="balloon"` |

# Arquitetura

Projeto estático, sem dependências de build. O navegador carrega tudo diretamente.

## Ordem de carregamento

No final do `<body>` do `index.html`:

```html
<script src="conteudo.js"></script>          <!-- 1. define window.CONTEUDO -->
<script src="js/aplicar-conteudo.js"></script> <!-- 2. escreve os textos no HTML -->
<script src="js/script.js"></script>          <!-- 3. liga o comportamento -->
```

Na `<head>`: fontes do Google Fonts e a biblioteca `canvas-confetti` (cópia local em `js/vendor/`).

```
conteudo.js ──► window.CONTEUDO ──► aplicar-conteudo.js ──► DOM (textos)
                      │                                         │
                      └──── window.__t("caminho", padrão) ──────┴─► script.js
```

- `window.__t(caminho, padrão)` busca um valor em `window.CONTEUDO` (ex.: `"cadeado.senha"`) e devolve o `padrão` se não existir ou estiver vazio. É assim que o `script.js` lê senha, data, mensagens etc.
- **Tolerância a falhas:** sem `conteudo.js`, valem os textos que já estão no HTML.

## Responsabilidade de cada arquivo

| Arquivo | Papel |
|---|---|
| `index.html` | Estrutura de todas as telas e seções, com ids e classes. Contém as ilustrações SVG (ursinho, selo, girassóis) e as imagens de teste |
| `conteudo.js` | Dados editáveis (apenas dados, sem lógica) |
| `js/aplicar-conteudo.js` | Escreve os dados do `conteudo.js` nos elementos corretos; ajusta nº de bolinhas do cadeado, balões e imagens (com fallback) |
| `js/script.js` | Toda a lógica interativa |
| `css/style.css` | Visual, animações, responsividade, `prefers-reduced-motion` |

## Fluxo da experiência

```
Cadeado ─► Presente ─► Envelope ─► Carta aberta ─► (rolar) ─► Bolo ─► Tela final
                                       │
                          Contador · Mensagem secreta · Balões · Varais · Final da carta
```

1. **Cadeado** (`#lockScreen`): `pressLockKey` → `checkLock`. Tudo atrás fica `inert` até acertar.
2. **Presente** (`#giftScreen`): `openGift` abre a caixa, toca som, dispara confete e **inicia a música** (dentro do toque do usuário, exigência dos navegadores).
3. **Envelope** (`#envelope`): `toggleLetter` abre/fecha a carta.
4. **Carta**: `startTypewriter` escreve o texto; o texto completo já ocupa o espaço (parte "pendente" transparente) para a folha não crescer.
5. **Mensagem secreta**: `buildSecretMessage` cria um `<span>` por letra; `revealAt` revela as letras perto do dedo/mouse.
6. **Bolo**: `requestMicrophone` + `detectBreath` (soprar) ou botão → `extinguishCandle` → `openFinale`.
7. **Balões**: ao estourar o último, `celebrateBalloons` mostra o coração e reinicia os balões.
8. **Varais**: cartões viram ao toque; no computador há setas e arrastar com o mouse.
9. **Final da carta**: botão de comemorar (confete + frase rotativa) e botão de fechar.

## Mapa do `js/script.js`

| Área | Funções principais |
|---|---|
| Utilidades | `$`, `buzz` (vibração), `showNotice` (aviso rápido) |
| Áudio | `getAudioContext`, `tone`, `noiseBurst`, `playSound(tipo)`; `startMusic`; troca de faixa |
| Partículas | `createParticles` (bolinhas e pétalas), `celebrate` (confete) |
| Cadeado | `renderLock`, `pressLockKey`, `checkLock` |
| Presente | `openGift` |
| Carta | `toggleLetter`, `startTypewriter`, `setTypedLength`, `followTyping`, `finishTyping` |
| Secreto | `buildSecretMessage`, `revealAt`, `revealAllChars` |
| Contador | `updateTogether` |
| Bolo | `requestMicrophone`, `detectBreath`, `stopMicrophone`, `extinguishCandle`, `makeSmoke` |
| Final | `openFinale`, `revealFinaleText`, `startFinaleHearts` |
| Balões | `celebrateBalloons` e o tratamento de clique |
| Varais | setas, arrastar e atualização de estado (no computador) |

### Sons (Web Audio API)
Nenhum arquivo de efeito sonoro. `playSound` sintetiza: `gift`, `paper`, `flip`, `sparkle`, `type`, `whoosh`, `chime`, `pop`, `wrong`, `magic`. O `AudioContext` é criado no primeiro toque.

### Soprar a vela
`detectBreath` mede a energia do microfone passando por um filtro passa-baixa (~500 Hz). Se ficar acima do limiar por ~0,3 s, a vela apaga. Enquanto o microfone está ativo, a música abaixa de volume. Requer **HTTPS** e permissão do usuário.

## Organização do CSS

O `style.css` foi construído em camadas ao longo do desenvolvimento: há blocos de **refinamento** no final que sobrescrevem regras anteriores (por isso alguns seletores, como `.polaroid` e `.music-button`, aparecem mais de uma vez). Ao editar, **procure todas as ocorrências** do seletor e altere a última (que vence).
Dívida técnica conhecida: consolidar essas camadas em um único bloco por componente.

Variáveis principais em `:root`: `--bg`, `--wine`, `--wine-dark`, `--gold`, `--rose`, `--paper`, `--ink`.

## Decisões de projeto

- **Giro das fotos em 2D** (`scaleX`) em vez de 3D: o 3D falhou em alguns navegadores embutidos.
- **Eventos de toque + ponteiro** na mensagem secreta: mais confiável em WebViews.
- **Música iniciada no toque do presente**: obrigatório para autoplay em celulares.
- **Textos sem emojis dentro de elementos com `background-clip: text`**: o emoji vira silhueta.
- **Classe `.stamp`** é do selo postal da carta; não reutilize esse nome para outras coisas.

## Testes manuais sugeridos

- [ ] Senha errada e certa; teclado numérico e teclado do computador
- [ ] Música toca ao abrir o presente; troca de faixa (♫)
- [ ] Carta: digitar, tocar para pular, fechar e abrir de novo
- [ ] Mensagem secreta no dedo (celular) e no mouse
- [ ] Soprar (HTTPS) e botão "Apagar a velinha"
- [ ] Balões: estourar 6, ver o coração, balões voltam e estouram de novo
- [ ] Varais: tocar para virar, deslizar; no computador, setas e arrastar
- [ ] Comemorar 4x (a frase muda a cada toque); fechar a carta
- [ ] Celular em modo escuro/claro, retrato e paisagem
- [ ] Com "reduzir movimento" ativado no sistema

# Solução de problemas

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| Alterei o `conteudo.js` e nada mudou | Cache do navegador, ou arquivo na pasta errada | Recarregue sem cache (Ctrl+F5). Confirme que `conteudo.js` está ao lado do `index.html` |
| Os textos voltaram ao original | Erro de digitação no `conteudo.js` (aspa ou vírgula faltando) | Abra o console (F12) e leia o aviso; revise a linha apontada |
| "O microfone só funciona em páginas HTTPS" | Página aberta por `file://` ou HTTP | Publique em HTTPS ([PUBLICACAO](PUBLICACAO.md)) ou use `localhost` |
| Microfone bloqueado | Permissão negada | Libere o microfone nas configurações do site; use o botão "Apagar a velinha" |
| A vela apaga sozinha com música alta | O microfone capta o alto-falante | Abaixe o volume ou use fones. A música já reduz o volume ao ativar o microfone |
| A vela não apaga ao soprar | Limiar alto demais para o aparelho | Sopre mais perto e por ~1 s; ajuste o limiar em `detectBreath` (valor `0.03`) |
| Sem música | Arquivo ausente/caminho errado, ou aparelho em silencioso | Confira `assets/audio/…` e o nome no `conteudo.js`; no iPhone, desligue o modo silencioso |
| A música só começa depois do presente | Regra dos navegadores (autoplay) | É esperado: o som só começa após um toque |
| Fotos não aparecem (aparece a ilustração) | Caminho errado em `imagem` | Confira nome, maiúsculas/minúsculas e extensão (`.jpg` vs `.jpeg`) |
| Fotos aparecem cortadas | Foto muito larga | Use fotos verticais ou quase quadradas |
| Fotos escondidas no computador | Antes só havia deslizar com o dedo | Use as setas ‹ › , arraste com o mouse ou a barra de rolagem |
| Confete não aparece | "Reduzir movimento" ativo no sistema, ou o arquivo `js/vendor/confetti.browser.js` não carregou | Desative a opção no sistema ou confira o console (F12) e o caminho do arquivo |
| Fontes diferentes | Sem internet (Google Fonts) | O visual usa fontes padrão de reserva; conecte-se ou hospede as fontes |
| A mensagem secreta não revela | Gesto não reconhecido | Arraste o dedo sobre a tarja; após ~9 s aparece "Revelar tudo ✨" |
| Vibração não funciona | iPhone/alguns navegadores não suportam | Normal; é opcional |
| Esqueci a senha | — | Está em `conteudo.js` (`cadeado.senha`) |
| Preciso de mais de 8 fotos / 6 balões | Quantidade vem do HTML | Copie um bloco no `index.html` ([PERSONALIZACAO](PERSONALIZACAO.md)) |

## Como ver erros

Abra o console do navegador: **F12 → Console** (no celular, use a depuração remota do Chrome/Safari).
O `aplicar-conteudo.js` registra um aviso (`console.warn`) quando o `conteudo.js` não pôde ser aplicado.

# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). Versionamento semântico.

## [1.0.0] — 2026-10-27

### Adicionado
- Versão genérica e fictícia, preparada para portfólio: sem dados pessoais, com ilustrações de exemplo em `assets/fotos/` e biblioteca de confete embutida (`js/vendor/`).
- Script de verificação (`npm run verificar`) e fluxo de CI no GitHub Actions.
- Cadeado de entrada com teclado numérico (senha configurável).
- Presente 3D com luz, confete e início da música.
- Envelope com selo de cera derretida, carimbo postal e ursinho de pelúcia com girassóis.
- Carta com papel texturizado, escrita letra por letra (toque para pular), assinatura e P.S.
- Contador de tempo juntos (meses a segundos) com data configurável.
- Mensagem secreta revelada pelo dedo, com botão de reserva "Revelar tudo".
- Bolo à luz de vela: apagar por sopro no microfone ou por botão; fumaça; tela final animada com girassóis.
- Seis balões de motivos, coração central e reinício dos balões.
- Dois varais de fotos com giro 2D, balanço, setas e arrastar no computador.
- Botão de comemorar com confete e frases carinhosas rotativas.
- Duas músicas de teste com botão de troca (♫).
- Efeitos sonoros sintetizados (Web Audio) e vibração no celular.
- Arquivo `conteudo.js` para editar textos, senha, datas, fotos e músicas sem mexer no código.
- Documentação (`README`, `docs/`), licença MIT e créditos.

### Corrigido
- Varal: navegação por setas/arrastar estava duplicada e foi consolidada em uma única implementação.
- Cartões das fotos invisíveis (container "em linha" colapsava o tamanho).
- Emoji do texto do presente virava silhueta (efeito de texto dourado).
- Balões que voltavam à cena não sumiam ao serem estourados.
- Palavras coladas na tela final (espaço dentro de elemento `inline-block`).
- Conflito de nome de classe (`stamp`) que encolhia o envelope.

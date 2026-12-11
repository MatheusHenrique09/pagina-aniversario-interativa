# Publicação

Para o **microfone** funcionar a página precisa estar em **HTTPS**. Tudo o mais funciona abrindo o `index.html` do disco.

## Opção 1 — Netlify Drop (mais simples)

1. Acesse **app.netlify.com/drop**.
2. Arraste a **pasta do projeto** (a que contém o `index.html`) para a área indicada.
3. Você recebe um link `https://…netlify.app`. Pode renomear o site nas configurações.
4. Para atualizar: arraste a pasta de novo.

## Opção 2 — GitHub Pages

1. Crie um repositório e envie os arquivos (`index.html` na raiz).
2. **Settings → Pages → Build and deployment → Source: "Deploy from a branch"**, branch `main`, pasta `/ (root)`.
3. Aguarde alguns minutos; o endereço será `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

Os caminhos do projeto são **relativos**, então funcionam em subpasta (`/NOME-DO-REPO/`).

> **Privacidade:** o GitHub Pages de repositório **privado** exige plano pago (confira os planos atuais). Para manter o código privado de graça, publique via Netlify/Cloudflare Pages a partir de uma pasta local ou de repositório privado.

## Outras opções gratuitas

Cloudflare Pages, Vercel e Surge servem sites estáticos e dão HTTPS automaticamente.

## Antes de enviar o link

- [ ] Troque música e fotos de exemplo pelas suas (se for uma versão pessoal, mantenha-a fora do repositório público)
- [ ] Revise todos os textos no `conteudo.js`
- [ ] Teste **no celular dela** (ou parecido), com o link real, do cadeado ao final
- [ ] Teste o sopro no microfone (e o botão, como plano B)
- [ ] Confira o volume do aparelho e o modo silencioso (no iPhone, o botão lateral silencia sons)

## Dicas para entregar

- Encurte o link (ex.: bit.ly) ou gere um **QR Code** para imprimir num cartão.
- Combine um horário: a experiência tem ~5 a 10 minutos e rende mais em um momento tranquilo, com som ligado.
- Lembre que a senha padrão é a data: dê uma dica por mensagem se ela travar.

## Atualizações e cache

Se mudou algo e o navegador mostra a versão antiga, force a atualização (**Ctrl+F5** no computador; no celular, abra em aba anônima ou limpe o cache do site).

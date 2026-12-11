#!/usr/bin/env node
/**
 * Verificações automáticas do projeto (sem dependências).
 *  1. Sintaxe de todos os arquivos JavaScript
 *  2. Arquivos locais referenciados no index.html existem
 *  3. Não há ids repetidos no HTML e todo $("id") do script.js existe
 *  4. conteudo.js carrega e tem a estrutura esperada
 * Uso: node scripts/verificar.mjs   (ou: npm run verificar)
 */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import vm from "node:vm";

const raiz = fileURLToPath(new URL("..", import.meta.url));
const ler = caminho => readFileSync(join(raiz, caminho), "utf8");
let falhas = 0;

const ok = mensagem => console.log(`  ✓ ${mensagem}`);
const erro = mensagem => { falhas++; console.log(`  ✗ ${mensagem}`); };
const secao = titulo => console.log(`\n${titulo}`);

// 1) Sintaxe JS
secao("1. Sintaxe JavaScript");
const scripts = ["conteudo.js", ...readdirSync(join(raiz, "js")).filter(f => f.endsWith(".js")).map(f => `js/${f}`), "scripts/verificar.mjs"];
for (const arquivo of scripts) {
  try {
    execFileSync(process.execPath, ["--check", join(raiz, arquivo)], { stdio: "pipe" });
    ok(arquivo);
  } catch (e) {
    erro(`${arquivo}: ${String(e.stderr || e.message).split("\n")[0]}`);
  }
}

// 2) Referências locais do HTML
secao("2. Arquivos referenciados no index.html");
const html = ler("index.html");
const referencias = new Set();
for (const m of html.matchAll(/(?:src|href|data-alt-src)="((?!https?:|data:|#|mailto:)[^"]+)"/g)) referencias.add(m[1]);
for (const ref of referencias) existsSync(join(raiz, ref)) ? ok(ref) : erro(`não encontrado: ${ref}`);

// 3) ids
secao("3. Ids do HTML e do script");
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
const repetidos = ids.filter((id, i) => ids.indexOf(id) !== i);
repetidos.length ? erro(`ids repetidos: ${[...new Set(repetidos)].join(", ")}`) : ok(`${ids.length} ids, nenhum repetido`);
const usados = new Set([...ler("js/script.js").matchAll(/\$\("([^"]+)"\)/g)].map(m => m[1]));
const faltando = [...usados].filter(id => !ids.includes(id));
faltando.length ? erro(`ids usados no script e ausentes no HTML: ${faltando.join(", ")}`) : ok(`${usados.size} ids do script existem no HTML`);

// 4) conteudo.js
secao("4. Estrutura do conteudo.js");
const contexto = { window: {} };
try {
  vm.runInNewContext(ler("conteudo.js"), contexto);
  const c = contexto.window.CONTEUDO;
  const chaves = ["cadeado", "presente", "envelope", "carta", "contador", "segredo", "bolo", "baloes", "fotos", "rodape", "final", "musicas"];
  const ausentes = chaves.filter(k => !(k in c));
  ausentes.length ? erro(`seções ausentes: ${ausentes.join(", ")}`) : ok(`${chaves.length} seções presentes`);
  /^\d+$/.test(c.cadeado.senha) ? ok("senha numérica") : erro("cadeado.senha deve conter apenas números");
  const baloes = (html.match(/class="balloon"/g) || []).length;
  c.baloes.motivos.length <= baloes ? ok(`${c.baloes.motivos.length} motivos para ${baloes} balões`) : erro("há mais motivos do que balões no HTML");
  const cartoes = (html.match(/class="polaroid"/g) || []).length;
  const fotos = c.fotos.varal1.length + c.fotos.varal2.length;
  fotos <= cartoes ? ok(`${fotos} fotos configuradas para ${cartoes} cartões`) : erro("há mais fotos configuradas do que cartões no HTML");
  const [a, m, d, h, mi] = c.contador.inicio;
  !Number.isNaN(new Date(a, m - 1, d, h, mi).getTime()) ? ok("data do contador válida") : erro("contador.inicio inválido");
} catch (e) {
  erro(`conteudo.js: ${e.message}`);
}

console.log(falhas ? `\n${falhas} problema(s) encontrado(s).` : "\nTudo certo. ✅");
process.exit(falhas ? 1 : 0);

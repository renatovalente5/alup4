// Constrói uma proposta do site da Alup4 em _site/ (ou noutra pasta). Hoje só a C, na raiz (scripts/construir.sh).
//   node src/build.mjs --variante=c --base= --base-img= --site=http://127.0.0.1:8996 --saida=_site
// A proposta que vive na raiz do que se constrói (--base igual a --base-img) leva também os ficheiros partilhados.
import { mkdirSync, writeFileSync, cpSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CFG, url } from './util.mjs';
import { REENCAMINHAR, paginaReencaminhar } from './reencaminhar.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const m = a.match(/^--([^=]+)=?(.*)$/);
  return m ? [m[1], m[2]] : [a, ''];
}));
CFG.variante = args.variante || 'a';
CFG.base = (args.base || '').replace(/\/$/, '');
CFG.baseImg = (args['base-img'] ?? CFG.base).replace(/\/$/, '');
CFG.site = (args.site || CFG.site).replace(/\/$/, '');
CFG.propostas = args.propostas ? JSON.parse(args.propostas) : null;
CFG.previa = args.final !== 'sim';
CFG.versao = args.versao || String(Date.now()).slice(-6);
const saida = join(raiz, args.saida || '_site');

const { variante } = await import(`./${CFG.variante}.mjs`);
const { documento } = await import('./layout.mjs');

// A proposta que vive na raiz do que se constrói leva também os ficheiros partilhados (assets/), o .nojekyll e o robots.txt.
if (CFG.base === CFG.baseImg) {
  if (existsSync(saida)) rmSync(saida, { recursive: true, force: true });
  mkdirSync(saida, { recursive: true });
  cpSync(join(raiz, 'assets'), join(saida, 'assets'), { recursive: true, filter: (f) => !f.endsWith('.DS_Store') });
  writeFileSync(join(saida, '.nojekyll'), '');
  writeFileSync(join(saida, 'robots.txt'), CFG.previa ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n`);
}

let n = 0;
const caminhos = new Set();
for (const pg of variante.paginas()) {
  const html = documento(variante, pg);
  const ficheiro = pg.caminho.endsWith('.html') ? join(saida, pg.caminho) : join(saida, pg.caminho, 'index.html');
  mkdirSync(dirname(ficheiro), { recursive: true });
  writeFileSync(ficheiro, html);
  caminhos.add(pg.caminho);
  n += 1;
}

// As moradas antigas (src/reencaminhar.mjs), só no site que se publica: a C na raiz. Um reencaminhamento nunca tapa uma
// página verdadeira, e um destino que já não exista vai para a consola com «~» (o testar.mjs falha com ele).
let r = 0;
if (CFG.variante === 'c' && CFG.base === CFG.baseImg) {
  for (const [de, para] of Object.entries(REENCAMINHAR)) {
    const ficheiro = join(saida, de, 'index.html');
    if (caminhos.has(de) || existsSync(ficheiro)) { console.log(`~ ${de}: é uma página verdadeira, fica sem reencaminhamento`); continue; }
    if (!caminhos.has(para)) { console.log(`~ ${de} → ${para}: o destino não existe`); continue; }
    mkdirSync(dirname(ficheiro), { recursive: true });
    writeFileSync(ficheiro, paginaReencaminhar(CFG.site, url(para)));
    r += 1;
  }
}
console.log(`proposta ${CFG.variante.toUpperCase()} «${variante.nome}»: ${n} páginas${r ? ` e ${r} reencaminhamentos` : ''} em ${saida.replace(raiz + '/', '')}`);

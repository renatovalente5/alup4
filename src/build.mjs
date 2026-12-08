// Constrói uma proposta do site da Alup4 em _site/ (ou noutra pasta). Hoje só a C, na raiz (scripts/construir.sh).
//   node src/build.mjs --variante=c --base= --base-img= --site=http://127.0.0.1:8996 --saida=_site [--final=sim]
// A proposta que vive na raiz do que se constrói (--base igual a --base-img) leva também os ficheiros partilhados.
// Sem --final=sim é uma pré-visualização: noindex em todas as páginas e o robots.txt fechado. Com ele (só no domínio,
// https://alup4.pt), o site abre-se ao Google: o robots.txt com o mapa do site, o sitemap.xml das páginas que se
// indexam (as legais e a 404 ficam de fora, com noindex), o BingSiteAuth.xml e a chave do IndexNow.
import { mkdirSync, writeFileSync, cpSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CFG, MARCA, url, absoluto } from './util.mjs';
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

// A proposta que vive na raiz do que se constrói leva também os ficheiros partilhados (assets/) e o .nojekyll.
const naRaiz = CFG.base === CFG.baseImg;
// o robots.txt, o mapa do site e as verificações só valem na raiz do domínio
if (!CFG.previa && (!naRaiz || CFG.base)) throw new Error('--final=sim: o site final vive na raiz do domínio (--base= e --base-img= vazios)');
if (naRaiz) {
  if (existsSync(saida)) rmSync(saida, { recursive: true, force: true });
  mkdirSync(saida, { recursive: true });
  cpSync(join(raiz, 'assets'), join(saida, 'assets'), { recursive: true, filter: (f) => !f.endsWith('.DS_Store') });
  writeFileSync(join(saida, '.nojekyll'), '');
}

let n = 0;
const caminhos = new Set();
const indexaveis = [];
for (const pg of variante.paginas()) {
  if (pg.indexar !== false) indexaveis.push(pg.caminho);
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
if (CFG.variante === 'c' && naRaiz) {
  for (const [de, para] of Object.entries(REENCAMINHAR)) {
    const ficheiro = join(saida, de, 'index.html');
    if (caminhos.has(de) || existsSync(ficheiro)) { console.log(`~ ${de}: é uma página verdadeira, fica sem reencaminhamento`); continue; }
    if (!caminhos.has(para)) { console.log(`~ ${de} → ${para}: o destino não existe`); continue; }
    mkdirSync(dirname(ficheiro), { recursive: true });
    writeFileSync(ficheiro, paginaReencaminhar(CFG.site, url(para)));
    r += 1;
  }
}
// O robots.txt e, no site final, o mapa do site e as verificações do Bing e do IndexNow.
if (naRaiz && CFG.previa) writeFileSync(join(saida, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
if (!CFG.previa) {
  // O <lastmod> sai do git: a data do último commit que mexeu no que faz as páginas (é a mesma em todas: os modelos são
  // comuns), nunca o relógio do build. Numa clonagem rasa sairia a do último commit, fosse ele qual fosse: no CI o
  // checkout traz o histórico todo (fetch-depth: 0).
  const git = (...a) => execFileSync('git', a, { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  if (git('rev-parse', '--is-shallow-repository') === 'true') throw new Error('histórico raso: as datas do mapa do site sairiam erradas (fetch-depth: 0 no checkout)');
  const data = git('log', '-1', '--format=%cI', '--', 'content', 'src', 'assets', 'legal-comum');
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d([+-]\d\d:\d\d|Z)$/.test(data)) throw new Error(`a data do git para o mapa do site saiu «${data}»`);
  const { bing, indexnow } = MARCA.verificacoes;
  writeFileSync(join(saida, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${absoluto('/sitemap.xml')}\n`);
  writeFileSync(join(saida, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexaveis.map((c) => `  <url><loc>${absoluto(c)}</loc><lastmod>${data}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  // o Bing Webmaster Tools (o código é o da conta do Renato, o mesmo em todos os sites) e a chave do IndexNow (pública
  // por desenho: é ela que prova que o aviso das páginas novas vem do dono do domínio; scripts/indexnow.mjs)
  writeFileSync(join(saida, 'BingSiteAuth.xml'), `<?xml version="1.0"?>\n<users>\n\t<user>${bing}</user>\n</users>\n`);
  writeFileSync(join(saida, `${indexnow}.txt`), indexnow);
}
console.log(`proposta ${CFG.variante.toUpperCase()} «${variante.nome}»: ${n} páginas${r ? ` e ${r} reencaminhamentos` : ''} em ${saida.replace(raiz + '/', '')} (${CFG.previa ? 'pré-visualização, noindex' : `final, aberto ao Google: ${indexaveis.length} páginas no mapa do site`})`);

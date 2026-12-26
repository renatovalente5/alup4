// Confere o site construído (_site/: a proposta C, sozinha na raiz): ligações, âncoras e ficheiros que existem, título,
// descrição e partilha em cada página, o email certo em todas as ligações mailto, o telefone sempre com a nota da
// chamada, o rodapé sem os dados da empresa, o Livro de Reclamações em todas as páginas, nada de «undefined» e nenhuma
// das frases que a lei proíbe (legal-comum). E o que o Google vê: títulos e descrições únicos e curtos, os dados
// estruturados legíveis; na pré-visualização noindex em tudo e o robots.txt fechado; no site final (FINAL=sim) o
// canonical nas páginas que se indexam, noindex só nas legais e na 404, o robots.txt com o mapa do site, o mapa com
// as páginas certas e as verificações do Bing e do IndexNow.
// Corre depois de construir:  [FINAL=sim] node scripts/testar.mjs [_site] [/base] [https://origem]
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { procurarFrasesProibidas } from '../legal-comum/index.mjs';
import { conferirAssinatura } from '../src/assinatura-r-digital.mjs';
import { REENCAMINHAR } from '../src/reencaminhar.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(raiz, process.argv[2] || '_site');
const base = (process.argv[3] || '').replace(/\/$/, '');
const origem = (process.argv[4] || '').replace(/\/$/, '');
const final = process.env.FINAL === 'sim';
const marca = JSON.parse(readFileSync(join(raiz, 'content/marca.json'), 'utf8'));
const erros = [];
const falha = (f, m) => erros.push(`${f.replace(site, '') || '/'}: ${m}`);
if (final && (!/^https:\/\/[a-z0-9.-]+$/.test(origem) || base)) falha(site, `o site final precisa da origem (https://…) e de viver na raiz: «${origem}» «${base}»`);
// as páginas que ficam fora do Google (noindex e fora do mapa do site); as outras indexam-se no site final
const FORA_DO_GOOGLE = new Set(['/termos/', '/privacidade/', '/404.html']);
const moradaDe = (f) => '/' + f.slice(site.length + 1).replace(/index\.html$/, '');
const desfazer = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const titulos = new Map();
const descricoes = new Map();
const canonicos = new Set();

// as páginas e os reencaminhamentos das moradas antigas (reconhecidos pela marca que levam, nunca pelo que lhes falta)
const STUB = '<meta name="generator" content="redirect-stub">';
const paginas = [];
const stubs = [];
(function andar(d) {
  for (const n of readdirSync(d)) {
    const f = join(d, n);
    if (statSync(f).isDirectory()) { if (n !== 'assets') andar(f); } else if (n.endsWith('.html')) (readFileSync(f, 'utf8').includes(STUB) ? stubs : paginas).push(f);
  }
})(site);
// a proposta que está na raiz (a C desde 8 dez 2026), lida da classe do <html> da página inicial
const variante = (readFileSync(join(site, 'index.html'), 'utf8').match(/<html lang="pt-PT" class="v-([a-c])"/) || [])[1];
if (variante !== 'c') falha(site, `a raiz devia ser a proposta C, é «${variante}»`);
if (paginas.length !== 8) falha(site, `esperava 8 páginas, há ${paginas.length}`);
for (const f of paginas) if (f.startsWith(join(site, 'propostas') + '/')) falha(f, 'em propostas/ só há reencaminhamentos (a C vive na raiz)');
const numero = marca.telefone.replace(/\s/g, '');

const semBase = (c) => (base && c.startsWith(base) ? c.slice(base.length) || '/' : c);
const ficheiroDe = (href) => {
  const c = semBase(decodeURIComponent(href.split('#')[0].split('?')[0]));
  if (!c.startsWith('/')) return null;
  const f = join(site, c);
  if (existsSync(f) && statSync(f).isFile()) return f;
  if (existsSync(join(f, 'index.html'))) return join(f, 'index.html');
  return undefined;
};
const ids = new Map();
const idsDe = (f) => { if (!ids.has(f)) ids.set(f, new Set([...readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))); return ids.get(f); };

let porConfirmar = 0;
for (const f of paginas) {
  const h = readFileSync(f, 'utf8');
  if (!h.startsWith('<!doctype html>') || !h.includes('<html lang="pt-PT"')) falha(f, 'sem doctype ou lang pt-PT');
  const titulo = desfazer((h.match(/<title>([^<]*)<\/title>/) || [, ''])[1]);
  const descricao = desfazer((h.match(/<meta name="description" content="([^"]*)">/) || [, ''])[1]);
  if (titulo.length < 5) falha(f, 'sem <title>');
  else if ([...titulo].length > 60) falha(f, `título com ${[...titulo].length} letras (o Google corta perto das 60): ${titulo}`);
  if (descricao.length < 20) falha(f, 'sem descrição');
  else if ([...descricao].length > 160) falha(f, `descrição com ${[...descricao].length} letras (o Google corta perto das 160)`);
  if (titulos.has(titulo)) falha(f, `o mesmo título de ${titulos.get(titulo)}`); else titulos.set(titulo, moradaDe(f));
  if (descricoes.has(descricao)) falha(f, `a mesma descrição de ${descricoes.get(descricao)}`); else descricoes.set(descricao, moradaDe(f));
  // indexar ou não
  const robots = (h.match(/<meta name="robots" content="([^"]+)">/) || [])[1];
  const canonico = (h.match(/<link rel="canonical" href="([^"]+)">/) || [])[1];
  const ogUrl = (h.match(/<meta property="og:url" content="([^"]+)">/) || [])[1];
  if (!final) {
    if (!robots || !robots.startsWith('noindex')) falha(f, 'a pré-visualização tem de ser noindex');
    if (canonico) falha(f, 'a pré-visualização não leva canonical');
  } else if (FORA_DO_GOOGLE.has(moradaDe(f))) {
    if (robots !== 'noindex') falha(f, `fora do Google: «noindex» (sem nofollow, para o Google seguir as ligações), está «${robots}»`);
    if (canonico) falha(f, 'uma página com noindex não leva canonical');
  } else {
    if (robots) falha(f, `no site final esta página indexa-se, tem «${robots}»`);
    if (canonico !== `${origem}${moradaDe(f)}`) falha(f, `o canonical devia ser ${origem}${moradaDe(f)}, é ${canonico}`);
    if (ogUrl !== canonico) falha(f, `o og:url (${ogUrl}) e o canonical (${canonico}) não dizem o mesmo`);
    canonicos.add(canonico);
  }
  // os dados estruturados: JSON que se lê, com @context
  for (const [, j] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { if (JSON.parse(j)['@context'] !== 'https://schema.org') falha(f, 'dados estruturados sem @context'); } catch (e) { falha(f, `dados estruturados ilegíveis: ${e.message}`); }
  }
  const semScripts = h.replace(/<script[\s\S]*?<\/script>/g, '');
  if (/undefined|NaN|\[object /.test(semScripts)) falha(f, 'texto estragado (undefined/NaN/[object])');
  // ligações, imagens, vídeos e âncoras
  for (const [, href] of h.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|data:)/.test(href)) continue;
    if (href.startsWith('#')) { if (href.length > 1 && !idsDe(f).has(href.slice(1))) falha(f, `âncora sem destino: ${href}`); continue; }
    const alvo = ficheiroDe(href);
    if (alvo === undefined) { falha(f, `ligação partida: ${href}`); continue; }
    const ancora = href.split('#')[1];
    if (alvo && alvo.endsWith('.html') && ancora && !/^(obra|servico)=/.test(ancora) && !idsDe(alvo).has(ancora)) falha(f, `âncora sem destino: ${href}`);
    const m = /#(obra|servico)=([\w-]+)$/.exec(href);
    if (m && alvo) {
      const destino = readFileSync(alvo, 'utf8');
      if (m[1] === 'obra' && !destino.includes(`data-abrir-obra="${m[2]}"`)) falha(f, `obra inexistente: ${href}`);
      if (m[1] === 'servico' && !destino.includes(`value="${m[2]}"`)) falha(f, `serviço inexistente no formulário: ${href}`);
    }
  }
  for (const [, lista] of h.matchAll(/srcset="([^"]+)"/g)) {
    for (const parte of lista.split(',')) { const u = parte.trim().split(/\s+/)[0]; if (ficheiroDe(u) === undefined) falha(f, `imagem em falta: ${u}`); }
  }
  for (const [img] of h.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt="/.test(img)) falha(f, `imagem sem alt: ${img.slice(0, 80)}`);
    if (!/\swidth="\d+"/.test(img) || !/\sheight="\d+"/.test(img)) falha(f, `imagem sem medidas: ${img.slice(0, 80)}`);
  }
  // só ficheiros nossos: nada de folhas, letras ou scripts de fora
  for (const [tag, u] of h.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="(https?:[^"]+)"[^>]*>/g)) {
    if (!u.includes('/assets/') && !/rel="canonical"/.test(tag)) falha(f, `recurso de fora: ${u}`);
  }
  for (const [, href] of h.matchAll(/href="(mailto:[^"]+)"/g)) {
    if (!href.startsWith(`mailto:${marca.email}`)) falha(f, `email errado: ${href.slice(0, 50)}`);
  }
  for (const [a] of h.matchAll(/<a\b[^>]*href="https?:[^"]*"[^>]*>/g)) {
    if (!/target="_blank"/.test(a) && !/rel="canonical"/.test(a)) falha(f, `ligação para fora sem separador novo: ${a.slice(0, 90)}`);
  }
  const og = h.match(/property="og:image" content="([^"]+)"/);
  if (!og) falha(f, 'sem og:image');
  else if (ficheiroDe(og[1].replace(/^https?:\/\/[^/]+/, '')) === undefined) falha(f, `og:image em falta: ${og[1]}`);
  // texto à vista
  const texto = semScripts.replace(/<style[\s\S]*?<\/style>|<template[\s\S]*?<\/template>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
  for (const p of procurarFrasesProibidas(texto)) falha(f, `frase proibida: «${p.frase}»`);
  porConfirmar += (h.match(/class="por-confirmar"/g) || []).length;
  // o rodapé: o último elemento da página (antes da barrinha das propostas), sem NIF nem morada
  const rodape = (h.match(/<footer[\s\S]*?<\/footer>/) || [''])[0];
  if (!rodape) falha(f, 'sem rodapé');
  if (/504249495|Quinta dos Caniços|Lote C|Fração C/.test(rodape)) falha(f, 'o rodapé leva os dados da empresa (vão nos Contactos, Termos e Privacidade)');
  if (!/Livro de Reclamações/.test(rodape)) falha(f, 'sem o Livro de Reclamações no rodapé');
  for (const e of conferirAssinatura(h)) falha(f, e);
  const depois = h.slice(h.indexOf('</footer>') + 9).replace(/<aside class="propostas"[\s\S]*?<\/aside>/, '').replace(/\s+/g, '');
  if (depois !== '</body></html>') falha(f, `há coisas depois do rodapé: ${depois.slice(0, 60)}`);
  if (/<aside class="propostas"/.test(h)) falha(f, 'com uma só proposta não há barrinha das propostas');
  // o telefone à vista leva sempre a nota da chamada (DL 59/2021)
  for (const m of texto.matchAll(new RegExp(numero.replace(/(\d{3})(\d{3})(\d{3})/, '$1\\s?$2\\s?$3'), 'g'))) {
    if (!/\(Chamada para (a )?rede móvel nacional\)/.test(texto.slice(m.index, m.index + 70))) falha(f, 'telefone à vista sem a nota «(Chamada para a rede móvel nacional)»');
  }
  for (const [, href] of h.matchAll(/href="(tel:[^"]+)"/g)) if (href !== `tel:+351${numero}`) falha(f, `telefone errado: ${href}`);
  const main = (h.match(/<main[\s\S]*?<\/main>/) || [''])[0];
  if (/class="lr-/.test(main) && !/termos/.test(f)) falha(f, 'o Livro de Reclamações só vai no rodapé');
  // as miniaturas dos serviços: botões com nome (o alt da miniatura), a 1.ª é a fotografia grande e é a que está à vista
  for (const [cartao] of h.matchAll(/<article\b[^>]*data-fotos[\s\S]*?<\/article>/g)) {
    const grande = (cartao.match(/data-fotos-grande[^>]*>(<img\b[^>]*>)/) || [])[1];
    const minis = [...cartao.matchAll(/<button\b([^>]*)data-fotos-mini([^>]*)>(<img\b[^>]*>)<\/button>/g)];
    if (!grande || minis.length < 2 || minis.length > 4) { falha(f, `miniaturas mal feitas num serviço: ${cartao.slice(0, 80)}`); continue; }
    const attr = (tag, a) => (tag.match(new RegExp(`\\s${a}="([^"]*)"`)) || [])[1];
    if (minis.some(([, , , img]) => !(attr(img, 'alt') || '').trim())) falha(f, 'miniatura sem texto alternativo (é o nome do botão)');
    const atuais = minis.filter(([, a, b]) => /aria-current="true"/.test(a + b));
    if (atuais.length !== 1 || atuais[0] !== minis[0] || !/data-principal/.test(minis[0][1] + minis[0][2])) falha(f, 'a 1.ª miniatura devia ser a principal e a única à vista');
    if (attr(minis[0][3], 'srcset') !== attr(grande, 'srcset') || attr(minis[0][3], 'alt') !== attr(grande, 'alt')) falha(f, 'a 1.ª miniatura não é a fotografia grande');
  }
  // o visor: um por página que tenha fotografias para abrir; cada uma com o botão redondo (o do teclado) e, no grupo à
  // volta (ou no <template> dele), as fotografias que se deslizam, com texto alternativo e srcset
  const abrir = [...h.matchAll(/<figure\b[^>]*data-visor-abrir[^>]*>([\s\S]*?)<\/figure>/g)];
  const visores = (h.match(/<dialog class="visor" data-visor\b/g) || []).length;
  if (abrir.length && visores !== 1) falha(f, `${visores} visores numa página com fotografias para abrir (devia ser 1)`);
  if (!abrir.length && visores) falha(f, 'visor numa página sem fotografias para abrir');
  for (const [fig, dentro] of abrir) if (!/<button class="ampliar" type="button" aria-label="[^"]+">/.test(dentro)) falha(f, `fotografia do visor sem o botão redondo: ${fig.slice(0, 90)}`);
  for (const [img] of h.matchAll(/<img\b[^>]*data-visor-foto[^>]*>/g)) {
    if (!/\salt="[^"]+"/.test(img) || !/\ssrcset="[^"]+"/.test(img)) falha(f, `fotografia do visor sem texto alternativo ou srcset: ${img.slice(0, 90)}`);
  }
  for (const [grupo] of h.matchAll(/<div class="painel"[^>]*data-visor-grupo[\s\S]*?<\/template>/g)) {
    if (!/<template data-visor-fotos><img\b[^>]*data-visor-foto/.test(grupo)) falha(f, 'painel do início sem as fotografias do visor');
  }
}
if (!existsSync(join(site, 'assets/css/c.css'))) falha(site, 'falta assets/css/c.css');

// os reencaminhamentos: exatamente as moradas da lista (nos dois sentidos), cada um para a página certa, que existe, com
// a mesma morada no <a> (que o script lê) e no refresh, letra a letra
const feitos = new Map(stubs.map((f) => [moradaDe(f), f]));
for (const de of Object.keys(REENCAMINHAR)) if (!feitos.has(de)) falha(site, `falta o reencaminhamento de ${de}`);
for (const [de, f] of feitos) {
  if (!(de in REENCAMINHAR)) { falha(f, 'reencaminhamento fora da lista do src/reencaminhar.mjs'); continue; }
  const h = readFileSync(f, 'utf8');
  const ir = (h.match(/<a id="ir" href="([^"]+)"/) || [])[1];
  const refresh = (h.match(/<meta http-equiv="refresh" content="0; url=([^"]+)">/) || [])[1];
  if (ir !== `${base}${REENCAMINHAR[de]}`) falha(f, `devia ir para ${base}${REENCAMINHAR[de]}, vai para ${ir}`);
  if (refresh !== ir) falha(f, `o refresh (${refresh}) e a ligação (${ir}) não dizem o mesmo`);
  const alvo = ir && ficheiroDe(ir);
  if (!alvo || stubs.includes(alvo)) falha(f, `o destino ${ir} não é uma página do site`);
  if (!h.includes('location.replace(') || !h.includes('name="robots" content="noindex')) falha(f, 'sem o location.replace ou o noindex');
}
// o que fica na raiz para os motores de busca
const ler = (n) => (existsSync(join(site, n)) ? readFileSync(join(site, n), 'utf8') : null);
const marcaV = marca.verificacoes || {};
if (!final) {
  if (!/^User-agent: \*\nDisallow: \/\n$/.test(ler('robots.txt') || '')) falha(site, 'na pré-visualização o robots.txt fecha tudo');
  for (const n of ['sitemap.xml', 'BingSiteAuth.xml', `${marcaV.indexnow}.txt`]) if (ler(n) !== null) falha(site, `${n} só no site final`);
} else {
  if (ler('robots.txt') !== `User-agent: *\nAllow: /\n\nSitemap: ${origem}/sitemap.xml\n`) falha(site, 'o robots.txt do site final deixa ler tudo e diz onde está o mapa do site');
  const mapa = ler('sitemap.xml') || '';
  const noMapa = [...mapa.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod><\/url>/g)];
  const locs = new Set(noMapa.map((m) => m[1]));
  if (!mapa.startsWith('<?xml') || noMapa.length !== (mapa.match(/<url>/g) || []).length) falha(site, 'o sitemap.xml está mal formado');
  for (const c of canonicos) if (!locs.has(c)) falha(site, `falta ${c} no mapa do site`);
  for (const l of locs) if (!canonicos.has(l)) falha(site, `${l} está no mapa do site sem ser uma página que se indexa`);
  if (locs.size !== 5) falha(site, `esperava 5 páginas no mapa do site, há ${locs.size}`);
  for (const [, , d] of noMapa) if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d([+-]\d\d:\d\d|Z)$/.test(d)) falha(site, `data do mapa do site estranha: ${d}`);
  if (!/^[0-9A-F]{32}$/.test(marcaV.bing || '') || !(ler('BingSiteAuth.xml') || '').includes(`<user>${marcaV.bing}</user>`)) falha(site, 'falta o BingSiteAuth.xml com o código da conta');
  if (!/^[a-f0-9]{32}$/.test(marcaV.indexnow || '') || ler(`${marcaV.indexnow}.txt`) !== marcaV.indexnow) falha(site, 'falta a chave do IndexNow');
  if (porConfirmar) falha(site, `${porConfirmar} «por confirmar» ainda no site`);
}

if (erros.length) { console.error(`${erros.length} problema(s):\n` + erros.join('\n')); process.exit(1); }
console.log(`ok (${final ? `site final, ${canonicos.size} páginas no Google` : 'pré-visualização, noindex'}): ${paginas.length} páginas e ${stubs.length} reencaminhamentos — ligações, âncoras, imagens, partilhas, títulos e descrições, dados estruturados, robots e mapa do site, contactos, rodapé e textos legais conferidos${final ? '' : ` (${porConfirmar} «por confirmar» à vista)`}`);

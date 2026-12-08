// Confere o site construído (_site/: a proposta C, sozinha na raiz): ligações, âncoras e ficheiros que existem, título,
// descrição e partilha em cada página, noindex na pré-visualização, o email certo em todas as ligações mailto, o
// telefone sempre com a nota da chamada, o rodapé sem os dados da empresa, o Livro de Reclamações em todas as páginas,
// nada de «undefined» e nenhuma das frases que a lei proíbe (legal-comum). Corre depois de construir:  node scripts/testar.mjs [_site] [/base]
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { procurarFrasesProibidas } from '../legal-comum/index.mjs';
import { REENCAMINHAR } from '../src/reencaminhar.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(raiz, process.argv[2] || '_site');
const base = (process.argv[3] || '').replace(/\/$/, '');
const marca = JSON.parse(readFileSync(join(raiz, 'content/marca.json'), 'utf8'));
const erros = [];
const falha = (f, m) => erros.push(`${f.replace(site, '') || '/'}: ${m}`);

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
  if (!/<title>[^<]{5,}<\/title>/.test(h)) falha(f, 'sem <title>');
  if (!/<meta name="description" content="[^"]{20,}">/.test(h)) falha(f, 'sem descrição');
  if (!h.includes('name="robots" content="noindex')) falha(f, 'a pré-visualização tem de ser noindex');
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
  for (const [, u] of h.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="(https?:[^"]+)"/g)) {
    if (!u.includes('/assets/') && !/rel="canonical"/.test(u)) falha(f, `recurso de fora: ${u}`);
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
}
if (!existsSync(join(site, 'assets/css/c.css'))) falha(site, 'falta assets/css/c.css');

// os reencaminhamentos: exatamente as moradas da lista (nos dois sentidos), cada um para a página certa, que existe, com
// a mesma morada no <a> (que o script lê) e no refresh, letra a letra
const moradaDe = (f) => '/' + f.slice(site.length + 1).replace(/index\.html$/, '');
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
if (process.env.FINAL && porConfirmar) falha(site, `${porConfirmar} «por confirmar» ainda no site`);

if (erros.length) { console.error(`${erros.length} problema(s):\n` + erros.join('\n')); process.exit(1); }
console.log(`ok: ${paginas.length} páginas e ${stubs.length} reencaminhamentos — ligações, âncoras, imagens, partilhas, noindex, contactos, rodapé e textos legais conferidos (${porConfirmar} «por confirmar» à vista na pré-visualização)`);

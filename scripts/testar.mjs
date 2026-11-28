// Confere o site construído (_site/, as propostas): ligações, âncoras e ficheiros que existem, título, descrição e
// partilha em cada página, noindex na pré-visualização, o email certo em todas as ligações mailto, o rodapé sem os
// dados da empresa, o Livro de Reclamações em todas as páginas, nada de «undefined» e nenhuma das frases que a lei
// proíbe (legal-comum). Corre depois de construir:  node scripts/testar.mjs [_site] [/base]
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { procurarFrasesProibidas } from '../legal-comum/index.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(raiz, process.argv[2] || '_site');
const base = (process.argv[3] || '').replace(/\/$/, '');
const marca = JSON.parse(readFileSync(join(raiz, 'content/marca.json'), 'utf8'));
const erros = [];
const falha = (f, m) => erros.push(`${f.replace(site, '') || '/'}: ${m}`);

const paginas = [];
(function andar(d) {
  for (const n of readdirSync(d)) {
    const f = join(d, n);
    if (statSync(f).isDirectory()) { if (n !== 'assets') andar(f); } else if (n.endsWith('.html')) paginas.push(f);
  }
})(site);
const variantes = ['a', ...['b', 'c'].filter((v) => existsSync(join(site, 'propostas', v, 'index.html')))];
if (paginas.length !== 8 * variantes.length) falha(site, `esperava ${8 * variantes.length} páginas (${variantes.length} propostas × 8), há ${paginas.length}`);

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
  // à marca só foram a B e a C: nelas, nada leva à A (as ligações ficam dentro da proposta; os ficheiros partilhados
  // estão em /assets/) e a barrinha não mostra a A
  const prop = /propostas\/([bc])\//.exec(f);
  if (prop) {
    const minha = `${base}/propostas/${prop[1]}/`;
    for (const [, href] of h.matchAll(/href="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:|#)/.test(href) || href.includes('/assets/')) continue;
      if (!href.startsWith(minha) && !/^\/propostas\/[bc]\//.test(href.slice(base.length))) falha(f, `leva à A: ${href}`);
    }
  }
  const barra = (h.match(/<aside class="propostas"[\s\S]*?<\/aside>/) || [''])[0];
  if (/<strong>A<\/strong>/.test(barra)) falha(f, 'a barrinha mostra a A (à marca só foram a B e a C)');
  if (!prop && barra) falha(f, 'a A não leva barrinha');
  const main = (h.match(/<main[\s\S]*?<\/main>/) || [''])[0];
  if (/class="lr-/.test(main) && !/termos/.test(f)) falha(f, 'o Livro de Reclamações só vai no rodapé');
}
for (const v of variantes) if (!existsSync(join(site, 'assets/css', v + '.css'))) falha(site, `falta assets/css/${v}.css`);
if (process.env.FINAL && porConfirmar) falha(site, `${porConfirmar} «por confirmar» ainda no site`);

if (erros.length) { console.error(`${erros.length} problema(s):\n` + erros.join('\n')); process.exit(1); }
console.log(`ok: ${paginas.length} páginas — ligações, âncoras, imagens, partilhas, noindex, contactos, rodapé e textos legais conferidos (${porConfirmar} «por confirmar» à vista na pré-visualização)`);

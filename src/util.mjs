// Peças pequenas que os três sites usam: caminhos, escapar texto, imagens, vídeos, ícones e as ligações de contacto.
import { readFileSync } from 'node:fs';

const raiz = new URL('..', import.meta.url);
const ler = (f) => JSON.parse(readFileSync(new URL(f, raiz), 'utf8'));

export const MARCA = ler('content/marca.json');
export const SERVICOS = ler('content/servicos.json');
export const OBRAS = ler('content/obras.json');
export const IMAGENS = ler('content/imagens.json');

// A configuração da construção (src/build.mjs preenche-a a partir da linha de comandos).
export const CFG = { variante: 'a', base: '', baseImg: '', site: 'http://127.0.0.1:8996', propostas: null, previa: true, versao: '1' };

export const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Ligação dentro desta proposta: url('/trabalhos/') → '/alup4/propostas/b/trabalhos/'. */
export const url = (caminho = '/') => `${CFG.base}${caminho}`;
/** Ficheiro partilhado pelas três propostas (fica na A): asset('/assets/css/a.css'). */
export const asset = (caminho) => `${CFG.baseImg}${caminho}`;
export const absoluto = (caminho) => `${CFG.site}${CFG.base}${caminho}`;
export const absolutoAsset = (caminho) => `${CFG.site}${CFG.baseImg}${caminho}`;

/** O que a marca ainda não disse: aparece assim na pré-visualização (e um teste impede que vá para o ar). */
export const porConfirmar = (o) => `<span class="por-confirmar">[por confirmar: ${esc(o)}]</span>`;

// ——— contactos (a Alup4 não tem telefone nem WhatsApp públicos: o pedido segue por email ou por mensagem) ———
export const ASSUNTO = 'Pedido de orçamento';
export const emailUrl = (assunto = ASSUNTO, corpo = '') => `mailto:${MARCA.email}?subject=${encodeURIComponent(assunto)}${corpo ? `&body=${encodeURIComponent(corpo)}` : ''}`;
export const instagramUrl = () => `https://www.instagram.com/${MARCA.instagram}/`;
export const mensagemInstagramUrl = () => `https://ig.me/m/${MARCA.instagram}`;
export const facebookUrl = () => `https://www.facebook.com/${MARCA.facebook}`;
export const tiktokUrl = () => `https://www.tiktok.com/@${MARCA.tiktok}`;
export const mapaUrl = () => MARCA.oficina.mapa;
/** Ligações para fora: sempre num separador novo. */
export const FORA = ' rel="noopener" target="_blank"';

// ——— datas ———
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MESES_LONGOS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const quando = (iso) => { const [a, m] = iso.split('-').map(Number); return `${MESES[m - 1]} ${a}`; };
export const quandoLongo = (iso) => { const [a, m] = iso.split('-').map(Number); return `${MESES_LONGOS[m - 1]} de ${a}`; };

// ——— imagens ———
/** <img> responsivo de uma fotografia de media/ (webp nas larguras de content/imagens.json). */
export function foto(nome, { alt = '', sizes = '100vw', classe = '', prioridade = false, atributos = '' } = {}) {
  const m = IMAGENS[nome];
  if (!m) throw new Error(`Imagem desconhecida: ${nome} (correr scripts/imagens.py)`);
  const srcset = m.larguras.map((w) => `${asset(`/assets/img/${nome}-${w}.webp`)} ${w}w`).join(', ');
  const media = m.larguras.find((w) => w >= 720) || m.larguras.at(-1);
  return `<img${classe ? ` class="${classe}"` : ''} src="${asset(`/assets/img/${nome}-${media}.webp`)}" srcset="${srcset}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt)}"${prioridade ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${atributos ? ' ' + atributos : ''}>`;
}
export const jpgDe = (nome) => absolutoAsset(`/assets/img/${nome}-${IMAGENS[nome].larguras.at(-1)}.jpg`);
export const webpDe = (nome, w) => asset(`/assets/img/${nome}-${w || IMAGENS[nome].larguras.at(-1)}.webp`);

/** Um vídeo curto em ciclo, sem som (o site.js só o põe a correr quando está à vista e sem «menos movimento»). */
export function video(nome, { classe = '', rotulo = '', prioridade = false } = {}) {
  const poster = webpDe(`video-${nome}`, 720);
  return `<video${classe ? ` class="${classe}"` : ''} data-video muted loop playsinline preload="${prioridade ? 'metadata' : 'none'}" poster="${poster}" width="720" height="1280"${rotulo ? ` aria-label="${esc(rotulo)}"` : ' aria-hidden="true"'}><source src="${asset(`/assets/video/${nome}.mp4`)}" type="video/mp4"></video>`;
}

// ——— serviços e obras ———
export const servico = (id) => SERVICOS.find((s) => s.id === id);
export const obra = (id) => OBRAS.find((o) => o.id === id);
export const nomesServicos = (o) => o.servicos.map((id) => servico(id).curto);
/** «Tomar · set 2025»; sem sítio nem data (as obras das fotografias do WhatsApp), o serviço: «Portões». */
export const ondeQuando = (o) => [o.local, o.data && quando(o.data)].filter(Boolean).join('\u00a0· ') || nomesServicos(o)[0];
export const telUrl = () => `tel:+351${MARCA.telefone.replace(/\s+/g, '')}`;
export const altObra = (o, nomeFoto, i = 0) => {
  const antes = o.antes === nomeFoto;
  return `${o.titulo}${o.local ? `, ${o.local}` : ''}${antes ? ' (antes)' : i ? ` (fotografia ${i + 1})` : ''}`;
};

// ——— ícones (traço 1,6; caixa 24) ———
const T = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
const ICONES = {
  email: `<rect x="3.5" y="5.5" width="17" height="13" rx="2.5" ${T}/><path d="M4.5 7.5l7.5 5.5 7.5-5.5" ${T}/>`,
  telefone: `<path d="M6.6 3.8l2.3-.4 1.4 4-1.8 1.3a11 11 0 0 0 6.8 6.8l1.3-1.8 4 1.4-.4 2.3c-.2 1.1-1.2 1.9-2.3 1.8C10.3 18.7 5.3 13.7 4.8 6.1c-.1-1.1.7-2.1 1.8-2.3z" ${T}/>`,
  instagram: `<rect x="3.5" y="3.5" width="17" height="17" rx="5" ${T}/><circle cx="12" cy="12" r="4" ${T}/><circle cx="17.2" cy="6.8" r="1" fill="currentColor"/>`,
  facebook: `<path d="M13.5 20.5v-7h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5v7" ${T}/>`,
  tiktok: `<path d="M14 3.5v11.2a3.8 3.8 0 1 1-3.8-3.8M14 3.5c.4 2.6 2.2 4.4 5 4.6" ${T}/>`,
  mensagem: `<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z" ${T}/>`,
  seta: `<path d="M5 12h14M13 6l6 6-6 6" ${T}/>`,
  setaEsq: `<path d="M19 12H5M11 6l-6 6 6 6" ${T}/>`,
  setaCanto: `<path d="M7 17L17 7M9 7h8v8" ${T}/>`,
  menu: `<path d="M4 8h16M4 16h16" ${T}/>`,
  fechar: `<path d="M6 6l12 12M18 6L6 18" ${T}/>`,
  pin: `<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" ${T}/><circle cx="12" cy="10" r="2.3" ${T}/>`,
  check: `<path d="M5 12.5l4.2 4.2L19 7" ${T}/>`,
  orcamento: `<path d="M7 3.5h7.5L19 8v12.5H7z" ${T}/><path d="M14.5 3.5V8H19M10 12h6M10 15.5h6" ${T}/>`,
  oficina: `<path d="M3.5 20.5V10l5 3V10l5 3V7.5l7 3.5v9.5z" ${T}/><path d="M3.5 20.5h17M8 17h2M13 17h2" ${T}/>`,
  janela: `<rect x="4.5" y="3.5" width="15" height="17" rx="1.5" ${T}/><path d="M12 3.5v17M4.5 12h15" ${T}/>`,
  regua: `<path d="M3.5 15.5l12-12 5 5-12 12z" ${T}/><path d="M7.5 11.5l2 2M10.5 8.5l1.5 1.5M13.5 5.5l2 2" ${T}/>`,
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  mais: `<path d="M12 5v14M5 12h14" ${T}/>`,
  ampliar: `<path d="M14.5 4.5h5v5M9.5 19.5h-5v-5M19.5 4.5l-6 6M4.5 19.5l6-6" ${T}/>`,
  rede: `<rect x="4.5" y="4.5" width="15" height="15" rx="1.5" ${T}/><path d="M4.5 9.5h15M4.5 14.5h15M9.5 4.5v15M14.5 4.5v15" fill="none" stroke="currentColor" stroke-width="1"/>`,
};
export const icone = (nome, classe = 'icone') => `<svg class="${classe}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">${ICONES[nome]}</svg>`;

/** O logótipo deles («ALU·P4» com o boneco) em vetor: decalcado cor a cor do cartão final do reel do escadote, sem
 *  redesenhar (_cliente/ferramentas/logo-vetor.py; coincidência ≥ 95 % com o original nas letras). */
export function logotipo({ classe = 'logo', largura = 170, alt = 'Alup4' } = {}) {
  return `<img class="${classe}" src="${asset('/assets/marca/logo.svg')}" width="638" height="171" alt="${esc(alt)}">`;
}

export const ANO = 2026;

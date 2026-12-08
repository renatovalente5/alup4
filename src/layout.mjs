// O esqueleto de todas as páginas: <head>, cabeçalho e rodapé da proposta, e a barrinha para trocar de proposta.
import { CFG, MARCA, SERVICOS, esc, asset, absoluto, absolutoAsset, instagramUrl, facebookUrl, tiktokUrl } from './util.mjs';

export const PROPOSTAS = { a: 'Perfil', b: 'Oficina', c: 'Medida' };

function propostas(caminho) {
  // só aparece nas propostas que estão na barrinha (as que foram à marca), e com pelo menos duas
  if (!CFG.previa || !CFG.propostas || Object.keys(CFG.propostas).length < 2 || !(CFG.variante in CFG.propostas)) return '';
  const links = Object.entries(CFG.propostas).map(([v, base]) => {
    const atual = v === CFG.variante;
    return `<a href="${base}${caminho}"${atual ? ' aria-current="true"' : ''}><strong>${v.toUpperCase()}</strong> ${esc(PROPOSTAS[v])}</a>`;
  }).join('');
  return `<aside class="propostas" data-fixo aria-label="As propostas do site"><span>Site</span>${links}</aside>`;
}

export function documento(v, pg) {
  const nome = MARCA.nome;
  // o título da pesquisa: o das páginas de dentro diz o que lá está, com o sítio quando ajuda (pg.tituloPesquisa); o da
  // partilha (og:title) e o das migalhas ficam o curto, o do menu
  const titulo = pg.inicio ? `${nome} — caixilharia de alumínio e PVC no Cadaval` : `${pg.tituloPesquisa || pg.titulo} · ${nome}`;
  const descricao = pg.descricao || MARCA.descricao;
  const imagem = pg.imagem || absolutoAsset(`/assets/marca/partilha-${CFG.variante}.jpg`);
  const indexar = !CFG.previa && pg.indexar !== false;
  const ld = (pg.ld || []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n');
  const q = `?v=${CFG.versao}`;
  return `<!doctype html>
<html lang="pt-PT" class="v-${CFG.variante}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
${indexar ? `<link rel="canonical" href="${absoluto(pg.caminho)}">` : `<meta name="robots" content="${CFG.previa ? 'noindex, nofollow' : 'noindex'}">`}
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_PT">
<meta property="og:site_name" content="${esc(nome)}">
<meta property="og:title" content="${esc(pg.inicio ? nome : pg.titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${absoluto(pg.caminho)}">
<meta property="og:image" content="${imagem}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${v.tema}">
<link rel="icon" href="${asset('/assets/marca/favicon.ico')}" sizes="48x48">
<link rel="icon" href="${asset('/assets/marca/icone-192.png')}" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="${asset('/assets/marca/icone-180.png')}">
${v.fontes.map((f) => `<link rel="preload" href="${asset('/assets/fontes/' + f)}" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${asset('/assets/fontes/fontes.css')}${q}">
<link rel="stylesheet" href="${asset('/assets/css/comum.css')}${q}">
<link rel="stylesheet" href="${asset(`/assets/css/${CFG.variante}.css`)}${q}">
<script src="${asset('/assets/js/site.js')}${q}" defer></script>
${ld}
</head>
<body class="pg-${esc(pg.id)}${pg.classe ? ' ' + pg.classe : ''}" data-pagina="${esc(pg.id)}">
<a class="saltar" href="#conteudo">Saltar para o conteúdo</a>
${v.cabecalho(pg)}
<main id="conteudo">
${pg.corpo}
</main>
${v.rodape(pg)}
${propostas(pg.caminho)}
</body>
</html>
`;
}

/** Os dados estruturados da página inicial: o site e a empresa, com o que diz a ficha dela no Google Maps (o mesmo
 *  nome, morada, telefone e horário: é por aqui que o Google liga o site à ficha). */
export function ldInicio() {
  const o = MARCA.oficina;
  const empresa = absoluto('/#empresa');
  return [
    { '@context': 'https://schema.org', '@type': 'WebSite', '@id': absoluto('/#site'), name: MARCA.nome, alternateName: MARCA.outrosNomes, url: absoluto('/'), inLanguage: 'pt-PT', publisher: { '@id': empresa } },
    {
      '@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness', '@id': empresa,
      name: MARCA.nome, alternateName: MARCA.outrosNomes, legalName: MARCA.empresa.nome, description: MARCA.descricao,
      url: absoluto('/'), logo: absolutoAsset('/assets/marca/logo-1280.png'), image: absolutoAsset(`/assets/marca/partilha-${CFG.variante}.jpg`),
      telephone: `+351 ${MARCA.telefone}`, email: MARCA.email, vatID: `PT${MARCA.empresa.nif}`, slogan: MARCA.lema, foundingDate: MARCA.fundacao,
      address: { '@type': 'PostalAddress', streetAddress: o.morada, postalCode: o.codigo.split(' ')[0], addressLocality: 'Figueiros', addressRegion: o.concelho, addressCountry: 'PT' },
      geo: { '@type': 'GeoCoordinates', latitude: o.geo[0], longitude: o.geo[1] },
      hasMap: o.mapa,
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: o.horario.dias, opens: o.horario.abre, closes: o.horario.fecha }],
      areaServed: [o.concelho, ...MARCA.locais].map((name) => ({ '@type': 'City', name })),
      hasOfferCatalog: {
        '@type': 'OfferCatalog', name: 'Serviços',
        itemListElement: SERVICOS.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.nome, description: s.frase, url: absoluto(`/servicos/#${s.id}`) } })),
      },
      sameAs: [instagramUrl(), facebookUrl(), tiktokUrl(), o.mapa],
    },
  ];
}

/** As migalhas para os dados estruturados das páginas de dentro. */
export const ldMigalhas = (titulo, caminho) => [{
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Início', item: absoluto('/') },
    { '@type': 'ListItem', position: 2, name: titulo, item: absoluto(caminho) },
  ],
}];


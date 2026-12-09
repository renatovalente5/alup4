// Proposta C «Medida»: precisa e arejada, como uma página da Apple. Um só fundo azul-acinzentado muito claro, cartões
// brancos com sombra suave e cantos largos; o cabeçalho é uma cápsula branca que flutua. Host Grotesk em tudo. O azul do
// logótipo nas ligações e no que está escolhido, o botão principal em azul-marinho e o vermelho do «4» só num ponto.
// Capa centrada com uma faixa de cinco mosaicos (o vídeo da oficina ao meio), os serviços em separadores que mudam no
// sítio e os trabalhos numa fila de cartões quadrados.
import { livroReclamacoes } from '../legal-comum/index.mjs';
import {
  MARCA, SERVICOS, OBRAS, esc, url, icone, foto, video, logotipo, emailUrl, instagramUrl, facebookUrl, tiktokUrl, FORA,
  nomesServicos, obra, ANO, jpgDe, telUrl,
} from './util.mjs';
import {
  SOBRE, CONTACTOS, CANAIS, canalHtml, oficinaHtml, identificacaoLinha, formOrcamento, templatesObras, janelaObra,
  TERMOS, PRIVACIDADE, ERRO, FILTROS, NOTA_CHAMADA, visorHtml, botaoAmpliar,
} from './conteudo.mjs';
import { ldInicio, ldMigalhas } from './layout.mjs';

const NAV = [['/servicos/', 'Serviços'], ['/trabalhos/', 'Trabalhos'], ['/sobre/', 'Sobre nós'], ['/contactos/', 'Contactos']];
const atual = (pg, c) => (pg.caminho === c ? ' aria-current="page"' : '');

function cabecalho(pg) {
  return `<header class="topo" data-cabecalho>
  <div class="topo__barra">
    <a class="topo__marca" href="${url('/')}" aria-label="Alup4, página inicial">${logotipo({ classe: 'topo__logo', largura: 150 })}</a>
    <nav class="topo__nav" aria-label="Principal">${NAV.map(([c, t]) => `<a href="${url(c)}"${atual(pg, c)}>${t}</a>`).join('')}</nav>
    <a class="botao botao--marinho topo__cta" href="${url('/contactos/')}">Pedir orçamento</a>
    <button class="topo__menu" type="button" data-menu-botao aria-expanded="false" aria-controls="menu">${icone('menu', 'icone topo__abrir')}${icone('fechar', 'icone topo__fechar')}<span class="sr">Menu</span></button>
  </div>
  <div class="menu" id="menu" data-menu hidden>
    <div class="menu__fundo" data-menu-fechar></div>
    <div class="menu__folha">
      <nav class="menu__nav" aria-label="Menu">${NAV.map(([c, t]) => `<a href="${url(c)}"${atual(pg, c)}>${t}${icone('seta')}</a>`).join('')}</nav>
      <a class="botao botao--marinho botao--grande" href="${url('/contactos/')}">Pedir orçamento</a>
    </div>
  </div>
</header>`;
}

function rodape() {
  return `<footer class="rodape">
  <div class="rodape__topo">
    <div class="rodape__marca">
      <a href="${url('/')}" aria-label="Alup4, página inicial">${logotipo({ classe: 'rodape__logo', largura: 190 })}</a>
      <p>${esc(MARCA.frase)}</p>
    </div>
    <div class="rodape__redes">
      <a href="${instagramUrl()}"${FORA} aria-label="Instagram">${icone('instagram')}</a>
      <a href="${facebookUrl()}"${FORA} aria-label="Facebook">${icone('facebook')}</a>
      <a href="${tiktokUrl()}"${FORA} aria-label="TikTok">${icone('tiktok')}</a>
    </div>
  </div>
  <div class="rodape__colunas">
    <nav class="rodape__col rodape__col--servicos" aria-labelledby="rod-servicos">
      <h2 id="rod-servicos">Serviços</h2>
      <ul>${SERVICOS.map((s) => `<li><a href="${url('/servicos/')}#${s.id}">${esc(s.curto)}</a></li>`).join('')}</ul>
    </nav>
    <nav class="rodape__col" aria-labelledby="rod-alup4">
      <h2 id="rod-alup4">A Alup4</h2>
      <ul><li><a href="${url('/trabalhos/')}">Trabalhos</a></li><li><a href="${url('/sobre/')}">Sobre nós</a></li><li><a href="${url('/contactos/')}">Contactos</a></li></ul>
    </nav>
    <div class="rodape__col">
      <h2>Contacto</h2>
      <ul>
        <li><a href="${url('/contactos/')}">Pedir orçamento</a></li>
        <li><a href="${telUrl()}">${esc(MARCA.telefone)}</a> ${NOTA_CHAMADA}</li>
        <li><a href="${emailUrl()}">${esc(MARCA.email)}</a></li>
        <li><span>Oficina em ${esc(MARCA.zona)}</span></li>
      </ul>
    </div>
  </div>
  <div class="rodape__fim" data-rodape-fim>
    <p class="rodape__copy">© ${ANO} ${esc(MARCA.nome)}</p>
    <nav class="rodape__legais" aria-label="Informação legal"><a href="${url('/termos/')}">Termos e condições</a><a href="${url('/privacidade/')}">Política de privacidade</a>${livroReclamacoes()}</nav>
  </div>
</footer>`;
}

// ——— peças ———
const seta = icone('seta');

/** Um trabalho: fotografia quadrada e, por baixo, o título e o sítio · a data. Na página dos trabalhos abre a janela. */
// Capas mais limpas do que a primeira fotografia da publicação (a janela mostra-as todas, pela ordem delas).
const CAPAS = { 'portoes-bombarral': 'bombarral-1' };

// Em todos os cartões o mesmo: o serviço e, quando se sabe, o sítio («Portões · Vale Covo, Bombarral»). As datas ficam
// só na janela: metade das obras (as fotografias do WhatsApp) não as tem. O «·» fica agarrado às duas palavras do lado
// (nunca sozinho no fim da linha), e o resto parte normalmente (num cartão estreito do telemóvel não pode ir inteiro).
const servicoOndeHtml = (o) => `${esc(nomesServicos(o)[0])}${o.local ? `&nbsp;·&nbsp;${esc(o.local)}` : ''}`;

const cartaoObra = (o, { capa = CAPAS[o.id] || o.fotos[0], botao = false, sizes }) => {
  const dentro = `<span class="obra__foto">${foto(capa, { alt: '', sizes })}${o.video ? `<span class="obra__video">${icone('play')}Vídeo</span>` : ''}</span>
  <span class="obra__texto"><strong>${esc(o.titulo)}</strong><span>${servicoOndeHtml(o)}</span></span>`;
  return botao
    ? `<button class="obra" type="button" data-abrir-obra="${o.id}" aria-haspopup="dialog">${dentro}</button>`
    : `<a class="obra" href="${url('/trabalhos/')}#obra=${o.id}">${dentro}</a>`;
};

const topoPagina = (titulo, frase, extra = '') => `<section class="pagina-topo">
  <h1>${esc(titulo)}</h1>
  <p>${esc(frase)}</p>${extra}
</section>`;

// ——— página inicial ———
// A faixa da capa: cinco mosaicos de alturas diferentes, o mais alto ao meio (o vídeo da oficina). No telemóvel ficam os
// três do meio.
const TIRAS = [
  ['correr-1', 'Sala com tetos de madeira e janelas de correr de alumínio do chão ao teto'],
  ['laminas-1', 'Portão e vedação de lâminas horizontais em alumínio antracite numa moradia nova'],
  null,
  ['seccionado-madeira-1', 'Portão seccionado a imitar madeira numa moradia de paredes cor de laranja'],
  ['porta-madeira', 'Porta de entrada de alumínio a imitar madeira, com puxador vertical e vidro fosco ao lado'],
];

// Os trabalhos da fila (com a fotografia de capa de cada um, diferente das da faixa da capa e das dos serviços).
const OBRAS_INICIO = [
  ['seccionados-madeira', 'seccionado-madeira-2'],
  ['moradia-piscina', 'piscina-3'],
  ['casa-verde', 'verde-1'],
  ['guardas-vidro', 'vidro-1'],
  ['portoes-laminas', 'laminas-2'],
  ['corte-termico', 'corte-termico-1'],
  ['pergolas', 'pergola-vidro-1'],
];

function inicio() {
  const tiras = TIRAS.map((t, i) => (t
    ? `<figure class="tira">${foto(t[0], { alt: t[1], sizes: '(min-width: 1000px) 220px, (min-width: 600px) 19vw, 31vw', prioridade: i === 1 || i === 3 })}</figure>`
    : `<figure class="tira tira--video">${video('oficina', { prioridade: true, rotulo: 'Um portão de alumínio a ser acabado na oficina da Alup4' })}</figure>`)).join('');

  const separadores = SERVICOS.map((s, i) => `<button type="button" role="tab" id="sep-${s.id}" data-separador="${s.id}" aria-controls="painel-${s.id}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${esc(s.curto)}</button>`).join('');
  const paineis = SERVICOS.map((s, i) => `<div class="painel" id="painel-${s.id}" role="tabpanel" aria-labelledby="sep-${s.id}" data-painel="${s.id}" data-visor-grupo${i ? ' hidden' : ''}>
    <figure class="painel__foto" data-visor-abrir>${foto(s.foto, { alt: s.alt, sizes: '(min-width: 1000px) 580px, 92vw' })}${botaoAmpliar()}</figure>
    <template data-visor-fotos>${fotosDoServico(s).map(([f, alt]) => foto(f, { alt, atributos: 'data-visor-foto' })).join('')}</template>
    <div class="painel__texto">
      <h3>${esc(s.nome)}</h3>
      <p class="painel__frase">${esc(s.frase)}</p>
      <p>${esc(s.texto)}</p>
      <a class="ligacao" href="${url('/contactos/')}#servico=${s.id}">Pedir orçamento para ${esc(s.curto.toLowerCase())}${seta}</a>
    </div>
  </div>`).join('\n  ');

  return `
<section class="capa">
  <p class="selo">${esc(MARCA.zona)}</p>
  <h1>Caixilharia à medida, do corte à montagem.</h1>
  <p class="capa__frase">28 anos de experiência em caixilharia: janelas e portas de alumínio e PVC, portões, portas seccionadas, gradeamentos e pérgolas, feitos na nossa oficina.</p>
  <div class="botoes">
    <a class="botao botao--marinho botao--grande" href="${url('/contactos/')}">Pedir orçamento</a>
    <a class="botao botao--branco botao--grande" href="${url('/trabalhos/')}">Ver trabalhos</a>
  </div>
  <div class="tiras">${tiras}</div>
</section>

<section class="secao" aria-labelledby="t-servicos">
  <div class="secao__cab">
    <h2 id="t-servicos">O que fazemos</h2>
    <a class="ligacao" href="${url('/servicos/')}">Ver todos<span class="sr"> os serviços</span>${seta}</a>
  </div>
  <div class="separadores" data-separadores>
    <div class="separadores__lista" role="tablist" aria-label="Serviços">${separadores}</div>
  ${paineis}
  </div>
  <p class="secao__nota">${icone('rede')}Também fazemos ${esc(MARCA.tambem)}.</p>
</section>

<section class="secao" aria-labelledby="t-trabalhos" data-fila>
  <div class="secao__cab">
    <h2 id="t-trabalhos">Trabalhos</h2>
    <div class="secao__acoes">
      <a class="ligacao" href="${url('/trabalhos/')}">Ver todos<span class="sr"> os trabalhos</span>${seta}</a>
      <div class="setas"><button type="button" class="seta" data-fila-ant aria-label="Trabalhos anteriores">${icone('setaEsq')}</button><button type="button" class="seta" data-fila-seg aria-label="Trabalhos seguintes">${seta}</button></div>
    </div>
  </div>
  <ul class="obras-fila" data-fila-lista>${OBRAS_INICIO.map(([id, capa]) => `<li>${cartaoObra(obra(id), { capa, sizes: '(min-width: 1000px) 250px, (min-width: 600px) 40vw, 64vw' })}</li>`).join('')}</ul>
</section>
${visorHtml()}`;
}

// ——— páginas de dentro ———
// As miniaturas de cada serviço são botões: a que se toca passa para a fotografia grande (o site.js troca-a no sítio,
// com o srcset da própria miniatura). A primeira é a fotografia grande, para se poder voltar a ela; a que está à vista
// tem o anel azul (aria-current). O texto alternativo de cada uma é o nome do botão e passa para a fotografia grande.
const altFoto = (s, f) => {
  const alt = s.altFotos?.[f];
  if (!alt) throw new Error(`Falta o texto alternativo de ${f} em «${s.id}» (content/servicos.json, altFotos)`);
  return alt;
};
const fotosDoServico = (s) => [[s.foto, s.alt], ...s.fotos.slice(0, 3).map((f) => [f, altFoto(s, f)])];
const miniaturas = (s) => {
  if (!s.fotos.length) return '';
  return `<ul class="servico__mini" aria-label="Fotografias">${fotosDoServico(s).map(([f, alt], i) => `<li><button type="button" data-fotos-mini${i ? '' : ' data-principal aria-current="true"'}>${foto(f, { alt, sizes: '64px', atributos: 'data-visor-foto' })}</button></li>`).join('')}</ul>`;
};

function servicos() {
  // a fotografia grande abre o visor (com as das miniaturas, a começar na que está à vista; sem miniaturas, ela própria)
  const cartoes = SERVICOS.map((s) => `<article class="servico" id="${s.id}" aria-labelledby="t-${s.id}" data-visor-grupo${s.fotos.length ? ' data-fotos' : ''}>
  <figure class="servico__foto"${s.fotos.length ? ' data-fotos-grande' : ''} data-visor-abrir>${foto(s.foto, { alt: s.alt, sizes: '(min-width: 1000px) 530px, (min-width: 800px) 46vw, 92vw', atributos: s.fotos.length ? '' : 'data-visor-foto' })}${botaoAmpliar()}</figure>
  <div class="servico__texto">
    <h2 id="t-${s.id}">${esc(s.nome)}</h2>
    <p class="servico__frase">${esc(s.frase)}</p>
    <p>${esc(s.texto)}</p>
    <div class="servico__pe">
      ${miniaturas(s)}
      <a class="ligacao" href="${url('/contactos/')}#servico=${s.id}">Pedir orçamento${seta}</a>
    </div>
  </div>
</article>`).join('\n');
  return `${topoPagina('Serviços', 'Alumínio e PVC à medida de cada obra: fabricamos na nossa oficina e somos nós que montamos.')}
<div class="servicos">${cartoes}</div>
<p class="servicos-extra"><span class="servicos-extra__icone">${icone('rede')}</span><span>Também fazemos <strong>${esc(MARCA.tambem)}</strong>.</span></p>
${visorHtml()}`;
}

function trabalhos() {
  const filtros = `<div class="filtros" role="group" aria-label="Mostrar trabalhos de">
  <button type="button" data-filtro="" aria-pressed="true">Todos</button>
  ${FILTROS.map((f) => `<button type="button" data-filtro="${f.id}" aria-pressed="false">${esc(f.nome)}</button>`).join('')}
</div>`;
  return `${topoPagina('Trabalhos', 'Obras que fabricámos na oficina e montámos. Abra um trabalho para ver as fotografias.', filtros)}
<ul class="obras-grelha" data-obras>${OBRAS.map((o) => `<li data-tags="${o.servicos.join(' ')}">${cartaoObra(o, { botao: true, sizes: '(min-width: 1000px) 350px, 45vw' })}</li>`).join('')}</ul>
<p class="obras-vazio" data-obras-vazio hidden>Ainda não há trabalhos destes aqui.</p>
${templatesObras({ classe: 'galeria' })}
${janelaObra('janela')}
${visorHtml()}`;
}

function sobre() {
  const larg = '(min-width: 1000px) 310px, 31vw';
  return `${topoPagina(SOBRE.titulo, SOBRE.frase)}
<div class="sobre-fotos" data-visor-grupo>
  <figure class="sobre-fotos__foto" data-visor-abrir>${foto('portao-madeira-montagem', { alt: 'Um portão com réguas a imitar madeira a ser montado na oficina', sizes: larg, atributos: 'data-visor-foto' })}${botaoAmpliar()}</figure>
  <figure class="sobre-fotos__foto">${video('soldadura', { rotulo: 'A soldar o escadote de alumínio na oficina' })}</figure>
  <figure class="sobre-fotos__foto" data-visor-abrir>${foto('portoes-por-lacar', { alt: 'Portões de alumínio acabados de soldar, prontos para ir lacar', sizes: larg, atributos: 'data-visor-foto' })}${botaoAmpliar()}</figure>
</div>
<section class="sobre" aria-label="A Alup4">
  <div class="sobre__texto">${SOBRE.texto.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
  <ul class="sobre__factos">${SOBRE.factos.map((f, i) => `<li><span class="sobre__icone">${icone(['oficina', 'janela', 'regua'][i])}</span><strong>${esc(f.t)}</strong><span>${esc(f.d)}</span></li>`).join('')}</ul>
  <p class="sobre__onde">${esc(SOBRE.onde)}</p>
  ${oficinaHtml('oficina')}
</section>
${visorHtml()}`;
}

function contactos() {
  return `${topoPagina(CONTACTOS.titulo, CONTACTOS.frase)}
<div class="canais">${CANAIS().map((c) => canalHtml(c, 'canal')).join('')}</div>
<section class="pedido" aria-labelledby="t-pedido">
  <h2 class="sr" id="t-pedido">Pedido de orçamento por email</h2>
  ${formOrcamento()}
</section>
<div class="contactos-fim">
  ${oficinaHtml('oficina')}
  ${identificacaoLinha()}
</div>`;
}

const legal = (L) => `${topoPagina(L.titulo, L.frase)}
<article class="legal">${L.html()}</article>`;

function erro() {
  return `<section class="erro">
  <h1>${esc(ERRO.titulo)}</h1>
  <p>${esc(ERRO.frase)}</p>
  <div class="botoes"><a class="botao botao--marinho botao--grande" href="${url('/')}">Ir para o início</a><a class="botao botao--branco botao--grande" href="${url('/trabalhos/')}">Ver trabalhos</a></div>
</section>`;
}

export const variante = {
  nome: 'Medida',
  tema: '#f6f8fb',
  fontes: ['host-grotesk.woff2'],
  cabecalho,
  rodape,
  paginas: () => [
    { id: 'inicio', caminho: '/', inicio: true, descricao: 'Caixilharia de alumínio e PVC em Figueiros, no Cadaval: janelas, portas, portões, portas seccionadas e gradeamentos à medida. Orçamento sem compromisso.', corpo: inicio(), ld: ldInicio() },
    { id: 'servicos', caminho: '/servicos/', titulo: 'Serviços', tituloPesquisa: 'Janelas, portões e portas seccionadas no Cadaval', descricao: 'Janelas com corte térmico, portões, portas seccionadas, portas, gradeamentos, pérgolas e escadotes de fruta em alumínio e PVC, feitos à medida no Cadaval.', corpo: servicos(), ld: ldMigalhas('Serviços', '/servicos/') },
    { id: 'trabalhos', caminho: '/trabalhos/', titulo: 'Trabalhos', tituloPesquisa: 'Trabalhos de caixilharia, portões e gradeamentos', descricao: 'Obras de caixilharia, portões, portas seccionadas e gradeamentos feitas pela Alup4 em Tomar, nas Caldas da Rainha, no Bombarral e noutros sítios.', corpo: trabalhos(), ld: ldMigalhas('Trabalhos', '/trabalhos/'), imagem: jpgDe('tomar-casa') },
    { id: 'sobre', caminho: '/sobre/', titulo: 'Sobre nós', tituloPesquisa: 'Sobre nós: 28 anos de caixilharia no Cadaval', descricao: '28 anos de caixilharia de alumínio e PVC, com oficina própria em Figueiros, no Cadaval: fabricamos e montamos janelas, portas, portões e gradeamentos.', corpo: sobre(), ld: ldMigalhas('Sobre nós', '/sobre/') },
    { id: 'contactos', caminho: '/contactos/', titulo: 'Pedir orçamento', tituloPesquisa: 'Contactos e pedido de orçamento', descricao: 'Peça um orçamento sem compromisso à Alup4: janelas, portas, portões, portas seccionadas, gradeamentos e escadotes de fruta.', corpo: contactos(), ld: ldMigalhas('Pedir orçamento', '/contactos/') },
    { id: 'termos', caminho: '/termos/', titulo: TERMOS.titulo, descricao: TERMOS.frase, corpo: legal(TERMOS), indexar: false, classe: 'pg-legal' },
    { id: 'privacidade', caminho: '/privacidade/', titulo: PRIVACIDADE.titulo, descricao: 'Que dados pessoais a Alup4 trata, para quê, durante quanto tempo e os seus direitos.', corpo: legal(PRIVACIDADE), indexar: false, classe: 'pg-legal' },
    { id: 'erro', caminho: '/404.html', titulo: 'Página não encontrada', descricao: 'Esta página não existe no site da Alup4.', corpo: erro(), indexar: false },
  ],
};

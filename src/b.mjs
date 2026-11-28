// Proposta B «Oficina»: «Fazemos na nossa oficina. Montamos em sua casa.» — a oficina e a obra lado a lado. Um só fundo
// cor de cimento em todas as páginas, cartões brancos, o azul do logótipo nas acções e o vermelho do «4» só em traços
// pequenos (a página actual, os sobretítulos). Sofia Sans Condensed nos títulos e Sofia Sans no texto; cantos de 14 px
// nas fotografias e nos cartões, de 10 px nos botões (rectângulos, nunca pílulas).
import { livroReclamacoes } from '../legal-comum/index.mjs';
import {
  MARCA, SERVICOS, OBRAS, esc, url, icone, foto, video, logotipo, emailUrl, instagramUrl, facebookUrl, tiktokUrl, FORA,
  ondeQuando, quando, obra, ANO, jpgDe,
} from './util.mjs';
import {
  SOBRE, CONTACTOS, CANAIS, canalHtml, oficinaHtml, identificacaoLinha, formOrcamento, templatesObras, janelaObra,
  TERMOS, PRIVACIDADE, ERRO, FILTROS,
} from './conteudo.mjs';
import { ldInicio, ldMigalhas } from './layout.mjs';

const NAV = [['/servicos/', 'Serviços'], ['/trabalhos/', 'Trabalhos'], ['/sobre/', 'Sobre nós'], ['/contactos/', 'Contactos']];
const atual = (pg, c) => (pg.caminho === c ? ' aria-current="page"' : '');

function cabecalho(pg) {
  return `<header class="topo" data-cabecalho>
  <div class="topo__barra">
    <a class="topo__marca" href="${url('/')}" aria-label="Alup4, página inicial">${logotipo({ classe: 'topo__logo', largura: 186 })}</a>
    <nav class="topo__nav" aria-label="Principal">${NAV.map(([c, t]) => `<a href="${url(c)}"${atual(pg, c)}>${t}</a>`).join('')}</nav>
    <a class="botao botao--azul topo__cta" href="${url('/contactos/')}">Pedir orçamento</a>
    <button class="topo__menu" type="button" data-menu-botao aria-expanded="false" aria-controls="menu">${icone('menu', 'icone topo__abrir')}${icone('fechar', 'icone topo__fechar')}<span class="sr">Menu</span></button>
  </div>
  <div class="folha" id="menu" data-menu hidden>
    <nav class="folha__nav" aria-label="Menu">${NAV.map(([c, t]) => `<a href="${url(c)}"${atual(pg, c)}><span>${t}</span>${icone('seta')}</a>`).join('')}</nav>
    <a class="botao botao--azul botao--grande folha__cta" href="${url('/contactos/')}">Pedir orçamento</a>
  </div>
</header>`;
}

function rodape() {
  return `<footer class="rodape">
  <div class="rodape__grelha">
    <div class="rodape__marca">
      <a class="rodape__inicio" href="${url('/')}" aria-label="Alup4, página inicial">${logotipo({ classe: 'rodape__logo', largura: 200 })}</a>
      <p>${esc(MARCA.frase)}</p>
      <div class="rodape__redes">
        <a href="${instagramUrl()}"${FORA} aria-label="Instagram">${icone('instagram')}</a>
        <a href="${facebookUrl()}"${FORA} aria-label="Facebook">${icone('facebook')}</a>
        <a href="${tiktokUrl()}"${FORA} aria-label="TikTok">${icone('tiktok')}</a>
      </div>
    </div>
    <nav class="rodape__col" aria-labelledby="rb-servicos">
      <h2 id="rb-servicos">Serviços</h2>
      <ul>${SERVICOS.map((s) => `<li><a href="${url('/servicos/')}#${s.id}">${esc(s.curto)}</a></li>`).join('')}</ul>
    </nav>
    <nav class="rodape__col" aria-labelledby="rb-alup4">
      <h2 id="rb-alup4">A Alup4</h2>
      <ul><li><a href="${url('/trabalhos/')}">Trabalhos</a></li><li><a href="${url('/sobre/')}">Sobre nós</a></li><li><a href="${url('/contactos/')}">Contactos</a></li></ul>
    </nav>
    <div class="rodape__col">
      <h2>Contacto</h2>
      <ul class="rodape__contacto">
        <li><a href="${url('/contactos/')}">${icone('orcamento')}<span>Pedir orçamento</span></a></li>
        <li><a href="${emailUrl()}">${icone('email')}<span>${esc(MARCA.email)}</span></a></li>
        <li><p>${icone('pin')}<span>Oficina em ${esc(MARCA.zona)}</span></p></li>
      </ul>
    </div>
  </div>
  <div class="rodape__fim" data-rodape-fim>
    <p>© ${ANO} ${esc(MARCA.nome)}</p>
    <nav aria-label="Informação legal"><a href="${url('/termos/')}">Termos e condições</a><a href="${url('/privacidade/')}">Política de privacidade</a>${livroReclamacoes()}</nav>
  </div>
</footer>`;
}

// ——— peças ———
const rotulo = (t) => `<p class="rotulo">${esc(t)}</p>`;

// O nome curto na fila de seis do computador (cabe numa linha), o inteiro na fila que desliza (o CSS mostra um deles).
const tileServico = (s) => `<li><a class="servico-tile" href="${url('/servicos/')}#${s.id}">
  <span class="servico-tile__foto">${foto(s.foto, { alt: '', sizes: '(min-width: 1000px) 190px, (min-width: 600px) 30vw, 62vw' })}</span>
  <span class="servico-tile__nome"><span class="servico-tile__curto">${esc(s.curto)}</span><span class="servico-tile__longo">${esc(s.nome)}</span></span>
</a></li>`;

/** «Tomar · set 2025», com o sítio e a data em peças (nos cartões estreitos ficam em duas linhas). */
const ondeHtml = (o) => (o.local
  ? `<span class="obra-cartao__local">${esc(o.local)}</span><span class="obra-cartao__sep" aria-hidden="true"> · </span><span>${esc(quando(o.data))}</span>`
  : esc(quando(o.data)));

/** O cartão de um trabalho: a fotografia em cima, o título e o sítio · a data por baixo (nunca por cima da foto). */
const cartaoObra = (o, { botao = false, sizes, imagem } = {}) => {
  const dentro = `<span class="obra-cartao__foto">${foto(imagem || o.fotos[0], { alt: '', sizes })}${o.video ? `<span class="obra-cartao__video">${icone('play')}Vídeo</span>` : ''}</span>
  <span class="obra-cartao__texto"><strong class="obra-cartao__titulo">${esc(o.titulo)}</strong><span class="obra-cartao__onde">${ondeHtml(o)}</span></span>`;
  return botao
    ? `<button class="obra-cartao" type="button" data-abrir-obra="${o.id}" aria-haspopup="dialog">${dentro}</button>`
    : `<a class="obra-cartao" href="${url('/trabalhos/')}#obra=${o.id}">${dentro}</a>`;
};

const topoPagina = (titulo, frase, extra = '') => `<section class="pagina-topo">
  <h1>${esc(titulo)}</h1>
  <p>${esc(frase)}</p>${extra}
</section>`;

// ——— páginas ———
// Na página inicial: o trabalho em destaque (as janelas com corte térmico) e mais quatro, escolhidos para não repetir
// as fotografias da capa (os portões do Bombarral) nem as da fila dos serviços.
const DESTAQUE = { id: 'corte-termico', foto: 'corte-termico-1', mini: ['corte-termico-2', 'corte-termico-6', 'corte-termico-3'] };
const OBRAS_MAIS = ['seccionado-tomar', 'gradeamentos-caldas', 'garagem', 'escadas'];

function inicio() {
  const d = obra(DESTAQUE.id);
  return `
<section class="capa" aria-labelledby="t-capa">
  <div class="capa__texto">
    <p class="capa__local">${icone('pin')}${esc(MARCA.zona)}</p>
    <h1 id="t-capa"><span>Fazemos na nossa oficina.</span> <span>Montamos em sua casa.</span></h1>
    <p class="capa__frase">Janelas e portas de alumínio e PVC, portões, portas seccionadas, gradeamentos e pérgolas — à medida de cada obra.</p>
    <div class="capa__botoes">
      <a class="botao botao--azul botao--grande" href="${url('/contactos/')}">Pedir orçamento</a>
      <a class="botao botao--branco botao--grande" href="${url('/trabalhos/')}">Ver trabalhos</a>
    </div>
  </div>
  <div class="capa__paineis">
    <figure class="painel painel--oficina">${video('oficina', { prioridade: true, rotulo: 'Um portão de alumínio a ser acabado na oficina da Alup4' })}<figcaption>Na oficina</figcaption></figure>
    <figure class="painel painel--obra">${foto('bombarral-1', { alt: 'Portões de alumínio antracite montados pela Alup4 numa moradia nova em Vale Covo, no Bombarral', sizes: '(min-width: 1240px) 592px, 46vw', prioridade: true })}<figcaption>Na obra</figcaption></figure>
    <span class="capa__seta" aria-hidden="true">${icone('seta')}</span>
  </div>
</section>

<section class="secao" aria-labelledby="t-servicos">
  <h2 class="secao__titulo" id="t-servicos">O que fazemos</h2>
  <ul class="servicos-fila">${SERVICOS.map(tileServico).join('')}</ul>
  <p class="secao__nota">${icone('rede')}Também fazemos redes mosquiteiras.</p>
</section>

<section class="secao" aria-labelledby="t-destaque">
  <div class="destaque">
    <figure class="destaque__foto">${foto(DESTAQUE.foto, { alt: 'Prédio de esquina com as janelas de alumínio com corte térmico montadas pela Alup4', sizes: '(min-width: 1240px) 640px, (min-width: 800px) 53vw, 100vw' })}</figure>
    <div class="destaque__texto">
      ${rotulo(`Trabalho em destaque · ${ondeQuando(d)}`)}
      <h2 id="t-destaque">${esc(d.titulo)}</h2>
      <p>${esc(d.texto)}</p>
      <ul class="destaque__mini">${DESTAQUE.mini.map((f) => `<li>${foto(f, { alt: '', sizes: '120px' })}</li>`).join('')}</ul>
      <div class="destaque__acoes">
        <a class="botao botao--branco" href="${url('/trabalhos/')}#obra=${d.id}">Ver as fotografias</a>
        <a class="ligacao" href="${url('/trabalhos/')}">Ver todos os trabalhos${icone('seta')}</a>
      </div>
    </div>
  </div>
</section>

<section class="secao" aria-labelledby="t-mais">
  <h2 class="secao__titulo" id="t-mais">Mais trabalhos</h2>
  <ul class="obras-fila">${OBRAS_MAIS.map(obra).map((o) => `<li>${cartaoObra(o, { sizes: '(min-width: 1000px) 290px, 46vw' })}</li>`).join('')}</ul>
</section>`;
}

function servicos() {
  const indice = `<nav class="indice" aria-label="Os serviços">
  <ul class="indice__lista">${SERVICOS.map((s) => `<li><a href="#${s.id}">${esc(s.curto)}</a></li>`).join('')}</ul>
</nav>`;
  const blocos = SERVICOS.map((s) => `<section class="servico" id="${s.id}" aria-labelledby="t-${s.id}">
  <figure class="servico__foto servico__foto--${s.id}">${foto(s.foto, { alt: s.alt, sizes: '(min-width: 1240px) 916px, (min-width: 1000px) 72vw, 100vw' })}</figure>
  <div class="servico__texto">
    <h2 id="t-${s.id}">${esc(s.nome)}</h2>
    <p class="servico__frase">${esc(s.frase)}</p>
    <p>${esc(s.texto)}</p>
    <div class="servico__fim">
      ${s.fotos.length ? `<ul class="servico__mini">${s.fotos.slice(0, 3).map((f) => `<li>${foto(f, { alt: '', sizes: '96px' })}</li>`).join('')}</ul>` : ''}
      <a class="botao botao--branco" href="${url('/contactos/')}#servico=${s.id}">Pedir orçamento</a>
    </div>
  </div>
</section>`).join('\n');
  return `${topoPagina('Serviços', 'Do corte na nossa oficina à montagem em sua casa: tudo em alumínio e PVC, feito à medida.')}
<div class="servicos">
  ${indice}
  <div class="servicos__lista">
${blocos}
    <p class="servicos__extra">${icone('rede')}<span>Também fazemos <strong>redes mosquiteiras</strong>, à medida das janelas e das portas.</span></p>
  </div>
</div>`;
}

function trabalhos() {
  const filtros = `<div class="filtros" role="group" aria-label="Mostrar trabalhos de">
  <button type="button" data-filtro="" aria-pressed="true">Todos</button>
  ${FILTROS.map((f) => `<button type="button" data-filtro="${f.id}" aria-pressed="false">${esc(f.nome)}</button>`).join('')}
</div>`;
  return `${topoPagina('Trabalhos', 'Obras que saíram da nossa oficina e que montámos. Escolha um trabalho para ver todas as fotografias.', filtros)}
<ul class="obras-grelha" data-obras>${OBRAS.map((o) => `<li data-tags="${o.servicos.join(' ')}">${cartaoObra(o, { botao: true, sizes: '(min-width: 1240px) 590px, (min-width: 600px) 47vw, 100vw' })}</li>`).join('')}</ul>
<p class="obras-vazio" data-obras-vazio hidden>Ainda não há trabalhos destes aqui.</p>
${templatesObras({ classe: 'galeria' })}
${janelaObra()}`;
}

function sobre() {
  const icones = ['oficina', 'janela', 'regua'];
  return `${topoPagina(SOBRE.titulo, SOBRE.frase)}
<figure class="sobre__banner">${foto('portao-madeira-montagem', { alt: 'Um portão com réguas a imitar madeira a ser montado na bancada da oficina da Alup4', sizes: '(min-width: 1240px) 1200px, 100vw' })}</figure>
<div class="sobre">
  <div class="sobre__texto">
    ${SOBRE.texto.map((t) => `<p>${esc(t)}</p>`).join('\n    ')}
    <p class="sobre__onde">${esc(SOBRE.onde)}</p>
  </div>
  <div class="sobre__lado">
    <ul class="sobre__factos">${SOBRE.factos.map((f, i) => `<li><span class="sobre__icone">${icone(icones[i])}</span><span class="sobre__facto"><strong>${esc(f.t)}</strong><span>${esc(f.d)}</span></span></li>`).join('')}</ul>
    ${oficinaHtml('oficina')}
  </div>
</div>`;
}

function contactos() {
  // O formulário vem primeiro (no telemóvel fica em cima); no computador passa para a coluna da direita.
  return `${topoPagina(CONTACTOS.titulo, CONTACTOS.frase)}
<div class="contactos">
  <div class="contactos__form">${formOrcamento()}</div>
  <aside class="contactos__lado" aria-labelledby="t-escrever">
    <h2 id="t-escrever">Prefere escrever-nos?</h2>
    <div class="canais">${CANAIS().map((c) => canalHtml(c, 'canal')).join('')}</div>
    ${oficinaHtml('oficina')}
  </aside>
</div>
${identificacaoLinha()}`;
}

const legal = (L) => `${topoPagina(L.titulo, L.frase)}
<article class="legal">${L.html()}</article>`;

function erro() {
  return `<section class="erro">
  <h1>${esc(ERRO.titulo)}</h1>
  <p>${esc(ERRO.frase)}</p>
  <div class="erro__botoes"><a class="botao botao--azul botao--grande" href="${url('/')}">Ir para o início</a><a class="botao botao--branco botao--grande" href="${url('/trabalhos/')}">Ver trabalhos</a></div>
</section>`;
}

export const variante = {
  nome: 'Oficina',
  tema: '#ffffff',
  fontes: ['sofia-sans.woff2', 'sofia-sans-condensed.woff2'],
  cabecalho,
  rodape,
  paginas: () => [
    { id: 'inicio', caminho: '/', inicio: true, corpo: inicio(), ld: ldInicio() },
    { id: 'servicos', caminho: '/servicos/', titulo: 'Serviços', descricao: 'Janelas com corte térmico, portões, portas seccionadas, portas, gradeamentos, pérgolas e escadotes de fruta em alumínio e PVC, feitos à medida no Cadaval.', corpo: servicos(), ld: ldMigalhas('Serviços', '/servicos/') },
    { id: 'trabalhos', caminho: '/trabalhos/', titulo: 'Trabalhos', descricao: 'Obras de caixilharia, portões, portas seccionadas e gradeamentos feitas pela Alup4 em Tomar, nas Caldas da Rainha, no Bombarral e noutros sítios.', corpo: trabalhos(), ld: ldMigalhas('Trabalhos', '/trabalhos/'), imagem: jpgDe('tomar-casa') },
    { id: 'sobre', caminho: '/sobre/', titulo: 'Sobre nós', descricao: SOBRE.frase + ' Fabrico e montagem de caixilharia, portões e gradeamentos.', corpo: sobre(), ld: ldMigalhas('Sobre nós', '/sobre/') },
    { id: 'contactos', caminho: '/contactos/', titulo: 'Pedir orçamento', descricao: 'Peça um orçamento sem compromisso à Alup4: janelas, portas, portões, portas seccionadas, gradeamentos e escadotes de fruta.', corpo: contactos(), ld: ldMigalhas('Pedir orçamento', '/contactos/') },
    { id: 'termos', caminho: '/termos/', titulo: TERMOS.titulo, descricao: TERMOS.frase, corpo: legal(TERMOS), indexar: false, classe: 'pg-legal' },
    { id: 'privacidade', caminho: '/privacidade/', titulo: PRIVACIDADE.titulo, descricao: 'Que dados pessoais a Alup4 trata, para quê, durante quanto tempo e os seus direitos.', corpo: legal(PRIVACIDADE), indexar: false, classe: 'pg-legal' },
    { id: 'erro', caminho: '/404.html', titulo: 'Página não encontrada', descricao: 'Esta página não existe no site da Alup4.', corpo: erro(), indexar: false },
  ],
};

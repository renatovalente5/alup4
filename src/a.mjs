// Proposta A «Perfil»: branca e calma. O azul do logótipo nos títulos e nas ligações, o vermelho do «4» só no botão
// do orçamento. Schibsted Grotesk em tudo. Capa com o texto à esquerda e, à direita, a casa de Tomar com o vídeo da
// oficina por cima; serviços e trabalhos em filas que deslizam; o antes e depois da garagem.
import { livroReclamacoes } from '../legal-comum/index.mjs';
import {
  MARCA, SERVICOS, OBRAS, esc, url, icone, foto, video, logotipo, emailUrl, instagramUrl, facebookUrl, tiktokUrl, FORA,
  ondeQuando, servico, obra, ANO, jpgDe,
} from './util.mjs';
import {
  FACTOS, SOBRE, CONTACTOS, CANAIS, canalHtml, oficinaHtml, identificacaoLinha, formOrcamento, templatesObras, janelaObra,
  TERMOS, PRIVACIDADE, ERRO, FILTROS,
} from './conteudo.mjs';
import { ldInicio, ldMigalhas } from './layout.mjs';

const NAV = [['/servicos/', 'Serviços'], ['/trabalhos/', 'Trabalhos'], ['/sobre/', 'Sobre nós']];
const atual = (pg, c) => (pg.caminho === c ? ' aria-current="page"' : '');

function cabecalho(pg) {
  const links = NAV.map(([c, t]) => `<a href="${url(c)}"${atual(pg, c)}>${t}</a>`).join('');
  return `<header class="topo" data-cabecalho>
  <div class="topo__barra">
    <a class="topo__marca" href="${url('/')}" aria-label="Alup4, página inicial">${logotipo({ classe: 'topo__logo', largura: 168 })}</a>
    <nav class="topo__nav" aria-label="Principal">${links}<a href="${url('/contactos/')}"${atual(pg, '/contactos/')}>Contactos</a></nav>
    <a class="botao botao--vermelho topo__cta" href="${url('/contactos/')}">Pedir orçamento</a>
    <button class="topo__menu" type="button" data-menu-botao aria-expanded="false" aria-controls="menu">${icone('menu', 'icone icone-abrir')}${icone('fechar', 'icone icone-fechar')}<span class="sr">Menu</span></button>
  </div>
  <div class="menu" id="menu" data-menu hidden>
    <nav class="menu__nav" aria-label="Menu">
      ${NAV.map(([c, t]) => `<a href="${url(c)}"${atual(pg, c)}>${t}${icone('seta')}</a>`).join('')}
      <a href="${url('/contactos/')}"${atual(pg, '/contactos/')}>Contactos${icone('seta')}</a>
    </nav>
    <div class="menu__acoes">
      <a class="botao botao--vermelho botao--grande" href="${url('/contactos/')}">Pedir orçamento</a>
      <a class="menu__email" href="${emailUrl()}">${icone('email')}${esc(MARCA.email)}</a>
    </div>
  </div>
</header>`;
}

function rodape() {
  return `<footer class="rodape">
  <div class="rodape__grelha">
    <div class="rodape__marca">
      <a href="${url('/')}" aria-label="Alup4, página inicial">${logotipo({ classe: 'rodape__logo', largura: 200 })}</a>
      <p>${esc(MARCA.frase)}</p>
      <div class="rodape__redes">
        <a href="${instagramUrl()}"${FORA} aria-label="Instagram">${icone('instagram')}</a>
        <a href="${facebookUrl()}"${FORA} aria-label="Facebook">${icone('facebook')}</a>
        <a href="${tiktokUrl()}"${FORA} aria-label="TikTok">${icone('tiktok')}</a>
      </div>
    </div>
    <nav class="rodape__col" aria-labelledby="rod-servicos">
      <h2 id="rod-servicos">Serviços</h2>
      <ul>${SERVICOS.map((s) => `<li><a href="${url('/servicos/')}#${s.id}">${esc(s.curto)}</a></li>`).join('')}</ul>
    </nav>
    <nav class="rodape__col" aria-labelledby="rod-alup4">
      <h2 id="rod-alup4">A Alup4</h2>
      <ul><li><a href="${url('/trabalhos/')}">Trabalhos</a></li><li><a href="${url('/sobre/')}">Sobre nós</a></li><li><a href="${url('/contactos/')}">Contactos</a></li></ul>
    </nav>
    <div class="rodape__col">
      <h2>Orçamentos</h2>
      <ul class="rodape__pedidos">
        <li><a href="${url('/contactos/')}"><span>${icone('orcamento')}</span>Pedir orçamento</a></li>
        <li><a href="${emailUrl()}"><span>${icone('email')}</span>${esc(MARCA.email)}</a></li>
        <li><span>${icone('pin')}</span>Oficina em ${esc(MARCA.zona)}</li>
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
const ligacaoTodos = (c, t) => `<a class="ligacao" href="${url(c)}"><span class="longo">${t}</span><span class="curto" aria-hidden="true">Ver todos</span>${icone('seta')}</a>`;
const setas = (rotulo) => `<div class="fila__setas"><button type="button" class="fila__seta" data-fila-ant aria-label="${rotulo} anteriores">${icone('setaEsq')}</button><button type="button" class="fila__seta" data-fila-seg aria-label="${rotulo} seguintes">${icone('seta')}</button></div>`;

const cartaoServico = (s) => `<li><a class="servico-cartao" href="${url('/servicos/')}#${s.id}">
  <span class="servico-cartao__foto">${foto(s.foto, { alt: s.alt, sizes: '(min-width: 1000px) 285px, (min-width: 600px) 40vw, 70vw' })}</span>
  <span class="servico-cartao__nome">${esc(s.nome)}${icone('seta')}</span>
</a></li>`;

const cartaoObra = (o, { botao = false, sizes = '(min-width: 1000px) 300px, (min-width: 600px) 40vw, 72vw' } = {}) => {
  const dentro = `<span class="obra-cartao__foto">${foto(o.fotos[0], { alt: '', sizes })}${o.video ? `<span class="obra-cartao__video">${icone('play')}Vídeo</span>` : ''}</span>
  <span class="obra-cartao__texto"><span class="obra-cartao__onde">${esc(ondeQuando(o))}</span><strong>${esc(o.titulo)}</strong></span>`;
  return botao
    ? `<button class="obra-cartao" type="button" data-abrir-obra="${o.id}" aria-haspopup="dialog">${dentro}</button>`
    : `<a class="obra-cartao" href="${url('/trabalhos/')}#obra=${o.id}">${dentro}</a>`;
};

const topoPagina = (titulo, frase, extra = '') => `<section class="pagina-topo">
  <h1>${esc(titulo)}</h1>
  <p>${esc(frase)}</p>${extra}
</section>`;

// ——— páginas ———
const OBRAS_INICIO = ['corte-termico', 'portoes-bombarral', 'gradeamentos-caldas', 'portoes-abrir', 'escadote', 'portas', 'escadas'];

function inicio() {
  const garagem = obra('garagem');
  return `
<section class="capa">
  <div class="capa__texto">
    <p class="capa__local">${icone('pin')}${esc(MARCA.zona)}</p>
    <h1>Janelas, portas e portões em alumínio e PVC, <span>feitos à medida.</span></h1>
    <p class="capa__frase">Fabricamos na nossa oficina e montamos em sua casa: caixilharia com corte térmico, portões, portas seccionadas, gradeamentos e pérgolas.</p>
    <div class="capa__botoes">
      <a class="botao botao--vermelho botao--grande" href="${url('/contactos/')}">Pedir orçamento</a>
      <a class="botao botao--linha botao--grande" href="${url('/trabalhos/')}">Ver trabalhos</a>
    </div>
    <ul class="capa__factos">${FACTOS.map((f) => `<li><span>${icone(f.icone)}</span>${esc(f.t)}</li>`).join('')}</ul>
  </div>
  <div class="capa__media">
    <figure class="capa__foto">${foto('tomar-casa', { alt: 'Moradia em Tomar com o portão seccionado verde e as janelas montados pela Alup4', sizes: '(min-width: 1000px) 460px, 56vw', prioridade: true })}<figcaption>Tomar</figcaption></figure>
    <figure class="capa__video">${video('oficina', { prioridade: true, rotulo: 'Um portão de alumínio a ser acabado na oficina da Alup4' })}<figcaption>${icone('oficina')}Na nossa oficina</figcaption></figure>
  </div>
</section>

<section class="secao" aria-labelledby="t-servicos" data-fila>
  <div class="secao__cab"><h2 id="t-servicos">O que fazemos</h2><div class="secao__acoes">${setas('Serviços')}${ligacaoTodos('/servicos/', 'Todos os serviços')}</div></div>
  <ul class="fila__lista" data-fila-lista>${SERVICOS.map(cartaoServico).join('')}</ul>
  <p class="secao__nota">${icone('rede')}Também fazemos redes mosquiteiras.</p>
</section>

<section class="secao antes-depois" aria-labelledby="t-antes">
  <div class="antes-depois__texto">
    <p class="rotulo">Antes e depois</p>
    <h2 id="t-antes">Uma porta de garagem antiga, trocada por uma porta seccionada.</h2>
    <p>A porta seccionada sobe junto ao teto e não ocupa espaço à frente nem dentro da garagem.</p>
    <a class="ligacao" href="${url('/trabalhos/')}#obra=${garagem.id}">Ver o trabalho${icone('seta')}</a>
  </div>
  <div class="antes-depois__fotos">
    <figure>${foto('garagem-antes', { alt: 'A porta de garagem antiga, de madeira verde, antes da obra', sizes: '(min-width: 1000px) 300px, 45vw' })}<figcaption>Antes</figcaption></figure>
    <figure>${foto('garagem-depois', { alt: 'A mesma garagem com a porta seccionada cinzenta nova', sizes: '(min-width: 1000px) 300px, 45vw' })}<figcaption>Depois</figcaption></figure>
  </div>
</section>

<section class="secao" aria-labelledby="t-trabalhos" data-fila>
  <div class="secao__cab"><h2 id="t-trabalhos">Trabalhos recentes</h2><div class="secao__acoes">${setas('Trabalhos')}${ligacaoTodos('/trabalhos/', 'Todos os trabalhos')}</div></div>
  <ul class="fila__lista" data-fila-lista>${OBRAS_INICIO.map(obra).map((o) => `<li>${cartaoObra(o)}</li>`).join('')}</ul>
</section>`;
}

function servicos() {
  const blocos = SERVICOS.map((s, i) => `<section class="servico-bloco${i % 2 ? ' servico-bloco--inverso' : ''}" id="${s.id}" aria-labelledby="t-${s.id}">
  <div class="servico-bloco__media">
    <figure class="servico-bloco__foto">${foto(s.foto, { alt: s.alt, sizes: '(min-width: 1000px) 520px, 92vw' })}</figure>
  </div>
  <div class="servico-bloco__texto">
    <h2 id="t-${s.id}">${esc(s.nome)}</h2>
    <p class="servico-bloco__frase">${esc(s.frase)}</p>
    <p>${esc(s.texto)}</p>
    ${s.fotos.length ? `<ul class="servico-bloco__mini">${s.fotos.slice(0, 3).map((f) => `<li>${foto(f, { alt: '', sizes: '120px' })}</li>`).join('')}</ul>` : ''}
    <a class="botao botao--linha" href="${url('/contactos/')}#servico=${s.id}">Pedir orçamento</a>
  </div>
</section>`).join('\n');
  return `${topoPagina('Serviços', 'Tudo em alumínio e PVC, feito à medida na nossa oficina e montado por nós.')}
<div class="servicos-lista">${blocos}</div>
<p class="servicos-extra">${icone('rede')}<span>Também fazemos <strong>redes mosquiteiras</strong>, à medida das janelas e das portas.</span></p>`;
}

function trabalhos() {
  const filtros = `<div class="filtros" role="group" aria-label="Mostrar trabalhos de">
  <button type="button" data-filtro="" aria-pressed="true">Todos</button>
  ${FILTROS.map((f) => `<button type="button" data-filtro="${f.id}" aria-pressed="false">${esc(f.nome)}</button>`).join('')}
</div>`;
  return `${topoPagina('Trabalhos', 'Algumas obras que fabricámos e montámos. Toque num trabalho para ver as fotografias.', filtros)}
<ul class="obras-grelha" data-obras>${OBRAS.map((o) => `<li data-tags="${o.servicos.join(' ')}">${cartaoObra(o, { botao: true, sizes: '(min-width: 1100px) 240px, 46vw' })}</li>`).join('')}</ul>
<p class="obras-vazio" data-obras-vazio hidden>Ainda não há trabalhos destes aqui.</p>
${templatesObras()}
${janelaObra()}`;
}

function sobre() {
  return `${topoPagina(SOBRE.titulo, SOBRE.frase)}
<section class="sobre">
  <figure class="sobre__foto">${video('soldadura', { rotulo: 'A soldar o escadote de alumínio na oficina' })}</figure>
  <div class="sobre__texto">
    ${SOBRE.texto.map((t) => `<p>${esc(t)}</p>`).join('')}
    <ul class="sobre__factos">${SOBRE.factos.map((f) => `<li><strong>${esc(f.t)}</strong><span>${esc(f.d)}</span></li>`).join('')}</ul>
    <p class="sobre__onde">${esc(SOBRE.onde)}</p>
    ${oficinaHtml('oficina')}
  </div>
</section>`;
}

function contactos() {
  return `${topoPagina(CONTACTOS.titulo, CONTACTOS.frase)}
<section class="contactos">
  <div class="contactos__form">${formOrcamento()}</div>
  <aside class="contactos__lado" aria-label="Outras formas de contacto">
    <h2>Prefere escrever-nos?</h2>
    <div class="canais">${CANAIS().map((c) => canalHtml(c, 'canal')).join('')}</div>
    ${oficinaHtml('oficina')}
  </aside>
</section>
${identificacaoLinha()}`;
}

const legal = (L) => `${topoPagina(L.titulo, L.frase)}
<article class="legal">${L.html()}</article>`;

function erro() {
  return `<section class="erro">
  <h1>${esc(ERRO.titulo)}</h1>
  <p>${esc(ERRO.frase)}</p>
  <div class="capa__botoes"><a class="botao botao--vermelho botao--grande" href="${url('/')}">Ir para o início</a><a class="botao botao--linha botao--grande" href="${url('/trabalhos/')}">Ver trabalhos</a></div>
</section>`;
}

export const variante = {
  nome: 'Perfil',
  tema: '#ffffff',
  fontes: ['schibsted-grotesk.woff2'],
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

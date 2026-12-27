// O conteúdo que as três propostas partilham (cada uma arruma-o à sua maneira): os textos da marca, o pedido de
// orçamento por email, a galeria de cada trabalho e as páginas legais. Tudo vem do Instagram e do Facebook da Alup4 e
// do registo da empresa (fontes em content/*.json). A identificação NÃO vai no rodapé: Contactos, Termos e Privacidade.
import { ralHtml, destinatariosHtml, frasePaginaMeta, DIREITOS, CNPD_URL, LIVRO_URL, notaChamada } from '../legal-comum/index.mjs';
import {
  MARCA, SERVICOS, OBRAS, esc, url, emailUrl, instagramUrl, mensagemInstagramUrl, facebookUrl, mapaUrl, FORA, telUrl,
  icone, foto, video, servico, ondeQuando, altObra, nomesServicos, quandoLongo,
} from './util.mjs';

const e = MARCA.empresa;
const o = MARCA.oficina;

// ——— factos curtos (cada proposta escolhe onde os põe, uma vez só) ———
export const FACTOS = [
  { id: 'oficina', icone: 'oficina', t: 'Fabrico próprio', d: 'Na nossa oficina em Figueiros, no Cadaval.' },
  { id: 'materiais', icone: 'janela', t: 'Alumínio e PVC', d: 'Com ou sem corte térmico, à medida de cada vão.' },
  { id: 'orcamento', icone: 'orcamento', t: 'Orçamento sem compromisso', d: 'Peça-o por email ou por mensagem.' },
];

export const SOBRE = {
  titulo: 'Sobre nós',
  frase: 'Caixilharia de alumínio e PVC, com oficina em Figueiros, no Cadaval.',
  // o texto do Paulo (Direct, 8 dez 2026: «gostava de colocar la isto»), na versão curta que o Renato escolheu a 9 dez:
  // só frases dele, sem o 3.º parágrafo («… há quase três décadas» repetia os 28 anos)
  texto: [
    'Com 28 anos de experiência no setor da caixilharia em alumínio, construímos a nossa reputação com base na qualidade do nosso trabalho, no rigor técnico e no compromisso com cada cliente.',
    'Trabalhamos com dedicação e atenção ao detalhe em cada projeto, garantindo soluções duráveis e acabamentos de excelência.',
  ],
  // (sem «Oficina própria, em Figueiros, no Cadaval»: o cartão da oficina, logo abaixo, diz o mesmo com a morada)
  factos: [
    { t: 'Alumínio e PVC', d: 'com ou sem corte térmico', icone: 'janela' },
    { t: 'Fabrico e montagem', d: 'do corte ao último acabamento', icone: 'regua' },
  ],
  onde: 'Já montámos em Tomar, nas Caldas da Rainha e no Bombarral, entre outros sítios.',
};

export const CONTACTOS = {
  titulo: 'Pedir orçamento',
  frase: 'Diga-nos o que precisa e onde é a obra. Respondemos com um orçamento sem compromisso.',
};

/** Os canais de contacto (a Alup4 não tem telefone público: email, Instagram e Facebook). */
/** A nota que a lei pede junto do número (DL 59/2021): «(Chamada para a rede móvel nacional)», mais pequena. */
export const NOTA_CHAMADA = `<span class="chamada">(${notaChamada(MARCA.telefone)})</span>`;

export const CANAIS = () => [
  { id: 'telefone', icone: 'telefone', t: 'Telefone', d: MARCA.telefone, nota: NOTA_CHAMADA, href: telUrl() },
  { id: 'email', icone: 'email', t: 'Email', d: MARCA.email, href: emailUrl() },
  { id: 'instagram', icone: 'instagram', t: 'Instagram', d: 'Enviar uma mensagem a @' + MARCA.instagram, href: mensagemInstagramUrl(), externo: true },
  { id: 'facebook', icone: 'facebook', t: 'Facebook', d: 'Alup4', href: facebookUrl(), externo: true },
];

export const canalHtml = (c, classe) => `<a class="${classe}" href="${esc(c.href)}"${c.externo ? FORA : ''}>
  <span class="${classe}__icone">${icone(c.icone)}</span>
  <span class="${classe}__texto"><strong>${esc(c.t)}</strong><span>${esc(c.d)}${c.nota ? ' ' + c.nota : ''}</span></span>
  ${icone(c.externo ? 'setaCanto' : 'seta', `icone ${classe}__seta`)}
</a>`;

/** A oficina: morada e a ligação para o mapa (numa página do Google Maps, sem mapa de terceiros no site). */
export const oficinaHtml = (classe = 'oficina') => `<div class="${classe}">
  <p class="${classe}__rotulo">${icone('pin')}A oficina</p>
  <address class="${classe}__morada">${esc(o.morada)}<br>${esc(o.codigo)}, ${esc(o.concelho)}</address>
  <a class="${classe}__mapa" href="${esc(mapaUrl())}"${FORA}>Como chegar ${icone('setaCanto')}</a>
</div>`;

/** A linha discreta com quem é a empresa (a lei pede acesso fácil; o rodapé não a leva). */
export const identificacaoLinha = () => `<p class="identificacao-linha">${esc(e.nome)}&nbsp;· NIPC&nbsp;${esc(e.nif)}&nbsp;· Sede: ${esc(e.morada)}</p>`;

export const identificacao = () => `<ul class="identificacao">
  <li><span>Empresa</span> ${esc(e.nome)} (sociedade por quotas)</li>
  <li><span>NIPC</span> ${esc(e.nif)}, também o número de matrícula no registo comercial</li>
  <li><span>Sede</span> ${esc(e.morada)}</li>
  <li><span>Telefone</span> <a href="${telUrl()}">${esc(MARCA.telefone)}</a> ${NOTA_CHAMADA}</li>
  <li><span>Email</span> <a href="mailto:${esc(MARCA.email)}">${esc(MARCA.email)}</a></li>
</ul>`;

// ——— o pedido de orçamento (o site.js escreve o email e abre-o; nada fica guardado no site) ———
export function formOrcamento({ classe = 'orcamento', titulo = 'O que precisa?' } = {}) {
  const chips = SERVICOS.map((s) => `<label class="${classe}__chip"><input type="checkbox" name="servico" value="${esc(s.id)}" data-nome="${esc(s.curto)}"><span>${esc(s.curto)}</span></label>`).join('')
    + `<label class="${classe}__chip"><input type="checkbox" name="servico" value="redes-mosquiteiras" data-nome="Redes mosquiteiras"><span>Redes mosquiteiras</span></label>`;
  // Sem action: um formulário que vai para mailto: numa página https conta como «mixed content» (o Chrome desliga-lhe o
  // preenchimento automático e o Lighthouse marca-o). O site.js escreve o email e abre-o; method="dialog" fora de um
  // <dialog> não envia nada, por isso sem JavaScript os dados não saem do telemóvel (o email e o telefone estão logo acima).
  return `<form class="${classe}" data-orcamento data-email="${esc(MARCA.email)}" method="dialog" novalidate>
  <fieldset class="${classe}__grupo">
    <legend class="${classe}__rotulo">${esc(titulo)}</legend>
    <div class="${classe}__chips">${chips}</div>
  </fieldset>
  <div class="${classe}__campos">
    <label class="${classe}__campo"><span class="${classe}__rotulo">Onde é a obra?</span><input name="local" type="text" autocomplete="address-level2" placeholder="Ex.: Cadaval" maxlength="80"></label>
    <label class="${classe}__campo"><span class="${classe}__rotulo">O seu nome</span><input name="nome" type="text" autocomplete="name" maxlength="80"></label>
  </div>
  <label class="${classe}__campo"><span class="${classe}__rotulo">Telefone para lhe ligarmos <em>(opcional)</em></span><input name="telefone" type="tel" autocomplete="tel" inputmode="tel" maxlength="20"></label>
  <label class="${classe}__campo"><span class="${classe}__rotulo">Medidas e pormenores</span><textarea name="descricao" rows="4" maxlength="900" placeholder="Ex.: 2 janelas de correr de 1,20 x 1,00 m, em antracite, com corte térmico"></textarea></label>
  <div class="${classe}__fim">
    <button class="${classe}__enviar" type="submit">${icone('email')}<span>Enviar o pedido por email</span></button>
    <p class="${classe}__nota">Abre o seu email com o pedido escrito, para juntar fotografias antes de enviar.</p>
  </div>
</form>`;
}

// ——— a galeria de cada trabalho (abre numa janela; o site.js copia o <template>) ———
export function templatesObras({ classe = 'galeria' } = {}) {
  return OBRAS.map((ob) => {
    // cada fotografia abre-se no visor, em ecrã inteiro (com as outras da obra para deslizar)
    const fotos = ob.fotos.map((n, i) => `<figure class="${classe}__foto${ob.antes === n ? ` ${classe}__foto--antes` : ''}" data-visor-abrir>
      ${foto(n, { alt: altObra(ob, n, i), sizes: '(min-width: 900px) 56vw, 92vw', atributos: 'data-visor-foto' })}${botaoAmpliar()}
      ${ob.antes === n ? '<figcaption>Antes</figcaption>' : i === 0 && ob.antes ? '<figcaption>Depois</figcaption>' : ''}
    </figure>`).join('');
    const vid = ob.video ? `<figure class="${classe}__foto ${classe}__foto--video">${video(ob.video, { rotulo: `${ob.titulo} em vídeo` })}</figure>` : '';
    const servs = ob.servicos.map((id) => `<li>${esc(servico(id).curto)}</li>`).join('');
    return `<template id="obra-${ob.id}">
  <div class="${classe}" data-galeria data-visor-grupo>
    <div class="${classe}__fotos">${vid}${fotos}</div>
    <div class="${classe}__texto">
      ${ob.local || ob.data ? `<p class="${classe}__onde">${esc(ondeQuando(ob))}</p>` : ''}
      <h2 class="${classe}__titulo" id="obra-${ob.id}-titulo">${esc(ob.titulo)}</h2>
      <p>${esc(ob.texto)}</p>
      <ul class="${classe}__servicos">${servs}</ul>
      <a class="${classe}__acao" href="${url('/contactos/')}#servico=${esc(ob.servicos[0])}">Pedir um orçamento parecido ${icone('seta')}</a>
    </div>
  </div>
</template>`;
  }).join('\n');
}

/** O visor (um por página): as fotografias inteiras em ecrã inteiro, a deslizar com o dedo, as setas ou o teclado.
 *  Abre-se pelo [data-visor-abrir] (o site.js junta as img[data-visor-foto] do [data-visor-grupo] à volta, ou as do
 *  <template data-visor-fotos> dele) e começa na fotografia tocada ou na que está à vista. O X em cima; em baixo, uma
 *  cápsula com as setas e o «2 / 4» (só quando há mais do que uma). */
export const visorHtml = () => `<dialog class="visor" data-visor aria-label="Fotografias" tabindex="-1">
  <div class="visor__fila" data-visor-fila tabindex="-1"></div>
  <button class="visor__fechar" type="button" data-visor-fechar aria-label="Fechar">${icone('fechar')}</button>
  <div class="visor__barra">
    <button class="visor__seta" type="button" data-visor-ant aria-label="Fotografia anterior">${icone('setaEsq')}</button>
    <p class="visor__conta" data-visor-conta aria-live="polite"></p>
    <button class="visor__seta" type="button" data-visor-seg aria-label="Fotografia seguinte">${icone('seta')}</button>
  </div>
</dialog>`;

/** O botão redondo no canto de uma fotografia cortada: abre-a inteira no visor. */
export const botaoAmpliar = () => `<button class="ampliar" type="button" aria-label="Ver a fotografia em grande">${icone('ampliar')}</button>`;

/** A janela onde os trabalhos se abrem (uma por página). */
export const janelaObra = (classe = 'janela') => `<dialog class="${classe}" data-janela aria-label="Trabalho" tabindex="-1">
  <button class="${classe}__fechar" type="button" data-fechar aria-label="Fechar">${icone('fechar')}</button>
  <div class="${classe}__corpo" data-janela-corpo></div>
</dialog>`;

// ——— páginas legais (iguais nas três; noindex e fora do mapa do site) ———
export const TERMOS = {
  titulo: 'Termos e condições',
  frase: 'As condições dos orçamentos e dos trabalhos da Alup4.',
  html: () => `
<h2>1. Quem somos</h2>
${identificacao()}
<h2>2. Orçamentos</h2>
<p>Os orçamentos são gratuitos e sem compromisso. <span class="sem-quebra">Fazemo-los</span> a partir das medidas e das fotografias que nos envia, ou depois de vermos o local. Cada orçamento descreve o trabalho, os materiais, o prazo e o preço com IVA, e as condições de pagamento.</p>
<h2>3. Fabrico e montagem</h2>
<p>Os trabalhos são feitos à medida na nossa oficina e montados por nós. O que mudar depois do orçamento aceite (medidas, materiais, cores ou trabalhos a mais) fica combinado por escrito, com o preço, antes de ser feito.</p>
<h2>4. Litígios e reclamações</h2>
${ralHtml({ ambito: 'nacional' })}
<p>Pode também usar o <a href="${LIVRO_URL}"${FORA}>Livro de Reclamações Eletrónico</a>.</p>`,
};

export const PRIVACIDADE = {
  titulo: 'Política de privacidade',
  frase: 'Que dados tratamos, para quê, e os seus direitos.',
  html: () => `
<h2>Quem trata os dados</h2>
${identificacao()}
<h2>Que dados e para quê</h2>
<ul>
  <li><strong>Pedidos de orçamento e mensagens:</strong> o nome, o contacto, o local da obra, as medidas, as fotografias e o que nos diz ao telefone ou nos escreve por email, no Instagram ou no Facebook, para responder e fazer o orçamento (diligências pré-contratuais). Guardamos estas mensagens enquanto fizerem falta para isso.</li>
  <li><strong>Trabalhos:</strong> o nome, a morada da obra, o contacto e o NIF, para fazer o trabalho e passar as faturas (execução do contrato e obrigações fiscais). As faturas guardam-se 10 anos, como a lei fiscal obriga.</li>
  <li><strong>Este site</strong> não usa cookies. Para saber quantas visitas tem, contamos as páginas vistas no próprio site, sem guardar nada no seu browser nem o endereço IP: só a página, de onde veio a visita (por exemplo, do Google) e o país (interesse legítimo). O formulário do orçamento não guarda nada: só escreve o email e <span class="sem-quebra">abre-o</span> no seu programa de email, onde decide se o envia.</li>
</ul>
<h2>A quem os damos</h2>
${destinatariosHtml({ alojamento: 'cloudflare', dns: 'cloudflare', email: 'microsoft', instagram: true, facebookPage: true, manutencao: { nome: 'R-Digital' } }, { formato: 'lista' })}
<p>${esc(frasePaginaMeta({ facebook: true, instagram: true }))}</p>
<h2>Os seus direitos</h2>
<div class="direitos">
<p>Pode exercer os seus direitos por email (<a href="mailto:${esc(MARCA.email)}">${esc(MARCA.email)}</a>) ou pelo telefone <a href="${telUrl()}">${esc(MARCA.telefone)}</a> ${NOTA_CHAMADA}. Respondemos no prazo de um mês (RGPD, art. 12.º, n.º 3).</p>
<ul>${DIREITOS.map((d) => `<li><strong>${esc(d.nome)}</strong>: ${esc(d.descricao)}</li>`).join('')}</ul>
<p>Se achar que o tratamento não cumpre a lei, pode reclamar à Comissão Nacional de Proteção de Dados: <a href="${CNPD_URL}"${FORA}>cnpd.pt</a>.</p>
</div>`,
};

export const ERRO = {
  titulo: 'Esta página não existe.',
  frase: 'Pode ter mudado de sítio. Volte ao início ou veja os nossos trabalhos.',
};

/** Os filtros da página dos trabalhos (só os serviços que têm trabalhos). */
export const FILTROS = SERVICOS.filter((s) => OBRAS.some((ob) => ob.servicos.includes(s.id))).map((s) => ({ id: s.id, nome: s.curto }));

export { SERVICOS, OBRAS, nomesServicos, quandoLongo };

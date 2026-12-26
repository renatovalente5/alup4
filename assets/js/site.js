/* Alup4 — o pouco de JavaScript que as três propostas partilham (tudo funciona sem ele, menos o formulário,
   que sem JavaScript abre o email com o assunto «Pedido de orçamento»). */
/* As visitas do site: a página e de onde se veio, sem cookies nem nada guardado no browser. Recarregar ou voltar atrás não é outra visita. */
try { if (!navigator.webdriver) navigator.sendBeacon('/visita', JSON.stringify({ c: location.pathname, o: /^(reload|back_forward)$/.test((performance.getEntriesByType('navigation')[0] || {}).type) ? location.hostname : document.referrer ? new URL(document.referrer).hostname : '' })); } catch (e) { /* contar nunca estraga a página */ }

(function () {
  'use strict';
  var doc = document, html = doc.documentElement;
  var menosMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };

  /* ——— menu do telemóvel ——— */
  var botaoMenu = $('[data-menu-botao]'), menu = $('[data-menu]');
  function fecharMenu(devolverFoco) {
    if (!menu || menu.hidden) return;
    menu.hidden = true; botaoMenu.setAttribute('aria-expanded', 'false'); html.classList.remove('menu-aberto');
    if (devolverFoco) botaoMenu.focus();
  }
  if (botaoMenu && menu) {
    botaoMenu.addEventListener('click', function () {
      if (menu.hidden) {
        menu.hidden = false; botaoMenu.setAttribute('aria-expanded', 'true'); html.classList.add('menu-aberto');
        var primeiro = $('a, button', menu); if (primeiro) primeiro.focus();
      } else fecharMenu(true);
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') fecharMenu(true); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { fecharMenu(false); }); });
    $$('[data-menu-fechar]').forEach(function (b) { b.addEventListener('click', function () { fecharMenu(true); }); });
    menu.addEventListener('focusout', function (e) {
      var para = e.relatedTarget;
      if (!menu.hidden && para && !menu.contains(para) && para !== botaoMenu) fecharMenu(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1000) fecharMenu(false); });
  }

  /* ——— cabeçalho: muda quando se desce ——— */
  var cab = $('[data-cabecalho]');
  function estadoCabecalho() { if (cab) cab.classList.toggle('rolado', window.scrollY > 8); }

  /* ——— filas que deslizam (setas no computador; o dedo no telemóvel) ——— */
  $$('[data-fila]').forEach(function (fila) {
    var lista = $('[data-fila-lista]', fila), ant = $('[data-fila-ant]', fila), seg = $('[data-fila-seg]', fila);
    if (!lista) return;
    function passo() {
      var li = lista.querySelector('li'); if (!li) return lista.clientWidth * 0.85;
      var gap = parseFloat(getComputedStyle(lista).columnGap) || 0, w = li.getBoundingClientRect().width + gap;
      return Math.max(1, Math.floor((lista.clientWidth + gap) / w)) * w;
    }
    function atualizar() {
      var max = lista.scrollWidth - lista.clientWidth - 2;
      fila.classList.toggle('fila--sem-setas', max <= 0);
      if (ant) ant.disabled = lista.scrollLeft <= 2;
      if (seg) seg.disabled = lista.scrollLeft >= max;
    }
    if (ant) ant.addEventListener('click', function () { lista.scrollBy({ left: -passo(), behavior: menosMovimento ? 'auto' : 'smooth' }); });
    if (seg) seg.addEventListener('click', function () { lista.scrollBy({ left: passo(), behavior: menosMovimento ? 'auto' : 'smooth' }); });
    lista.addEventListener('scroll', atualizar, { passive: true });
    window.addEventListener('resize', atualizar);
    atualizar();
  });

  /* ——— separadores que mudam no sítio (a página fica onde está) ——— */
  $$('[data-separadores]').forEach(function (grupo) {
    var botoes = $$('[data-separador]', grupo);
    botoes.forEach(function (b) {
      b.addEventListener('click', function () {
        var alvo = b.getAttribute('data-separador');
        botoes.forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); x.tabIndex = x === b ? 0 : -1; });
        $$('[data-painel]', grupo).forEach(function (p) { p.hidden = p.getAttribute('data-painel') !== alvo; });
        $$('[data-painel="' + alvo + '"] video[data-video]', grupo).forEach(function (v) { if (!menosMovimento) tocar(v); });
      });
      b.addEventListener('keydown', function (e) {
        var i = botoes.indexOf(b), n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -2;
        if (n === -2) return;
        e.preventDefault(); var x = botoes[(n + botoes.length) % botoes.length]; x.focus(); x.click();
      });
    });
  });

  /* ——— fotografias dos serviços: a miniatura que se toca passa para a fotografia grande ———
     A nova carrega e descodifica primeiro (com o srcset da miniatura e o sizes da grande); só então entra, por baixo
     da que lá estava, que desvanece e sai. A fotografia principal volta com o enquadramento dela (o do CSS); as
     outras vão ao centro. Se a grande ficou quase toda fora do ecrã (no telemóvel), a página sobe até ela. */
  $$('[data-fotos]').forEach(function (cartao) {
    var grande = $('[data-fotos-grande]', cartao), minis = $$('[data-fotos-mini]', cartao), pedida = null;
    if (!grande || !minis.length) return;
    minis.forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-current') === 'true') return;
        minis.forEach(function (x) { if (x === b) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
        var mini = $('img', b), atual = $('img:not(.sai)', grande);
        var nova = new Image();
        nova.decoding = 'async';
        nova.sizes = atual.getAttribute('sizes');
        nova.srcset = mini.getAttribute('srcset');
        nova.src = mini.getAttribute('src');
        nova.width = +mini.getAttribute('width'); nova.height = +mini.getAttribute('height');
        nova.alt = mini.alt;
        if (!b.hasAttribute('data-principal')) nova.style.objectPosition = '50% 50%';
        pedida = nova;
        (nova.decode ? nova.decode() : Promise.resolve()).catch(function () {}).then(function () {
          if (pedida !== nova) return; // entretanto tocou-se noutra
          $$('img.sai', grande).forEach(function (x) { x.remove(); });
          var velha = $('img', grande);
          grande.insertBefore(nova, velha);
          if (menosMovimento) velha.remove();
          else {
            velha.classList.add('sai'); velha.alt = ''; velha.setAttribute('aria-hidden', 'true');
            void velha.offsetWidth; // a transição parte da opacidade inteira
            velha.style.opacity = '0';
            var tirar = function () { if (velha.parentNode) velha.remove(); };
            velha.addEventListener('transitionend', tirar); setTimeout(tirar, 700);
          }
          var r = grande.getBoundingClientRect(), topo = 84; // a cápsula do cabeçalho acaba aos 76 px
          var vista = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, topo);
          if (vista < r.height * 0.6) grande.scrollIntoView({ block: 'nearest', behavior: menosMovimento ? 'auto' : 'smooth' });
        });
      });
    });
  });

  /* ——— filtros dos trabalhos (mudam só a lista, a página fica onde está) ——— */
  var listaObras = $('[data-obras]');
  if (listaObras) {
    var botoes = $$('[data-filtro]'), vazio = $('[data-obras-vazio]');
    botoes.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filtro'), n = 0;
        botoes.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('li[data-tags]', listaObras).forEach(function (li) {
          var mostra = !f || (' ' + li.getAttribute('data-tags') + ' ').indexOf(' ' + f + ' ') >= 0;
          li.hidden = !mostra; if (mostra) n++;
        });
        if (vazio) vazio.hidden = n > 0;
      });
    });
  }

  /* ——— vídeos: correm só à vista, e nunca com «menos movimento» ——— */
  var videos = $$('video[data-video]');
  function tocar(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  if (!menosMovimento && 'IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting && en.intersectionRatio >= 0.25) { if (v.preload !== 'auto') v.preload = 'auto'; tocar(v); }
        else v.pause();
      });
    }, { threshold: [0, 0.25, 0.6] });
    videos.forEach(function (v) { obs.observe(v); });
  }

  /* ——— a janela de cada trabalho ——— */
  var janela = $('[data-janela]'), corpo = $('[data-janela-corpo]'), origem = null;
  function abrirObra(id, botao) {
    var t = doc.getElementById('obra-' + id);
    if (!janela || !t || !janela.showModal) return false;
    corpo.innerHTML = ''; corpo.appendChild(t.content.cloneNode(true));
    var tit = corpo.querySelector('[id$="-titulo"]'); if (tit) janela.setAttribute('aria-labelledby', tit.id);
    origem = botao || null;
    janela.showModal(); html.classList.add('janela-aberta');
    janela.focus({ preventScroll: true });
    corpo.scrollTop = 0;
    $$('video[data-video]', corpo).forEach(function (v) { v.preload = 'auto'; if (!menosMovimento) tocar(v); else v.controls = true; });
    if (history.replaceState) history.replaceState(null, '', '#obra=' + id);
    return true;
  }
  if (janela) {
    janela.addEventListener('close', function () {
      html.classList.remove('janela-aberta');
      $$('video', corpo).forEach(function (v) { v.pause(); });
      if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
      if (origem) origem.focus();
    });
    janela.addEventListener('click', function (e) { if (e.target === janela) janela.close(); });
    $$('[data-fechar]', janela).forEach(function (b) { b.addEventListener('click', function () { janela.close(); }); });
    $$('[data-abrir-obra]').forEach(function (b) {
      b.addEventListener('click', function () { abrirObra(b.getAttribute('data-abrir-obra'), b); });
    });
    var m = /^#obra=([\w-]+)$/.exec(location.hash);
    if (m) { var b0 = $('[data-abrir-obra="' + m[1] + '"]'); if (b0) b0.scrollIntoView({ block: 'center' }); abrirObra(m[1], b0); }
  }

  /* ——— o visor: as fotografias inteiras, em ecrã inteiro ———
     Abre-se ao tocar numa fotografia com [data-visor-abrir] (ou no botão redondo do canto dela). As fotografias são as
     img[data-visor-foto] do [data-visor-grupo] à volta (ou as do <template data-visor-fotos> dele, no início) e começa-se
     na tocada ou, nos serviços, na que as miniaturas têm à vista. A fila encaixa uma a uma: o dedo desliza-a, e as
     setas e as teclas ← → também. Fecha no X, com Esc, com o «voltar» do Android ou a tocar à volta da fotografia; nos
     serviços, a fotografia grande fica a última que se viu. Carrega-se só a que está à vista e as do lado. */
  var visor = $('[data-visor]');
  if (visor && visor.showModal) {
    var vFila = $('[data-visor-fila]', visor), vConta = $('[data-visor-conta]', visor);
    var vAnt = $('[data-visor-ant]', visor), vSeg = $('[data-visor-seg]', visor);
    var vAtual = -1, vAlvo = 0, vTotal = 0, vGrupo = null, vOrigem = null, vRaf = 0;

    var vTamanhos = function () { // o «sizes» de cada uma: a largura com que vai ficar no espaço dela
      var it = vFila.firstElementChild; if (!it) return;
      var cs = getComputedStyle(it);
      var lw = it.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var lh = it.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      $$('img', vFila).forEach(function (im) {
        im.sizes = Math.max(1, Math.ceil(Math.min(lw, lh * im.getAttribute('width') / im.getAttribute('height')))) + 'px';
      });
    };
    var vMarcar = function (i) {
      if (i === vAtual) return;
      vAtual = i;
      vConta.innerHTML = '<span aria-hidden="true">' + (i + 1) + ' / ' + vTotal + '</span><span class="sr">Fotografia ' + (i + 1) + ' de ' + vTotal + '</span>';
      vAnt.setAttribute('aria-disabled', String(i === 0));
      vSeg.setAttribute('aria-disabled', String(i === vTotal - 1));
      $$('img', vFila).forEach(function (im, k) { if (Math.abs(k - i) <= 1 && im.loading !== 'eager') im.loading = 'eager'; });
    };
    var vIr = function (i, suave) {
      vAlvo = Math.max(0, Math.min(vTotal - 1, i));
      vFila.scrollTo({ left: vAlvo * vFila.clientWidth, behavior: suave && !menosMovimento ? 'smooth' : 'auto' });
    };

    var abrirVisor = function (fig) {
      if (visor.open) return;
      var grupo = fig.closest('[data-visor-grupo]') || fig, molde = $('template[data-visor-fotos]', grupo);
      var fontes = $$('img[data-visor-foto]', molde ? molde.content : grupo);
      if (!fontes.length) return;
      var inicio = fontes.indexOf($('img[data-visor-foto]', fig) || $('[aria-current="true"] img[data-visor-foto]', grupo));
      if (inicio < 0) inicio = 0;
      vGrupo = grupo; vOrigem = $('.ampliar', fig) || doc.activeElement; vTotal = fontes.length; vAtual = -1;
      // a que se tocou já está carregada na página: fica de fundo até chegar a grande (sem o retângulo vazio)
      var vista = $('img:not(.sai)', fig);
      if (!vista || vista.getAttribute('srcset') !== fontes[inicio].getAttribute('srcset')) vista = null;
      vFila.innerHTML = '';
      fontes.forEach(function (f, k) {
        var it = doc.createElement('div'), im = new Image();
        it.className = 'visor__item';
        im.width = +f.getAttribute('width'); im.height = +f.getAttribute('height');
        im.style.setProperty('--r', String(im.width / im.height));
        im.alt = f.getAttribute('alt') || '';
        im.decoding = 'async';
        im.loading = Math.abs(k - inicio) <= 1 ? 'eager' : 'lazy';
        var ja = (k === inicio && vista && vista.currentSrc) || f.currentSrc;
        if (ja) im.style.backgroundImage = 'url("' + ja + '")';
        it.appendChild(im); vFila.appendChild(it);
      });
      visor.classList.toggle('visor--um', vTotal === 1);
      visor.showModal(); html.classList.add('visor-aberto');
      visor.focus({ preventScroll: true }); // o foco no próprio visor: as teclas ← → andam e o X só ganha o anel com o Tab
      vTamanhos(); // já com o visor aberto (mede-se o espaço); o srcset e o src só depois, para irem com o «sizes» certo
      $$('img', vFila).forEach(function (im, k) { im.srcset = fontes[k].getAttribute('srcset'); im.src = fontes[k].getAttribute('src'); });
      vIr(inicio, false); vMarcar(inicio);
    };

    doc.addEventListener('click', function (e) {
      var fig = e.target.closest && e.target.closest('[data-visor-abrir]');
      if (fig) abrirVisor(fig);
    });
    vFila.addEventListener('scroll', function () {
      if (vRaf) return;
      vRaf = requestAnimationFrame(function () {
        vRaf = 0;
        var w = vFila.clientWidth; if (!w || !vTotal) return;
        vMarcar(Math.max(0, Math.min(vTotal - 1, Math.round(vFila.scrollLeft / w))));
        if (Math.abs(vFila.scrollLeft - vAtual * w) < 2) vAlvo = vAtual; // parou: o dedo pode ter mudado de fotografia
      });
    }, { passive: true });
    vAnt.addEventListener('click', function () { vIr(vAlvo - 1, true); });
    vSeg.addEventListener('click', function () { vIr(vAlvo + 1, true); });
    visor.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: vAlvo - 1, ArrowRight: vAlvo + 1, Home: 0, End: vTotal - 1 }[e.key];
      if (k === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault(); vIr(k, true);
    });
    $('[data-visor-fechar]', visor).addEventListener('click', function () { visor.close(); });
    visor.addEventListener('click', function (e) { // à volta da fotografia (não nela nem nos botões)
      if (e.target === visor || e.target === vFila || e.target.classList.contains('visor__item')) visor.close();
    });
    window.addEventListener('resize', function () {
      if (!visor.open) return;
      vTamanhos(); vFila.scrollTo({ left: vAtual * vFila.clientWidth, behavior: 'auto' }); vAlvo = vAtual;
    });
    visor.addEventListener('close', function () {
      html.classList.remove('visor-aberto');
      var minis = vGrupo ? $$('[data-fotos-mini]', vGrupo) : [];
      if (minis[vAtual] && minis[vAtual].getAttribute('aria-current') !== 'true') minis[vAtual].click();
      vFila.innerHTML = ''; vTotal = 0; vAtual = -1;
      if (vOrigem && vOrigem.isConnected && vOrigem.focus) vOrigem.focus({ preventScroll: true });
      vGrupo = vOrigem = null;
    });
  }

  /* ——— o pedido de orçamento: escreve o email e abre-o (nada fica guardado no site) ——— */
  var form = $('[data-orcamento]');
  if (form) {
    var email = form.getAttribute('data-email');
    var m2 = /^#servico=([\w-]+)$/.exec(location.hash);
    if (m2) {
      var c = form.querySelector('input[name="servico"][value="' + m2[1] + '"]');
      if (c) { c.checked = true; setTimeout(function () { form.scrollIntoView({ block: 'start' }); }, 0); }
    }
    var aviso = doc.createElement('p'); aviso.className = 'orcamento__aviso'; aviso.setAttribute('role', 'alert'); aviso.hidden = true;
    var fimForm = form.querySelector('[class$="__fim"]'), nota = form.querySelector('[class$="__nota"]');
    if (nota) nota.setAttribute('aria-live', 'polite');
    if (fimForm) fimForm.insertBefore(aviso, fimForm.firstChild); else form.appendChild(aviso);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var servs = $$('input[name="servico"]:checked', form).map(function (i) { return i.getAttribute('data-nome'); });
      var local = form.local.value.trim(), nome = form.nome.value.trim(), tel = form.telefone.value.trim(), desc = form.descricao.value.trim();
      if (!servs.length && !desc) {
        aviso.textContent = 'Escolha o que precisa ou escreva as medidas e os pormenores.'; aviso.hidden = false;
        var p = form.querySelector('input[name="servico"]'); if (p) p.focus(); return;
      }
      aviso.hidden = true;
      var linhas = ['Olá! Gostava de pedir um orçamento.', ''];
      if (servs.length) linhas.push('• Trabalho: ' + servs.join(', '));
      if (local) linhas.push('• Local da obra: ' + local);
      if (desc) linhas.push('• Medidas e pormenores: ' + desc);
      if (tel) linhas.push('• Telefone: ' + tel);
      if (nome) linhas.push('', 'Obrigado,', nome);
      var assunto = 'Pedido de orçamento' + (servs.length ? ' — ' + servs.join(', ') : '');
      var destino = 'mailto:' + email + '?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(linhas.join('\n'));
      (window.__abrirEmail || function (u) { location.href = u; })(destino); // o gancho só existe nas provas
      // sem programa de email (num computador) nada abre: a nota de baixo passa a dizer para onde escrever
      if (nota && !nota.hasAttribute('data-depois')) {
        nota.setAttribute('data-depois', '');
        var em = doc.createElement('span'); em.className = 'orcamento__email'; em.textContent = email;
        nota.textContent = 'Se o email não abriu, escreva para '; nota.appendChild(em); nota.appendChild(doc.createTextNode('.'));
      }
    });
  }

  /* ——— fixos em baixo (barrinha das propostas): saem quando a última linha do rodapé lhes chega ——— */
  var fixos = $$('[data-fixo]'), fim = $('[data-rodape-fim]');
  function aoRolar() {
    estadoCabecalho();
    if (!fim || !fixos.length) return;
    var r = fim.getBoundingClientRect();
    fixos.forEach(function (f) {
      var estilo = getComputedStyle(f), baixo = parseFloat(estilo.bottom) || 0;
      var topoDescanso = window.innerHeight - f.offsetHeight - baixo; // a posição de descanso, não a do deslize
      var fr = f.getBoundingClientRect();
      var tapa = r.top < topoDescanso + f.offsetHeight && r.bottom > topoDescanso && r.left < fr.right && r.right > fr.left;
      f.classList.toggle('no-fim', tapa);
    });
  }
  window.addEventListener('scroll', aoRolar, { passive: true });
  window.addEventListener('resize', aoRolar);
  if ('ResizeObserver' in window) new ResizeObserver(aoRolar).observe(doc.body);
  aoRolar();
})();

/* ——— assinatura-r-digital 1.3.1: vem de ~/Websites/_ferramentas/assinatura-r-digital; atualiza-se com o instalar.mjs de lá ——— */
/* No iPhone, por trás da barra do Safari via-se a cor da página, e a faixa parecia cortada. O Safari pinta essa zona com a cor do que estiver fixo no
   fundo do ecrã, mas não a lê enquanto a página ressalta no fim: por isso a cor entra mal o rodapé lá chega, numa tira de 12 px, e já está certa quando
   a faixa aparece. Por baixo da faixa vai mais um bocado da mesma cor, que só se vê no ressalto. Noutros programas do iPhone, sem essa zona, a tira só
   entra quando a faixa a tapa. O fundo da página não se muda, porque o Safari usa-o também na faixa da hora. Num rodapé em cartão não faz nada.
   Em todos os aparelhos, o <html> tem a classe assinatura-rd-rodape enquanto o rodapé está no ecrã, e assinatura-rd-vista enquanto está a faixa: com a
   primeira sai a barra de compra, com a segunda desviam-se os botões. O ponto e vírgula do princípio separa-o do que o site tiver antes. */
;(function () {
  var html = document.documentElement, faixa = document.querySelector('.assinatura-rd'), rodape, cedo, tira, cauda, fechada = false, posta = false, pressa = 0, toques, dedo, onde = 0, quando = 0, impulso = 0, largou = 0, calma;
  if (!faixa || !window.IntersectionObserver) return;
  rodape = faixa.closest('footer') || faixa;
  function diz(quem, classe) { new IntersectionObserver(function (es) { html.classList.toggle(classe, es[es.length - 1].isIntersecting); }).observe(quem); }
  diz(rodape, 'assinatura-rd-rodape'); diz(faixa, 'assinatura-rd-vista');
  if (!window.CSS || !CSS.supports('-webkit-touch-callout', 'none')) return;
  cedo = /iPhone.+Version\/(2[6-9]|[3-9]\d)\./.test(navigator.userAgent); // o Safari com a barra por cima da página: desde o iOS 26
  // a cor da faixa tal como se vê: o véu dela por cima do que tiver atrás
  function cor() {
    var soma = [0, 0, 0], falta = 1, e, c, n, k, i;
    for (e = faixa; falta > .001; e = e && e.parentElement) {
      c = e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)';
      n = (c.match(/[\d.]+(?:e-?\d+)?/g) || []).map(Number); k = /^rgb/.test(c) ? 1 : /^color\(srgb /.test(c) ? 255 : 0;
      if (!k || n.length < 3) return '';
      if (n.length < 4) n[3] = 1;
      for (i = 0; i < 3; i++) soma[i] += n[i] * k * n[3] * falta;
      falta *= 1 - n[3];
    }
    return 'rgb(' + soma.map(Math.round).join(', ') + ')';
  }
  // entra na página e sai dela (display), e não só da vista: o Safari só torna a ler quando uma peça fixa entra ou sai
  function por(c) { tira.style.backgroundColor = c; tira.style.display = c ? 'block' : 'none'; }
  function ver() {
    // a faixa tem de fechar a página, de lado a lado. No Safari a tira entra já com 48 px de rodapé: com menos, via-se por baixo dos cantos redondos
    var f = faixa.getBoundingClientRect(), chao = rodape.getBoundingClientRect().top, c,
      fecha = f.bottom + scrollY >= html.scrollHeight - 1 && f.width >= html.clientWidth - 1,
      quer = fecha && (posta && pressa > 0 || (cedo ? chao - pressa * 120 : f.top) <= innerHeight - (cedo ? 48 : 12) + .5); // depois de entrar, fica enquanto a página descer: há notícias mal medidas, e a cor piscava
    if (fecha === fechada && quer === posta) return;
    c = fecha ? cor() : '';
    cauda.style.color = c; cauda.style.display = c ? 'block' : 'none'; // a cauda está sempre posta: a meio de um impulso, o Safari já não a mostrava a tempo
    if (quer !== posta) {
      html.classList.toggle('assinatura-rd-rodape', quer || chao < innerHeight); // já, e não quando o observador avisar: a barra de compra tem de largar o sítio antes de o Safari ler
      por(quer ? c : '');
    }
    fechada = fecha; posta = quer;
  }
  function peca(nome) { var e = document.createElement('i'); e.className = 'assinatura-rd__' + nome; e.setAttribute('aria-hidden', 'true'); return faixa.appendChild(e); }
  tira = peca('tira'); cauda = peca('cauda'); por(''); cauda.style.display = 'none';
  new IntersectionObserver(ver, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] }).observe(rodape);
  addEventListener('resize', ver);
  // Enquanto encolhe a barra dele, o Safari só diz por onde vai a página de 100 em 100 ms. Num rodapé curto, com um impulso forte, a primeira notícia já
  // vinha do ressalto, tarde demais para ele ler. Por isso conta-se com a pressa do dedo, em px por ms: se o rodapé lá chega antes da notícia seguinte,
  // a cor entra já. Se afinal a página parar antes, sai. Logo depois de levantar o dedo vale a pressa dele: as primeiras notícias ainda vêm atrasadas
  function corre(v) { pressa = Math.max(0, Math.min(v, 12)); ver(); clearTimeout(calma); calma = setTimeout(function () { pressa = 0; if (!toques) dedo = false; ver(); }, 200); }
  addEventListener('scroll', function () {
    var t = performance.now(), v = (scrollY - onde) / Math.max(16, Math.min(t - quando, 100));
    onde = scrollY; quando = t;
    if (dedo && v) corre(t - largou < 200 ? Math.max(v, impulso) : v); else ver();
  }, { passive: true });
  if (cedo) ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (nome, i) {
    addEventListener(nome, function (e) {
      var a;
      if (i < 1) { toques = []; dedo = true; impulso = 0; }
      if (i < 2) { toques = (toques || []).concat([[e.timeStamp, e.touches[0].screenY]]).slice(-4); return; }
      a = toques; toques = null; largou = performance.now();
      if (i < 3 && a && a[1]) impulso = (a[0][1] - a[a.length - 1][1]) / Math.max(16, e.timeStamp - a[0][0]);
      dedo = impulso > .3; // um toque num link não é impulso: o salto que se segue é da própria página
      if (dedo) corre(impulso);
    }, { passive: true });
  });
  // acabou de sair o que estava fixo por cima (a barra de compra, o aviso dos cookies): a tira torna a entrar, para o Safari a ler
  addEventListener('transitionend', function (e) {
    if (posta && e.target.nodeType === 1 && getComputedStyle(e.target).position === 'fixed') { por(''); tira.getBoundingClientRect(); por(cor()); }
  });
})();
/* ——— fim da assinatura-r-digital ——— */

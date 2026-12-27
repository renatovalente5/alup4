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

/* ——— assinatura-r-digital 1.4.0: vem de ~/Websites/_ferramentas/assinatura-r-digital; atualiza-se com o instalar.mjs de lá ——— */
/* No iPhone, por trás da barra do Safari vê-se a página até ao fundo do ecrã; por baixo do fim dela, só a cor de fundo da página: a faixa parecia cortada.
   Ao chegar devagar, o fundo da página passa a ser o da faixa, e a cor de sempre fica por cima dele, numa imagem lisa: à vista não muda nada, e por baixo
   da faixa a cor segue. Mas o Safari mostra o fundo em tudo o que ainda não pintou, e mudá-lo obriga-o a pintar tudo: num impulso, o ecrã ficava escuro 0,1 s.
   Por isso, num impulso até ao fim, e com a página parada nele, a cor vem de uma tira fixa de 12 px, que o Safari estica até ao fundo do ecrã.
   Nos outros programas do iPhone, e com ele deitado, em que os lados também mostram o fundo, há só a tira, que entra quando a faixa a tapa. Por baixo da
   faixa vai mais um bocado da mesma cor, que só se vê no ressalto. Num rodapé em cartão não faz nada.
   Em todos os aparelhos, o <html> tem a classe assinatura-rd-rodape enquanto o rodapé está no ecrã, e assinatura-rd-vista enquanto está a faixa: com a
   primeira sai a barra de compra, com a segunda desviam-se os botões. O ponto e vírgula do princípio separa-o do que o site tiver antes. */
;(function () {
  var html = document.documentElement, body = document.body, faixa = document.querySelector('.assinatura-rd'), rodape, safari, tira, cauda, cimo, pagina = '', escrito, fechada = false, posta = false, dentro = false,
    suja = false, olhou = -1e3, prazo = 0, vez, desce = false, calmo = true, pressa = 0, sobe = 0, toques, andou, dedo, passos = [[0, 0]], seguidas = 0, impulso = 0, partida = 0, tocou = 0, entrada = 0, vem, calma;
  if (!faixa || !window.IntersectionObserver) return;
  rodape = faixa.closest('footer') || faixa;
  function diz(quem, classe) { new IntersectionObserver(function (es) { html.classList.toggle(classe, es[es.length - 1].isIntersecting); }).observe(quem); }
  diz(faixa, 'assinatura-rd-vista');
  if (!window.CSS || !CSS.supports('-webkit-touch-callout', 'none')) return diz(rodape, 'assinatura-rd-rodape'); // no iPhone é o ver() que a põe
  safari = /iPhone.+Version\/(2[6-9]|[3-9]\d)\./.test(navigator.userAgent); // o Safari com a barra por cima da página: desde o iOS 26
  // a cor de um elemento tal como se vê: o véu dele por cima do que tiver atrás
  function cor(e) {
    var soma = [0, 0, 0], falta = 1, c, n, k, i;
    for (; falta > .001; e = e && e.parentElement) {
      c = e === body && pagina || (e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)');
      n = (c.match(/[\d.]+(?:e-?\d+)?/g) || []).map(Number); k = /^rgb/.test(c) ? 1 : /^color\(srgb /.test(c) ? 255 : 0;
      if (!k || n.length < 3) return '';
      if (n.length < 4) n[3] = 1;
      for (i = 0; i < 3; i++) soma[i] += n[i] * k * n[3] * falta;
      falta *= 1 - n[3];
    }
    return 'rgb(' + soma.map(Math.round).join(', ') + ')';
  }
  // o que está preso a uma altura do ecrã, de lado a lado: é a meio dela que o Safari lê
  function largo(e) { return e.offsetWidth >= innerWidth * .9; }
  function preso(e) { return largo(e) && /fixed|sticky/.test(getComputedStyle(e).position); }
  function presoEm(y) { for (var e = document.elementFromPoint(innerWidth / 2, y); e; e = e.parentElement) if (e !== tira && preso(e)) return e; }
  // A faixa da hora é ele que a pinta, com a cor do que estiver preso no cimo. Mas se essa cor for meio transparente, ou se houver desfoque, entra nela a do
  // fundo da página: enquanto essa for a da faixa, uma peça que não se vê, por cima do cabeçalho, dá-lhe a cor que lá estava. Por baixo de um menu aberto, não.
  // Num cabeçalho sem cor nenhuma ele não a pinta (vê-se a página a passar), e a peça não entra
  function doCimo() {
    var e = document.elementFromPoint(innerWidth / 2, 4), z = 'auto', turva, c, s;
    if (!presoEm(4)) e = [].find.call(document.querySelectorAll('header'), function (h) { var r = h.getBoundingClientRect(); return preso(h) && r.top < 4 && r.bottom > 4; }); // não se deixa tocar
    for (;; e = e.parentElement) {
      if (!e || e === body) return;
      s = getComputedStyle(e);
      if ((s.backdropFilter || s.webkitBackdropFilter || 'none') !== 'none') turva = true;
      else if (!c && largo(e) && !/, 0\)$/.test(s.backgroundColor)) c = e;
      if ((turva || c) && preso(e)) break;
    }
    if (!turva && /^rgb\(/.test(getComputedStyle(c).backgroundColor)) return;
    cimo.style.backgroundColor = cor(turva ? body : c);
    for (; e; e = e.parentElement) if ((s = getComputedStyle(e).zIndex) !== 'auto') z = s;
    cimo.style.zIndex = z; cimo.style.display = 'block';
  }
  // Por baixo do fim da página o Safari mostra a cor do <body> por cima da do <html>, e às imagens não liga: por isso a cor de sempre passa a imagem, no
  // <html>, que fica atrás de tudo
  function fundo(c) {
    var i = getComputedStyle(html).backgroundImage, d = c && cor(body), h = html.style, b = body.style;
    if (!c === !pagina || c && !d) return;
    cimo.style.display = 'none';
    if (c) { doCimo(); escrito = [h.backgroundColor, h.backgroundImage, b.backgroundColor]; }
    pagina = d;
    h.backgroundColor = c || escrito[0]; b.backgroundColor = c ? 'transparent' : escrito[2];
    h.backgroundImage = c ? (i === 'none' ? '' : i + ', ') + 'linear-gradient(' + d + ', ' + d + ')' : escrito[1];
  }
  // A tira entra na página e sai dela (display), e não só da vista: o Safari só torna a ler o que está fixo na borda de baixo quando uma peça fixa entra ou sai
  function por(c) {
    tira.style.display = 'none';
    if (!c) return;
    tira.getBoundingClientRect(); tira.style.backgroundColor = c; tira.style.display = 'block';
  }
  function presa() { return !!presoEm(innerHeight - 4); }
  // Uma barra de compra ou um aviso que saem a deslizar continuam a existir, e o Safari guardava a cor deles por trás da barra dele. Com o sítio livre, e fora
  // do ressalto (onde não lê), a tira entra um instante com a cor do que lá está a passar e sai: ele larga a cor, e torna a ver-se a página. Se ela for a
  // caminho do fim num impulso, espera: a tira vai entrar para ficar, e faz o mesmo
  function larga() {
    cancelAnimationFrame(vez); if (!posta) por(''); prazo = performance.now() + 2000;
    vez = requestAnimationFrame(function tenta() {
      if (!dentro || posta) return;
      if (presa() || pressa > 4 && entrada < 1 / 0 || scrollY > html.scrollHeight - innerHeight + .5) { if (performance.now() < prazo) vez = requestAnimationFrame(tenta); return; }
      por(cor([faixa, rodape].filter(function (e) { return e.getBoundingClientRect().top < innerHeight + 30; })[0] || body));
      vez = requestAnimationFrame(function () { if (posta) return; por(''); suja = presa(); if (suja) vez = requestAnimationFrame(tenta); });
    });
  }
  // De pé, no Safari, de onde vem a cor: 1 do fundo da página, 2 da tira, 0 de lado nenhum. Até 4 px por ms é o fundo, que só muda com o rodapé a entrar (ou
  // um pouco antes, se ele for baixo): o que aparece por pintar enquanto o Safari pinta tudo outra vez já é o rodapé, e não a página clara
  function sitio(falta, vista, ressalta) {
    var ja = posta ? 2 : pagina ? 1 : 0, livre = scrollY > 0 || !scrollY && (calmo || desce); // em cima, ao puxar a página para baixo, também se vê o fundo
    if (ressalta) return ja || 1; // aqui o Safari não lê a tira: não se troca nada
    if (calmo) return falta > 160 ? 0 : falta > 1 && livre ? 1 : 2;
    if (desce) return ja || (pressa > 4 ? performance.now() > entrada ? 2 : 0 : vista || falta < pressa * 150 + 130 ? 1 : 0);
    // a subir devagar, já é o fundo; num impulso, é a tira até o fim da página sair de trás da barra
    return !ja || falta > 160 ? 0 : livre && sobe < (posta ? .5 : 2) ? 1 : falta < 120 ? 2 : 0;
  }
  function ver() {
    var f = faixa.getBoundingClientRect(), topo = rodape.getBoundingClientRect().top, alto = html.scrollHeight, dePe = safari && innerHeight > innerWidth, t = performance.now(), tapada = f.top <= innerHeight - 11.5, c,
      fecha = f.bottom + scrollY >= alto - 1 && f.width >= html.clientWidth - 1, // a faixa tem de fechar a página, de lado a lado
      lugar = !fecha ? 0 : dePe ? sitio(f.bottom - innerHeight, topo - pressa * 40 < innerHeight, scrollY > alto - innerHeight + .5) : tapada ? 2 : 0, quer = lugar > 1,
      entra = dePe && quer || topo - pressa * 120 < innerHeight && (dentro || !dePe || pressa <= 4 || entrada === 1 / 0); // com a tira a caminho, é quando ela entrar
    if (safari && !suja && (entra !== dentro || t - olhou > 250)) { olhou = t; suja = presa(); }
    if (entra !== dentro) { // já, e não quando o observador avisar: a barra de compra tem de largar o sítio antes de o Safari ler
      html.classList.toggle('assinatura-rd-rodape', dentro = entra);
      if (suja && entra) larga();
    }
    c = fecha ? cor(faixa) : '';
    fundo(lugar === 1 ? c : '');
    if (fecha !== fechada || quer !== posta) { cauda.style.color = c; cauda.style.display = c ? 'block' : 'none'; } // a cauda está sempre posta: a meio de um impulso, o Safari já não a mostrava a tempo
    fechada = fecha;
    if (quer === posta) return;
    posta = quer; por(quer ? c : '');
    if (safari && !quer) { suja = presa(); if (suja && dentro) larga(); }
  }
  function peca(nome, onde) { var e = document.createElement('i'); e.className = 'assinatura-rd__' + nome; e.setAttribute('aria-hidden', 'true'); e.style.display = 'none'; return onde.appendChild(e); }
  tira = peca('tira', faixa); cauda = peca('cauda', faixa); cimo = peca('cimo', body);
  new IntersectionObserver(ver, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] }).observe(rodape);
  addEventListener('resize', ver);
  // Num impulso forte, o Safari só diz por onde vai a página de 100 em 100 ms, ou menos vezes ainda: a primeira notícia já vinha do fim. Por isso conta-se com a
  // pressa e faz-se a conta às horas: um impulso a tantos px por ms ainda anda 499 vezes isso, sempre a abrandar. A tira entra com o rodapé, mas nunca mais de
  // 0,2 s nem menos de 0,11 s antes de a página chegar ao fim. Se afinal ela parar antes, volta tudo atrás; acabado de largar o dedo espera-se mais, que com o
  // telemóvel ocupado ela pode demorar a mexer-se
  function corre(v, largou) {
    var t = performance.now(), x, fim;
    function hora(d) { return d <= 0 ? t : d < x ? t + Math.log(x / (x - d)) * 499 : 1 / 0; } // a que horas já terá andado d px
    calmo = false; pressa = Math.max(0, Math.min(v, 12)); sobe = Math.max(0, -v); x = pressa * 499; fim = hora(faixa.getBoundingClientRect().bottom - innerHeight);
    entrada = Math.max(fim - 200, Math.min(fim - 110, hora(rodape.getBoundingClientRect().top - innerHeight)));
    ver(); clearTimeout(vem); clearTimeout(calma);
    if (entrada > t && entrada < t + 300) vem = setTimeout(ver, entrada - t + 5); // mais do que isto sem notícias é a página que ainda não arrancou
    calma = setTimeout(function () { clearTimeout(vem); calmo = true; pressa = sobe = 0; ver(); }, Math.abs(v) > 1 ? largou ? 1000 : 400 : 200);
  }
  // Sem dedo há pouco tempo, é a própria página que anda: ao deslizar, com um link do menu, avisa a cada desenho; um salto de uma vez só não tem pressa.
  // A pressa mede-se em 60 ms, ou na última notícia se vier de mais longe: entre duas seguidas, um atraso do telemóvel fazia-a parecer metade, ou o dobro.
  // Depois de um impulso do dedo há uma conta mais segura, que não depende das horas: por cada 499 px andados perdeu 1 px por ms. Vale a maior das duas
  addEventListener('scroll', function () {
    var t = performance.now(), u = passos[passos.length - 1], d = scrollY - u[1], w = impulso - (scrollY - partida) / 499, a, v;
    passos = passos.filter(function (x) { return x === u || t - x[0] < 60 && (u[1] - x[1]) * d > 0; }).concat([[t, scrollY]]);
    a = passos[0]; v = (scrollY - a[1]) / Math.max(16, Math.min(t - a[0], calmo ? 100 : 400)); // parada, não se sabe quando arrancou
    if (d && !toques && u[1] >= 0 && u[1] <= html.scrollHeight - innerHeight) desce = d > 0; // o regresso de um ressalto não conta
    if (!toques && t - Math.max(u[0], tocou) > 1500) dedo = false;
    seguidas = t - u[0] < 40 ? seguidas + 1 : 0;
    if (d && (dedo || seguidas > 1)) corre(w * impulso > 0 && w / v > 1 ? w : v); else ver();
  }, { passive: true });
  if (safari) ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (nome, i) {
    addEventListener(nome, function (e) {
      var y = i < 2 ? e.touches[0].clientY : 0, d, a; // o clientY, que é a posição do dedo no ecrã: o pageY e o screenY andam com a página
      if (i < 1) { toques = []; andou = false; dedo = true; impulso = 0; }
      if (i < 2) {
        toques = (toques || []).concat([[e.timeStamp, y]]).slice(-6); d = toques[0][1] - y;
        if (Math.abs(d) <= 10) return; // um dedo a tremer
        andou = true; desce = d > 0;
      }
      a = (toques || []).filter(function (x) { return e.timeStamp - x[0] < 100; }); if (i > 1) toques = null; tocou = performance.now(); partida = scrollY;
      dedo = i < 2 || i < 3 && andou; // um toque num link não é impulso: o salto que se segue é da própria página
      impulso = dedo && a[1] ? (a[0][1] - a[a.length - 1][1]) / Math.max(16, e.timeStamp - a[0][0]) : 0;
      if (andou) corre(impulso, i > 1);
    }, { passive: true });
  });
  // acabou de sair o que estava fixo por cima: o Safari tem de tornar a ler
  addEventListener('transitionend', function (e) {
    var q = e.target;
    if (q.nodeType !== 1 || getComputedStyle(q).position !== 'fixed') return;
    if (posta) por(cor(faixa));
    else if (safari && q.offsetWidth >= innerWidth * .9 && q.getBoundingClientRect().top > innerHeight / 2) { suja = true; larga(); }
  });
})();
/* ——— fim da assinatura-r-digital ——— */

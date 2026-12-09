/* Alup4 — o pouco de JavaScript que as três propostas partilham (tudo funciona sem ele, menos o formulário,
   que sem JavaScript abre o email com o assunto «Pedido de orçamento»). */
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
    var fimForm = form.querySelector('[class$="__fim"]');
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

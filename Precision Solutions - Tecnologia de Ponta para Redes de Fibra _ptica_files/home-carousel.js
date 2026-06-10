(function () {
  'use strict';

  var AUTOPLAY_MS = 5500;
  var TRANSITION_MS = 380;

  function setDotClasses(dot, active) {
    dot.className = 'rounded-full transition-all duration-300 ' +
      (active
        ? 'w-7 h-2 bg-[#003D7A]'
        : 'w-2 h-2 bg-gray-300 hover:bg-[#0066CC]/50');
  }

  function init() {
    // Encontra os dots já renderizados no HTML
    var dot = document.querySelector('button[aria-label^="Produto 1:"]');
    if (!dot) return;

    var section = dot.closest('section');
    if (!section) return;

    var dots = Array.prototype.slice.call(
      section.querySelectorAll('button[aria-label^="Produto "]')
    );
    var card = section.querySelector('.rounded-2xl');
    if (!card || !dots.length) return;

    // Usa o viewport/track já renderizados no HTML
    var viewport = card.querySelector('.ps-home-carousel-viewport');
    var track = card.querySelector('.ps-home-carousel-track');
    if (!viewport || !track) return;

    var prevBtns = section.querySelectorAll('[aria-label="Produto anterior"]');
    var nextBtns = section.querySelectorAll('[aria-label="Próximo produto"]');

    // Conta slides reais (não clones) — os clones foram adicionados pelo JS anterior
    // Verifica se há clones pela presença de mais slides que dots visíveis
    var allSlides = track.querySelectorAll('.ps-home-carousel-slide');
    var total = dots.filter(function(d) { return !d.hidden; }).length;

    // Se o número de slides no track != total+2 (clones), é porque o JS anterior
    // já rodou e adicionou clones. Se igual a total, não há clones ainda.
    var hasClones = allSlides.length === total + 2;

    // Se não há clones, adiciona-os agora
    if (!hasClones && allSlides.length === total) {
      var firstClone = allSlides[total - 1].cloneNode(true);
      var lastClone = allSlides[0].cloneNode(true);
      track.insertBefore(firstClone, track.firstChild);
      track.appendChild(lastClone);
    }

    var index = 1; // começa no slide real 1 (index 0 é clone do último)
    var animating = false;
    var timerId = null;
    var resumeTimer = null;
    var didSwipeFlag = false;

    card.style.touchAction = 'pan-y';
    card.style.cursor = 'pointer';
    card.setAttribute('role', 'link');
    card.setAttribute('tabindex', '0');

    function realIndex() {
      return (index - 1 + total) % total;
    }

    function updateDots() {
      var ri = realIndex();
      dots.forEach(function (d, i) {
        if (i >= total) { d.hidden = true; return; }
        setDotClasses(d, i === ri);
      });
      section.querySelectorAll('.tabular-nums').forEach(function (counter) {
        counter.textContent =
          String(ri + 1).padStart(2, '0') + ' / ' +
          String(total).padStart(2, '0');
      });
    }

    function offsetPx() {
      return -index * viewport.offsetWidth;
    }

    function applyTransform(animate) {
      track.style.transition = animate
        ? 'transform ' + TRANSITION_MS + 'ms cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        : 'none';
      track.style.transform = 'translate3d(' + offsetPx() + 'px,0,0)';
    }

    function jumpWithoutAnim(newIndex) {
      index = newIndex;
      applyTransform(false);
      updateDots();
    }

    function afterTransition() {
      if (index === 0) jumpWithoutAnim(total);
      else if (index === total + 1) jumpWithoutAnim(1);
      animating = false;
    }

    track.addEventListener('transitionend', function (e) {
      if (e.target !== track || e.propertyName !== 'transform') return;
      afterTransition();
    });

    function go(delta, fromUser) {
      if (animating) return;
      animating = true;
      if (fromUser) {
        didSwipeFlag = true;
        setTimeout(function () { didSwipeFlag = false; }, 400);
      }
      index += delta;
      applyTransform(true);
      updateDots();
      setTimeout(function () {
        if (animating) afterTransition();
      }, TRANSITION_MS + 80);
    }

    function goNext(fromUser) { go(1, fromUser); }
    function goPrev(fromUser) { go(-1, fromUser); }

    function bindNav(btns, delta) {
      btns.forEach(function (btn) {
        // Remove listeners antigos clonando o nó
        var newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        newBtn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          go(delta, true);
          pauseAutoplayBriefly();
        });
      });
    }
    bindNav(Array.prototype.slice.call(prevBtns), -1);
    bindNav(Array.prototype.slice.call(nextBtns), 1);

    dots.forEach(function (d, i) {
      if (i >= total) { d.hidden = true; return; }
      var newD = d.cloneNode(true);
      d.parentNode.replaceChild(newD, d);
      newD.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (i === realIndex()) return;
        animating = true;
        index = i + 1;
        applyTransform(true);
        updateDots();
        pauseAutoplayBriefly();
        setTimeout(function () {
          if (animating) afterTransition();
        }, TRANSITION_MS + 80);
      });
    });

    // Re-busca dots após clonar
    var newDots = Array.prototype.slice.call(
      section.querySelectorAll('button[aria-label^="Produto "]')
    );

    function updateDotsRefreshed() {
      var ri = realIndex();
      newDots.forEach(function (d, i) {
        if (i >= total) { d.hidden = true; return; }
        setDotClasses(d, i === ri);
      });
      section.querySelectorAll('.tabular-nums').forEach(function (counter) {
        counter.textContent =
          String(ri + 1).padStart(2, '0') + ' / ' +
          String(total).padStart(2, '0');
      });
    }

    // Sobrescreve updateDots para usar os novos dots
    updateDots = updateDotsRefreshed;

    // Click no card navega para produto
    var newCard = card;
    newCard.addEventListener('click', function () {
      if (didSwipeFlag) return;
      var ri = realIndex();
      var activeSlide = track.querySelectorAll('.ps-home-carousel-slide')[ri + 1];
      if (activeSlide) {
        var h3 = activeSlide.querySelector('h3');
        if (h3) {
          var title = h3.textContent.trim();
          var slugMap = {"Certificador de Cabos LanTEK IV-S": "certificador-lantek-iv-s", "Máquina de fusão A33": "maquina-fusao-a33", "Clivador de Precisão CL-10": "clivador-cl-10", "Transceiver 1G/10G/40G/100G/400G": "transceiver-1g-400g", "Fonte de luz visível FFL-11P": "fonte-luz-visivel-ffl-11p", "Linha F1000 E F350 Fibra Ativa Mini Otdr": "linha-f1000-f350-mini-otdr", "Fonte de Luz FLS-131516": "fonte-luz-fls-131516", "OTDR F1500": "otdr-f1500", "Mini Power Meter FPM-26": "mini-power-meter-fpm-26", "OTDR COMPACTO USB": "otdr-compacto-usb", "Decapador Térmico de Fibra Óptica CS-06": "decapador-termico-cs-06", "Microscópio WiFi EasyGet da Dimension para conectores de fibra óptica": "microscopio-wifi-easyget", "FOCO7000 Series OTDR": "foco7000-series-otdr", "Caneta de limpeza": "caneta-limpeza", "Identificador de Fibra Ativa": "identificador-fibra-ativa", "Clivador de fibra CC-03": "clivador-fibra-cc-03", "PDA PROFISSIONAL 5 EM 1 PARA REDES FTTH – CERTIFICADOR OTDR ANDROID (PMT-900S)": "pda-pmt-900s", "Mapeador de Redes com OTDR FPON-100 PRO": "mapeador-fpon-100-pro", "Máquina de fusão C10S": "maquina-fusao-c10s", "FPN-35": "fpn-35", "LINHA FTS1000 + FTS1110": "linha-fts1000-fts1110", "Linha FTS1000 + FTS1410": "linha-fts1000-fts1410", "Microscópio USB": "microscopio-usb"};
          var slug = slugMap[title] || title.toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          var nav = document.querySelector('a[data-nav="produtos"]');
          var href = nav && nav.getAttribute('href') ? nav.getAttribute('href') : 'produtos.html';
          href = href.replace(/#.*$/, '');
          if (/precisionsolutions\.vercel\.app\/produtos\/?$/i.test(href)) href = 'produtos.html';
          window.location.href = href + (href.indexOf('?') === -1 ? '?' : '&') + 'produto=' + encodeURIComponent(slug);
        }
      }
    });
    newCard.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        newCard.click();
      }
    });

    function startAutoplay() {
      if (timerId) clearInterval(timerId);
      timerId = setInterval(function () { goNext(false); }, AUTOPLAY_MS);
    }
    function stopAutoplay() {
      if (timerId) { clearInterval(timerId); timerId = null; }
    }
    function pauseAutoplayBriefly() {
      stopAutoplay();
      if (resumeTimer) clearTimeout(resumeTimer);
      resumeTimer = setTimeout(function () {
        if (!document.hidden) startAutoplay();
      }, 10000);
    }

    document.addEventListener('visibilitychange', function () {
      document.hidden ? stopAutoplay() : startAutoplay();
    });

    window.addEventListener('resize', function () {
      applyTransform(false);
    });

    // Swipe por toque/mouse
    (function bindDrag() {
      var startX = 0, startY = 0, dragging = false, axis = null, baseOffset = 0;

      viewport.addEventListener('pointerdown', function (e) {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        if (e.target.closest('button, a')) return;
        dragging = true; axis = null;
        startX = e.clientX; startY = e.clientY;
        baseOffset = offsetPx();
        stopAutoplay();
        try { viewport.setPointerCapture(e.pointerId); } catch (err) {}
        track.style.transition = 'none';
      });

      viewport.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var dx = e.clientX - startX, dy = e.clientY - startY;
        if (!axis) {
          if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
          axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
          if (axis === 'y') {
            dragging = false;
            try { viewport.releasePointerCapture(e.pointerId); } catch (err) {}
            applyTransform(false); return;
          }
        }
        if (axis !== 'x') return;
        e.preventDefault();
        track.style.transform = 'translate3d(' + (baseOffset + dx) + 'px,0,0)';
      });

      function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        try { viewport.releasePointerCapture(e.pointerId); } catch (err) {}
        var dx = e.clientX - startX;
        if (axis === 'x' && (dx < -40 || dx > 40)) {
          if (dx < 0) goNext(true); else goPrev(true);
        } else { applyTransform(true); }
        pauseAutoplayBriefly();
      }

      viewport.addEventListener('pointerup', endDrag);
      viewport.addEventListener('pointercancel', endDrag);
    })();

    // Inicializa no slide 1
    jumpWithoutAnim(1);
    updateDots();
    startAutoplay();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

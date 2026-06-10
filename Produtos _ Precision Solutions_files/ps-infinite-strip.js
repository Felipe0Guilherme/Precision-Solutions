(function () {
  'use strict';

  var TRANSITION_MS = 380;

  /**
   * @param {Object} opts
   * @param {function(number): HTMLElement} opts.renderSlide - (realIndex) => slide content
   * @param {number} opts.count
   * @param {string} [opts.viewportClass]
   * @param {function(number): void} [opts.onChange]
   */
  function create(opts) {
    var count = opts.count || 0;
    var renderSlide = opts.renderSlide;
    if (!count || !renderSlide) return null;

    var viewport = document.createElement('div');
    viewport.className = opts.viewportClass || 'ps-strip-viewport';

    if (count === 1) {
      viewport.appendChild(renderSlide(0));
      return {
        el: viewport,
        getIndex: function () { return 0; },
        goNext: function () {},
        goPrev: function () {},
        goTo: function () {},
        didSwipeRecently: function () { return false; }
      };
    }

    var track = document.createElement('div');
    track.className = opts.trackClass || 'ps-strip-track';

    function addSlide(realIdx) {
      var slide = document.createElement('div');
      slide.className = opts.slideClass || 'ps-strip-slide';
      slide.appendChild(renderSlide(realIdx));
      track.appendChild(slide);
    }

    addSlide(count - 1);
    for (var i = 0; i < count; i++) addSlide(i);
    addSlide(0);

    viewport.appendChild(track);

    var index = 1;
    var animating = false;
    var didSwipe = false;

    function realIndex() {
      return (index - 1 + count) % count;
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

    function notify() {
      if (opts.onChange) opts.onChange(realIndex());
    }

    function jumpWithoutAnim(newIndex) {
      index = newIndex;
      applyTransform(false);
      notify();
    }

    function afterTransition() {
      if (index === 0) jumpWithoutAnim(count);
      else if (index === count + 1) jumpWithoutAnim(1);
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
        didSwipe = true;
        setTimeout(function () { didSwipe = false; }, 400);
      }
      index += delta;
      applyTransform(true);
      notify();
      setTimeout(function () {
        if (animating) afterTransition();
      }, TRANSITION_MS + 80);
    }

    function goTo(realIdx, animate) {
      var target = realIdx + 1;
      if (target === index) return;
      if (!animate) {
        jumpWithoutAnim(target);
        return;
      }
      animating = true;
      index = target;
      applyTransform(true);
      notify();
      setTimeout(function () {
        if (animating) afterTransition();
      }, TRANSITION_MS + 80);
    }

    function bindDrag() {
      var startX = 0;
      var startY = 0;
      var dragging = false;
      var axis = null;
      var baseOffset = 0;

      viewport.addEventListener('pointerdown', function (e) {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        if (e.target.closest('button, a, [data-ps-gallery-nav]')) return;
        dragging = true;
        axis = null;
        startX = e.clientX;
        startY = e.clientY;
        baseOffset = offsetPx();
        try { viewport.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        track.style.transition = 'none';
      });

      viewport.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var dx = e.clientX - startX;
        var dy = e.clientY - startY;
        if (!axis) {
          if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
          axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
          if (axis === 'y') {
            dragging = false;
            try { viewport.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
            applyTransform(false);
            return;
          }
        }
        if (axis !== 'x') return;
        e.preventDefault();
        track.style.transform = 'translate3d(' + (baseOffset + dx) + 'px,0,0)';
      });

      function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        try { viewport.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        var dx = e.clientX - startX;
        if (axis === 'x' && dx < -40) go(1, true);
        else if (axis === 'x' && dx > 40) go(-1, true);
        else applyTransform(true);
      }

      viewport.addEventListener('pointerup', endDrag);
      viewport.addEventListener('pointercancel', endDrag);
    }

    bindDrag();

    var ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(function () { applyTransform(false); });
      ro.observe(viewport);
    } else {
      window.addEventListener('resize', function () { applyTransform(false); });
    }

    jumpWithoutAnim(1);

    return {
      el: viewport,
      getIndex: realIndex,
      goNext: function () { go(1, true); },
      goPrev: function () { go(-1, true); },
      goTo: goTo,
      didSwipeRecently: function () { return didSwipe; },
      destroy: function () {
        if (ro) ro.disconnect();
      }
    };
  }

  window.PSInfiniteStrip = { create: create };
})();

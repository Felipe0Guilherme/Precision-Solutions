(function () {
  'use strict';

  function initTimeline() {
    var routes = [
      { year: '2003', path: '/trajetoria/fundacao/', id: 'fundacao' },
      { year: '2011', path: '/trajetoria/iso/', id: 'iso' },
      { year: '2014', path: '/trajetoria/copa/', id: 'copa' },
      { year: '2016', path: '/trajetoria/olimpiadas/', id: 'olimpiadas' }
    ];

    if (window.location.pathname.indexOf('/trajetoria/') !== -1) {
      var order = ['fundacao', 'iso', 'copa', 'olimpiadas'];
      var current = order.find(function (id) {
        return window.location.pathname.indexOf('/' + id + '/') !== -1;
      });
      var idx = current ? order.indexOf(current) : -1;

      document.querySelectorAll('button').forEach(function (btn) {
        if (btn.dataset.psTrajBound) return;
        var label = btn.textContent.trim();
        var route = routes.find(function (r) { return label.indexOf(r.year) === 0; });
        if (route && route.id !== current) {
          btn.dataset.psTrajBound = '1';
          btn.addEventListener('click', function () {
            window.location.href = route.path;
          });
        }
        if (/próximo|proximo/i.test(label) && idx >= 0 && idx < order.length - 1) {
          btn.dataset.psTrajBound = '1';
          btn.addEventListener('click', function () {
            window.location.href = '/trajetoria/' + order[idx + 1] + '/';
          });
        }
        if (/voltar/i.test(label) && idx > 0 && !/trajetória|trajetoria/i.test(label)) {
          btn.dataset.psTrajBound = '1';
          btn.addEventListener('click', function () {
            window.location.href = '/trajetoria/' + order[idx - 1] + '/';
          });
        }
        if (/voltar para trajet/i.test(label)) {
          btn.dataset.psTrajBound = '1';
          btn.addEventListener('click', function () {
            window.location.href = '/#trajetoria';
          });
        }
      });
      return;
    }

    var heading = Array.prototype.slice.call(document.querySelectorAll('h2, h3'))
      .find(function (el) { return /trajet/i.test(el.textContent); });
    if (!heading) return;

    var section = heading.closest('section');
    if (!section) return;

    var buttons = section.querySelectorAll('button.cursor-pointer, button.group');
    buttons.forEach(function (btn) {
      if (btn.dataset.psBound) return;
      var yearEl = btn.querySelector('.tabular-nums, span.text-2xl');
      var year = yearEl ? yearEl.textContent.trim().slice(0, 4) : '';
      var route = routes.find(function (r) { return r.year === year; });
      if (!route) return;

      btn.dataset.psBound = '1';
      btn.style.cursor = 'pointer';
      btn.addEventListener('click', function () {
        window.location.href = route.path;
      });
    });
  }

  document.addEventListener('DOMContentLoaded', initTimeline);
})();

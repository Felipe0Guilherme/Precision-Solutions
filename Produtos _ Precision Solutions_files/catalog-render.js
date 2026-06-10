(function () {
  'use strict';

  function esc(s) {
    var d = document.createElement('div');
    d.textContent = s || '';
    return d.innerHTML;
  }

  function stripHtml(html) {
    var d = document.createElement('div');
    d.innerHTML = html || '';
    return (d.textContent || '').trim();
  }

  function excerpt(html, max) {
    var t = stripHtml(html);
    if (t.length <= max) return t;
    return t.slice(0, max).trim() + '...';
  }

  function categories(products) {
    var set = {};
    products.forEach(function (p) {
      if (p.category) set[p.category] = true;
    });
    return Object.keys(set).sort();
  }

  function buildArticle(p) {
    var img = (p.images && p.images[0]) || '';
    var alt = esc(p.name);
    var art = document.createElement('article');
    art.className =
      'group bg-white border border-gray-200 rounded-2xl overflow-hidden hover:border-[#0066CC]/50 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 ease-in-out cursor-pointer flex flex-col';
    art.dataset.slug = p.slug;
    art.innerHTML =
      '<div class="relative bg-gray-50/80">' +
      '<div class="aspect-square">' +
      '<div class="relative bg-transparent overflow-hidden w-full h-full">' +
      '<div class="w-full h-full flex items-center justify-center group-hover:scale-[1.015] transition-transform duration-200 ease-in-out cursor-pointer bg-transparent" style="touch-action:pan-y">' +
      '<img src="' + esc(img) + '" alt="' + alt + '" class="max-w-[90%] max-h-[90%] w-auto h-auto object-contain p-3 md:p-4" loading="lazy" decoding="async"/>' +
      '</div></div></div></div>' +
      '<div class="p-3 sm:p-4 flex flex-col flex-1 gap-2">' +
      '<span class="text-[10px] sm:text-[11px] text-[#0066CC] uppercase tracking-widest font-bold leading-none">' +
      esc(p.category) +
      '</span>' +
      '<h3 class="text-sm sm:text-base font-black text-[#003D7A] leading-tight line-clamp-2">' +
      alt +
      '</h3>' +
      '<p class="text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-3 flex-1">' +
      esc(excerpt(p.description, 140)) +
      '</p>' +
      '<span class="inline-flex items-center gap-1 text-[11px] font-bold text-[#0066CC] uppercase tracking-wide mt-1">Ver detalhes' +
      '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></span>' +
      '</div>';
    return art;
  }

  function buildFilters(container, products, onFilter) {
    container.innerHTML = '';
    var all = document.createElement('button');
    all.type = 'button';
    all.className =
      'px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wide border transition-all bg-gradient-to-br from-[#003D7A] to-[#0066CC] text-white border-[#003D7A] shadow-lg';
    all.innerHTML = '<span>Todas</span>';
    all.addEventListener('click', function () { onFilter(null, all); });
    container.appendChild(all);

    categories(products).forEach(function (cat) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wide border transition-all bg-white text-gray-600 border-gray-200 hover:border-[#0066CC]/40';
      btn.innerHTML = '<span>' + esc(cat) + '</span>';
      btn.addEventListener('click', function () { onFilter(cat, btn); });
      container.appendChild(btn);
    });
    return all;
  }

  function render(catalog) {
    var section = document.getElementById('produtos');
    var grid = document.getElementById('catalog-grid');
    var filters = document.getElementById('catalog-filters');
    var loading = document.getElementById('catalog-loading');
    if (!section || !grid || !window.PSCatalog) return;

    var products = catalog.products || [];
    grid.innerHTML = '';
    products.forEach(function (p) {
      grid.appendChild(buildArticle(p));
    });
    if (loading) loading.remove();

    document.dispatchEvent(new CustomEvent('ps-catalog-rendered', { detail: catalog }));

    if (filters && products.length) {
      var activeBtn = buildFilters(filters, products, function (cat, btn) {
        filters.querySelectorAll('button').forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('bg-gradient-to-br', on);
          b.classList.toggle('from-[#003D7A]', on);
          b.classList.toggle('to-[#0066CC]', on);
          b.classList.toggle('text-white', on);
          b.classList.toggle('border-[#003D7A]', on);
          b.classList.toggle('shadow-lg', on);
          b.classList.toggle('bg-white', !on);
          b.classList.toggle('text-gray-600', !on);
          b.classList.toggle('border-gray-200', !on);
        });
        grid.querySelectorAll('article').forEach(function (art) {
          var slug = art.dataset.slug;
          var prod = products.find(function (x) { return x.slug === slug; });
          if (!cat) {
            art.style.display = '';
            return;
          }
          art.style.display = prod && prod.category === cat ? '' : 'none';
        });
      });
      if (activeBtn) activeBtn.click();
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('catalog-grid')) return;
    PSCatalog.load()
      .then(render)
      .catch(function () {
        var loading = document.getElementById('catalog-loading');
        if (loading) loading.textContent = 'Nao foi possivel carregar o catalogo.';
      });
  });
})();

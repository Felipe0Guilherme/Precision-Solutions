(function () {
  'use strict';

  function slugify(text) {
    return (text || '').trim().toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function norm(s) {
    return slugify(s);
  }

  function waUrl(name, category) {
    var phone = (window.PS_CONFIG && window.PS_CONFIG.waPhone) || '551151033260';
    var msg = 'Olá! Gostaria de solicitar um orçamento para o produto:\n\n*' +
      name + '*\nCategoria: ' + category +
      '\n\nAguardo retorno. Obrigado!';
    return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(msg);
  }

  function getParams() {
    var p = new URLSearchParams(window.location.search);
    return {
      produto: p.get('produto') || '',
      category: p.get('category') || ''
    };
  }

  function setParams(params, replace) {
    var url = new URL(window.location.href);
    url.searchParams.delete('produto');
    url.searchParams.delete('category');
    if (params.produto) url.searchParams.set('produto', params.produto);
    if (params.category) url.searchParams.set('category', params.category);
    var method = replace ? 'replaceState' : 'pushState';
    window.history[method]({}, '', url.pathname + url.search);
  }

  function findProduct(catalog, slug) {
    return (catalog.products || []).find(function (p) { return p.slug === slug; }) || null;
  }

  function slugFromArticle(article, catalog) {
    if (article.dataset.slug) return article.dataset.slug;
    var img = article.querySelector('img[src*="/images/produtos/"]');
    if (!img || !img.src) return '';
    var file = img.src.split('/').pop().replace(/\.webp$/i, '');
    var products = catalog.products || [];
    var hit = null;

    hit = products.find(function (p) {
      return p.images && p.images.some(function (src) {
        return src.indexOf('/' + file + '.') !== -1 || src.endsWith('/' + file);
      });
    });
    if (hit) {
      article.dataset.slug = hit.slug;
      return hit.slug;
    }

    hit = products.find(function (p) { return p.slug === file; });
    if (hit) {
      article.dataset.slug = hit.slug;
      return hit.slug;
    }

    var m = file.match(/^(.+)-(\d+)$/);
    if (m) {
      hit = products.find(function (p) { return p.slug === m[1]; });
      if (hit) {
        article.dataset.slug = hit.slug;
        return hit.slug;
      }
    }

    return file;
  }

  function setActive(btn, active) {
    if (!btn) return;
    btn.classList.toggle('bg-gradient-to-br', active);
    btn.classList.toggle('from-[#003D7A]', active);
    btn.classList.toggle('to-[#0066CC]', active);
    btn.classList.toggle('text-white', active);
    btn.classList.toggle('border-[#003D7A]', active);
    btn.classList.toggle('shadow-lg', active);
    btn.classList.toggle('bg-white', !active);
    btn.classList.toggle('text-gray-600', !active);
    btn.classList.toggle('border-gray-200', !active);
  }

  function removeCardQuantity(articles) {
    articles.forEach(function (article) {
      article.querySelectorAll('span').forEach(function (span) {
        if (/^Qtd\.?$/i.test((span.textContent || '').trim())) {
          var block = span.closest('.border-t');
          if (block) block.remove();
        }
      });
    });
  }

  function openLightbox(images, startIndex, name) {
    var current = startIndex || 0;
    var overlay = document.createElement('div');
    overlay.className = 'ps-lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Visualizar imagem do produto');
    overlay.innerHTML =
      '<button type="button" class="ps-lightbox-close" aria-label="Fechar">&times;</button>' +
      '<button type="button" class="ps-lightbox-prev" aria-label="Imagem anterior">&#8249;</button>' +
      '<button type="button" class="ps-lightbox-next" aria-label="Próxima imagem">&#8250;</button>' +
      '<div class="ps-lightbox-stage"><img alt="" /></div>' +
      '<p class="ps-lightbox-caption"></p>';

    function render() {
      var img = overlay.querySelector('img');
      img.src = images[current];
      img.alt = name + ' - Imagem ' + (current + 1);
      overlay.querySelector('.ps-lightbox-caption').textContent =
        (current + 1) + ' / ' + images.length;
      overlay.querySelector('.ps-lightbox-prev').style.display =
        images.length > 1 ? '' : 'none';
      overlay.querySelector('.ps-lightbox-next').style.display =
        images.length > 1 ? '' : 'none';
    }

    function close() {
      overlay.remove();
      document.body.style.overflow = '';
    }

    overlay.querySelector('.ps-lightbox-close').addEventListener('click', close);
    overlay.querySelector('.ps-lightbox-prev').addEventListener('click', function () {
      current = (current - 1 + images.length) % images.length;
      render();
    });
    overlay.querySelector('.ps-lightbox-next').addEventListener('click', function () {
      current = (current + 1) % images.length;
      render();
    });
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });
    document.addEventListener('keydown', function onKey(e) {
      if (!document.body.contains(overlay)) {
        document.removeEventListener('keydown', onKey);
        return;
      }
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') { current = (current - 1 + images.length) % images.length; render(); }
      if (e.key === 'ArrowRight') { current = (current + 1) % images.length; render(); }
    });

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    render();
  }

  function buildGallery(images, name) {
    var wrap = document.createElement('div');
    wrap.className = 'w-full ps-detail-gallery';

    var main = document.createElement('div');
    main.className = 'ps-detail-gallery-main relative mb-3';

    if (!images || !images.length) {
      wrap.appendChild(main);
      return wrap;
    }

    var prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'ps-gallery-nav ps-gallery-nav-prev';
    prev.setAttribute('aria-label', 'Imagem anterior');
    prev.innerHTML = '&#8249;';

    var next = document.createElement('button');
    next.type = 'button';
    next.className = 'ps-gallery-nav ps-gallery-nav-next';
    next.setAttribute('aria-label', 'Próxima imagem');
    next.innerHTML = '&#8250;';

    var thumbs = document.createElement('div');
    thumbs.className = 'flex gap-2 flex-wrap justify-center';

    function updateThumbs(active) {
      thumbs.querySelectorAll('button').forEach(function (btn, i) {
        btn.classList.toggle('is-active', i === active);
      });
    }

    if (images.length === 1 || !window.PSInfiniteStrip) {
      var single = document.createElement('img');
      single.className = 'w-full h-full object-contain p-4 cursor-zoom-in';
      single.src = images[0];
      single.alt = name;
      single.addEventListener('click', function () { openLightbox(images, 0, name); });
      prev.style.display = 'none';
      next.style.display = 'none';
      main.appendChild(prev);
      main.appendChild(single);
      main.appendChild(next);
      wrap.appendChild(main);
      return wrap;
    }

    var strip = PSInfiniteStrip.create({
      count: images.length,
      viewportClass: 'ps-strip-viewport ps-detail-strip-viewport',
      renderSlide: function (i) {
        var im = document.createElement('img');
        im.src = images[i];
        im.alt = name + ' - Imagem ' + (i + 1);
        im.className = 'w-full h-full object-contain p-4 cursor-zoom-in';
        im.draggable = false;
        return im;
      },
      onChange: function (idx) { updateThumbs(idx); }
    });

    strip.el.addEventListener('click', function () {
      if (strip.didSwipeRecently()) return;
      openLightbox(images, strip.getIndex(), name);
    });

    prev.addEventListener('click', function (e) {
      e.stopPropagation();
      strip.goPrev();
    });
    next.addEventListener('click', function (e) {
      e.stopPropagation();
      strip.goNext();
    });

    images.forEach(function (src, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ps-detail-thumb w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border border-gray-200';
      var t = document.createElement('img');
      t.src = src;
      t.alt = '';
      t.className = 'w-full h-full object-contain p-1';
      btn.appendChild(t);
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        strip.goTo(i, true);
      });
      thumbs.appendChild(btn);
    });

    main.appendChild(strip.el);
    main.appendChild(prev);
    main.appendChild(next);
    wrap.appendChild(main);
    wrap.appendChild(thumbs);
    updateThumbs(0);
    return wrap;
  }

  function buildDetail(product) {
    var wa = waUrl(product.name, product.category);
    var root = document.createElement('div');
    root.id = 'ps-product-detail';
    root.className = 'bg-white rounded-2xl shadow-sm border border-gray-100';
    root.innerHTML =
      '<div class="ps-detail-grid gap-4 md:gap-6 lg:gap-8 p-3 md:p-4 lg:p-6">' +
        '<div class="flex items-start justify-center"><div class="w-full max-w-lg md:sticky md:top-28" data-gallery></div></div>' +
        '<div class="flex flex-col">' +
          '<div class="flex items-center gap-2 mb-3 md:mb-4">' +
            '<span class="text-[10px] md:text-xs px-3 md:px-4 py-1.5 bg-[#0066CC] text-white rounded-lg font-bold uppercase tracking-wider shadow-sm">' +
              product.category + '</span></div>' +
          '<h1 class="text-2xl md:text-3xl lg:text-4xl xl:text-5xl text-[#003D7A] mb-4 md:mb-6 leading-tight font-black">' +
            product.name + '</h1>' +
          '<div class="rich-text-content text-sm md:text-base lg:text-lg mb-6 md:mb-8" data-desc></div>' +
          '<div class="pt-4 md:pt-6 border-t border-gray-200 mt-auto">' +
            '<a data-wa-btn target="_blank" rel="noopener noreferrer" href="' + wa + '" class="w-full flex items-center justify-center gap-2 px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-[#0066CC] to-[#003D7A] hover:from-[#003D7A] hover:to-[#0066CC] text-white text-center rounded-xl transition-all text-sm md:text-base font-semibold shadow-lg hover:shadow-xl">' +
              'Solicitar Orçamento via WhatsApp</a>' +
          '</div></div></div>';

    root.querySelector('[data-gallery]').appendChild(buildGallery(product.images || [], product.name));
    root.querySelector('[data-desc]').innerHTML = product.description || '';
    return root;
  }

  function buildBreadcrumb(product, categorySlug) {
    var bar = document.createElement('div');
    bar.id = 'ps-product-breadcrumb';
    bar.className = 'bg-[#003D7A] py-3 md:py-5';
    bar.innerHTML =
      '<div class="max-w-7xl mx-auto px-3 md:px-4">' +
        '<nav class="flex items-center gap-2 text-white text-xs md:text-sm mb-2 flex-wrap">' +
          '<a href="/produtos/" class="hover:text-[#4A90E2] transition-colors">Produtos</a>' +
          '<span class="opacity-60">›</span>' +
          (product
            ? '<button type="button" data-bc-cat class="hover:text-[#4A90E2] transition-colors bg-transparent border-none text-white cursor-pointer p-0">' +
                product.category + '</button><span class="opacity-60">›</span>' +
              '<span class="opacity-80 line-clamp-1">' + product.name + '</span>'
            : '<span class="opacity-80">' + (categorySlug ? categorySlug.replace(/-/g, ' ') : 'Todos os Produtos') + '</span>') +
        '</nav>' +
        '<h2 class="text-white text-xl md:text-4xl leading-tight font-bold">' +
          (product ? product.name : 'Todos os Produtos') +
        '</h2></div>';

    if (product) {
      bar.querySelector('[data-bc-cat]').addEventListener('click', function () {
        setParams({ category: slugify(product.category) });
        renderView(window.__psCatalog);
      });
    }
    return bar;
  }

  function ensureDetailHost(section) {
    var shell = section.querySelector('.max-w-7xl');
    if (!shell) return null;
    var host = section.querySelector('[data-ps-detail-host]');
    if (!host) {
      host = document.createElement('div');
      host.setAttribute('data-ps-detail-host', '');
      host.className = 'ps-detail-root mx-auto px-3 md:px-4 py-3 md:py-4';
      shell.parentNode.insertBefore(host, shell.nextSibling);
    }
    return host;
  }

  function initCardGalleries(catalog) {
    var articles = catalog._articles || [];
    var bySlug = {};
    (catalog.products || []).forEach(function (p) { bySlug[p.slug] = p; });

    articles.forEach(function (article, i) {
      var slug = slugFromArticle(article, catalog) ||
        (catalog.products[i] && catalog.products[i].slug);
      if (slug) article.dataset.slug = slug;

      if (article.dataset.psGalleryBound === '1') return;
      var product = slug && bySlug[slug];
      if (!product || !product.images || !product.images.length) return;

      var images = product.images;
      var stage = article.querySelector('.relative.bg-transparent.overflow-hidden') ||
        article.querySelector('[class*="aspect-square"] .relative') ||
        article.querySelector('[class*="aspect-square"]');
      var img = article.querySelector('img[src*="/images/produtos/"]');
      if (!img || !stage) return;

      article.dataset.psGalleryBound = '1';

      var prevBtn = article.querySelector('.lucide-chevron-left');
      prevBtn = prevBtn && prevBtn.closest('button');
      var nextBtn = article.querySelector('.lucide-chevron-right');
      nextBtn = nextBtn && nextBtn.closest('button');

      if (prevBtn) {
        prevBtn.setAttribute('data-ps-gallery-nav', '');
        prevBtn.type = 'button';
      }
      if (nextBtn) {
        nextBtn.setAttribute('data-ps-gallery-nav', '');
        nextBtn.type = 'button';
      }

      var counter = stage.querySelector('[class*="bg-black"]');
      var dotsWrap = stage.querySelector('.flex.gap-1');
      var imgClass = img.className;
      var imgHost = stage;

      function rebuildDots(active) {
        if (!dotsWrap) return;
        dotsWrap.innerHTML = '';
        images.forEach(function (_, idx) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.setAttribute('data-ps-gallery-nav', '');
          dot.className = 'h-1 rounded-full transition-all ' +
            (idx === active ? 'bg-[#0066CC] w-3' : 'bg-gray-300 w-1');
          dot.setAttribute('aria-label', 'Imagem ' + (idx + 1));
          dot.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (strip) strip.goTo(idx, true);
          });
          dotsWrap.appendChild(dot);
        });
      }

      function onIndexChange(idx) {
        if (counter) counter.textContent = (idx + 1) + '/' + images.length;
        rebuildDots(idx);
      }

      var strip = null;

      if (images.length <= 1) {
        if (prevBtn) prevBtn.style.display = 'none';
        if (nextBtn) nextBtn.style.display = 'none';
        if (dotsWrap) dotsWrap.style.display = 'none';
        if (counter) counter.style.display = 'none';
        img.src = images[0];
        return;
      }

      if (prevBtn) prevBtn.style.display = '';
      if (nextBtn) nextBtn.style.display = '';
      if (dotsWrap) dotsWrap.style.display = '';
      if (counter) counter.style.display = '';

      var touchWrap = img.closest('[style*="touch-action"]') || img.parentElement;
      if (touchWrap && touchWrap !== stage) touchWrap.remove();
      else img.remove();

      stage.style.position = 'relative';

      if (window.PSInfiniteStrip) {
        strip = PSInfiniteStrip.create({
          count: images.length,
          viewportClass: 'ps-strip-viewport ps-card-strip-viewport',
          renderSlide: function (i) {
            var im = document.createElement('img');
            im.src = images[i];
            im.alt = product.name + ' - Imagem ' + (i + 1);
            im.className = imgClass;
            im.draggable = false;
            im.style.cursor = 'pointer';
            return im;
          },
          onChange: onIndexChange
        });
        stage.insertBefore(strip.el, stage.firstChild);
        article._psStrip = strip;
      } else {
        var fallback = document.createElement('img');
        fallback.className = imgClass;
        fallback.src = images[0];
        stage.appendChild(fallback);
      }

      if (prevBtn && strip) {
        prevBtn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          strip.goPrev();
        });
      }
      if (nextBtn && strip) {
        nextBtn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          strip.goNext();
        });
      }

      onIndexChange(0);
    });
  }

  function applyCategoryFilter(catalog, catSlug) {
    var articles = catalog._articles || [];
    if (!catSlug) {
      articles.forEach(function (a) { a.style.display = ''; });
      return;
    }
    var target = norm(catSlug);
    var bySlug = {};
    (catalog.products || []).forEach(function (p) { bySlug[p.slug] = p; });
    articles.forEach(function (article) {
      var slug = article.dataset.slug;
      var p = slug && bySlug[slug];
      article.style.display = p && norm(p.category) === target ? '' : 'none';
    });
  }

  function init(catalog) {
    var section = document.getElementById('produtos');
    if (!section) return;

    window.__psCatalog = catalog;

    var articles = Array.prototype.slice.call(section.querySelectorAll('article'));
    catalog._articles = articles;

    removeCardQuantity(articles);
    initCardGalleries(catalog);

    var catalogRow = section.querySelector('.flex.gap-6');
    var mobileCats = section.querySelector('.lg\\:hidden.mb-4, .lg\\:hidden[class*="mb-4"]') ||
      section.querySelector('[class*="lg:hidden"][class*="mb-4"]');
    var detailHost = ensureDetailHost(section);

    section.addEventListener('click', function (e) {
      if (section.classList.contains('ps-detail-mode')) return;
      if (e.target.closest('[data-ps-gallery-nav]')) return;
      if (e.target.closest('button')) return;
      var article = e.target.closest('article');
      if (!article) return;
      if (article._psStrip && article._psStrip.didSwipeRecently()) return;
      var slug = slugFromArticle(article, catalog);
      if (!slug) return;
      e.preventDefault();
      setParams({ produto: slug });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderView(catalog);
    });

    function bindFilters(container) {
      if (!container) return;
      var buttons = container.querySelectorAll('button');
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var label = btn.querySelector('span');
          var text = label ? label.textContent.trim() : btn.textContent.trim();
          var showAll = /todas/i.test(text);
          buttons.forEach(function (b) { setActive(b, b === btn); });
          if (showAll) {
            setParams({}, true);
          } else {
            setParams({ category: slugify(text) }, true);
          }
          renderView(catalog);
        });
      });
    }

    bindFilters(section.querySelector('aside .space-y-2'));
    bindFilters(section.querySelector('.scrollbar-hide'));

    function renderView(cat) {
      var par = getParams();
      var sel = par.produto ? findProduct(cat, par.produto) : null;
      var showDetail = !!sel;

      var oldBar = document.getElementById('ps-product-breadcrumb');
      var oldDetail = document.getElementById('ps-product-detail');
      if (oldBar) oldBar.remove();
      if (oldDetail) oldDetail.remove();
      if (detailHost) detailHost.innerHTML = '';

      section.classList.toggle('ps-detail-mode', showDetail);

      if (catalogRow) catalogRow.style.display = showDetail ? 'none' : '';
      if (mobileCats) mobileCats.style.display = showDetail ? 'none' : '';
      var catalogGrid = document.getElementById('catalog-grid');
      var catalogFilters = document.getElementById('catalog-filters');
      if (catalogGrid) catalogGrid.style.display = showDetail ? 'none' : '';
      if (catalogFilters) catalogFilters.style.display = showDetail ? 'none' : '';

      if (showDetail) {
        section.insertBefore(buildBreadcrumb(sel), section.firstChild);
        if (detailHost) {
          detailHost.style.display = '';
          detailHost.appendChild(buildDetail(sel));
        }
      } else {
        if (detailHost) detailHost.style.display = 'none';
        applyCategoryFilter(cat, par.category);
        initCardGalleries(cat);
        if (par.category) {
          section.insertBefore(buildBreadcrumb(null, par.category), section.firstChild);
        }
      }
    }

    window.addEventListener('popstate', function () { renderView(catalog); });
    renderView(catalog);
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('produtos')) return;
    if (!window.PSCatalog) return;
    if (document.getElementById('catalog-grid')) {
      document.addEventListener(
        'ps-catalog-rendered',
        function (e) {
          init(e.detail);
        },
        { once: true }
      );
      return;
    }
    PSCatalog.load().then(init).catch(function () {});
  });
})();

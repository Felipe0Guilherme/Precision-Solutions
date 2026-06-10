(function () {
  'use strict';

  function initMobileMenu() {
    var btn = document.querySelector('[aria-label="Abrir menu"]');
    if (!btn || document.getElementById('mobile-menu-panel')) return;

    var header = btn.closest('header');
    var desktopNav = header.querySelector('nav[aria-label]');
    if (!desktopNav) return;

    var overlay = document.createElement('div');
    overlay.id = 'mobile-menu-overlay';
    overlay.style.cssText = [
      'position:fixed;inset:0;z-index:40;background:rgba(0,0,0,0.5);',
      'opacity:0;transition:opacity 0.25s;pointer-events:none;'
    ].join('');
    document.body.appendChild(overlay);

    var panel = document.createElement('div');
    panel.id = 'mobile-menu-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Menu de navegação');
    panel.style.cssText = [
      'position:fixed;top:0;right:0;bottom:0;z-index:50;',
      'width:280px;max-width:85vw;',
      'background:#fff;box-shadow:-4px 0 20px rgba(0,0,0,.15);',
      'transform:translateX(100%);transition:transform 0.3s cubic-bezier(.4,0,.2,1);',
      'overflow-y:auto;padding:1.5rem 1.25rem;display:flex;flex-direction:column;gap:0.25rem;'
    ].join('');

    var links = desktopNav.querySelectorAll('a[href]');
    var currentPath = window.location.pathname;

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Fechar menu');
    closeBtn.style.cssText = [
      'align-self:flex-end;padding:0.5rem;color:#003D7A;',
      'background:none;border:none;cursor:pointer;margin-bottom:0.75rem;'
    ].join('');
    closeBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
    panel.appendChild(closeBtn);

    links.forEach(function (a) {
      var href = a.getAttribute('href');
      if (/wa\.me/i.test(href || '') || /Fale Conosco/i.test(a.textContent)) return;

      var item = document.createElement('a');
      item.href = href;
      item.textContent = a.textContent.trim().replace(/\s+/g, ' ');

      var isActive = currentPath === href ||
        (href !== '/' && currentPath.startsWith(href));

      item.style.cssText = [
        'display:block;padding:0.875rem 1rem;',
        'font-family:Montserrat,sans-serif;font-size:0.875rem;',
        'font-weight:600;text-transform:uppercase;letter-spacing:.05em;',
        'border-radius:0.5rem;text-decoration:none;transition:background .2s,color .2s;',
        isActive
          ? 'background:#003D7A;color:#fff;'
          : 'color:#003D7A;background:transparent;'
      ].join('');

      item.addEventListener('mouseover', function () {
        if (!isActive) { this.style.background = '#EFF6FF'; }
      });
      item.addEventListener('mouseout', function () {
        if (!isActive) { this.style.background = 'transparent'; }
      });

      panel.appendChild(item);
    });

    var waLink = document.createElement('a');
    waLink.href = 'https://wa.me/551151033260?text=Ol%C3%A1!%20Gostaria%20de%20saber%20mais%20sobre%20os%20produtos%20e%20servi%C3%A7os%20da%20Precision%20Solutions.';
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    waLink.textContent = 'Fale Conosco';
    waLink.style.cssText = [
      'display:block;margin-top:0.75rem;padding:0.875rem 1rem;',
      'background:#003D7A;color:#fff;border-radius:0.5rem;',
      'font-family:Montserrat,sans-serif;font-size:0.875rem;',
      'font-weight:700;text-transform:uppercase;letter-spacing:.05em;',
      'text-align:center;text-decoration:none;transition:background .2s;'
    ].join('');
    waLink.addEventListener('mouseover', function () { this.style.background = '#005AB5'; });
    waLink.addEventListener('mouseout', function () { this.style.background = '#003D7A'; });
    panel.appendChild(waLink);

    document.body.appendChild(panel);

    function openMenu() {
      overlay.style.opacity = '1';
      overlay.style.pointerEvents = 'auto';
      panel.style.transform = 'translateX(0)';
      btn.setAttribute('aria-expanded', 'true');
      btn.setAttribute('aria-label', 'Fechar menu');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeMenu() {
      overlay.style.opacity = '0';
      overlay.style.pointerEvents = 'none';
      panel.style.transform = 'translateX(100%)';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Abrir menu');
      document.body.style.overflow = '';
      btn.focus();
    }

    btn.addEventListener('click', function () {
      var isOpen = btn.getAttribute('aria-expanded') === 'true';
      isOpen ? closeMenu() : openMenu();
    });

    closeBtn.addEventListener('click', closeMenu);
    overlay.addEventListener('click', closeMenu);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        closeMenu();
      }
    });
  }

  function initHeaderScroll() {
    var header = document.querySelector('header');
    if (!header) return;

    function onScroll() {
      if (window.scrollY > 10) {
        header.style.boxShadow = '0 2px 12px rgba(0,0,0,.1)';
      } else {
        header.style.boxShadow = '';
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initNavActive() {
    var page = document.body.dataset.page;
    if (!page) return;
    document.querySelectorAll('header nav a[data-nav]').forEach(function (a) {
      var match = a.dataset.nav === page;
      var underline = a.querySelector('span.absolute');
      if (match) {
        a.classList.remove('text-[#003D7A]/55');
        a.classList.add('text-[#003D7A]');
        if (underline) underline.classList.replace('w-0', 'w-full');
      }
    });
  }

  function initWhatsAppFloat() {
    var btn = document.querySelector('button[aria-label="Entre em contato via WhatsApp"]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      window.open(
        'https://wa.me/551151033260?text=' + encodeURIComponent(
          'Olá! Gostaria de saber mais sobre os produtos e serviços da Precision Solutions.'
        ),
        '_blank',
        'noopener,noreferrer'
      );
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavActive();
    initMobileMenu();
    initHeaderScroll();
    initWhatsAppFloat();
  });
})();

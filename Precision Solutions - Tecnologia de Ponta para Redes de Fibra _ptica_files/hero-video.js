(function () {
  'use strict';

  var CROSSFADE = 1.8;
  var VISIBLE_OPACITY = 0.38;

  function setOpacity(video, value) {
    video.style.opacity = String(value);
    video.classList.remove('opacity-0', 'opacity-30');
    if (value <= 0) video.classList.add('opacity-0');
  }

  function prepareVideo(v) {
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    v.loop = false;
    v.autoplay = false;
    v.style.transitionProperty = 'opacity';
    v.style.transitionTimingFunction = 'ease-in-out';
    v.style.transitionDuration = String(CROSSFADE * 1000) + 'ms';
    setOpacity(v, 0);
  }

  function tryPlay(v) {
    var p = v.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () {});
    }
  }

  function initPair(videos) {
    if (!videos.length) return;

    if (videos.length === 1) {
      var solo = videos[0];
      prepareVideo(solo);
      solo.loop = true;
      function showSolo() {
        setOpacity(solo, VISIBLE_OPACITY);
        tryPlay(solo);
      }
      solo.addEventListener('loadeddata', showSolo, { once: true });
      if (solo.readyState >= 2) showSolo();
      return;
    }

    var active = 0;
    prepareVideo(videos[0]);
    prepareVideo(videos[1]);

    function crossfade() {
      var next = 1 - active;
      var out = videos[active];
      var inn = videos[next];
      setOpacity(inn, VISIBLE_OPACITY);
      tryPlay(inn);
      setOpacity(out, 0);
      out.pause();
      out.currentTime = 0;
      active = next;
    }

    function start() {
      setOpacity(videos[0], VISIBLE_OPACITY);
      tryPlay(videos[0]);
    }

    function startMonitor() {
      var v = videos[active];
      if (!v || v.loop) return;
      var check = function () {
        if (v.duration && v.duration - v.currentTime < CROSSFADE + 0.15) {
          crossfade();
        }
      };
      v.addEventListener('timeupdate', check);
    }

    videos[0].addEventListener('loadeddata', function onReady() {
      videos[0].removeEventListener('loadeddata', onReady);
      start();
    }, { once: true });

    videos[0].addEventListener('play', startMonitor);
    videos[0].addEventListener('ended', crossfade);
    videos[1].addEventListener('ended', crossfade);

    if (videos[0].readyState >= 2) start();
  }

  function findHeroWrap(source) {
    var el = source.parentElement;
    while (el) {
      if (el.querySelector && el.querySelectorAll('video source[src*="hero-compressed"]').length >= 1) {
        var videos = el.querySelectorAll('video');
        if (videos.length) return el;
      }
      el = el.parentElement;
    }
    return null;
  }

  function boot() {
    var seen = new Set();
    document.querySelectorAll('video source[src*="hero-compressed"]').forEach(function (source) {
      var wrap = source.closest('[data-ps-hero-video]') || findHeroWrap(source);
      if (!wrap || seen.has(wrap)) return;
      seen.add(wrap);
      var videos = Array.prototype.slice.call(wrap.querySelectorAll('video'));
      if (videos.length) initPair(videos);
    });
  }

  function pauseWhenHidden() {
    document.addEventListener('visibilitychange', function () {
      document.querySelectorAll('[data-ps-hero-video] video').forEach(function (v) {
        if (document.hidden) {
          v.pause();
        } else if (parseFloat(v.style.opacity) > 0.05) {
          tryPlay(v);
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      boot();
      pauseWhenHidden();
    });
  } else {
    boot();
    pauseWhenHidden();
  }
})();

(function (global) {
  'use strict';

  var cfg = global.PS_CONFIG || {};
  var cache = null;
  var pending = null;

  function load() {
    if (cache) return Promise.resolve(cache);
    if (pending) return pending;
    var url = (cfg.productsUrl || '/js/products.json') + '?v=' + (cfg.assetVer || '');
    pending = fetch(url)
      .then(function (r) {
        if (!r.ok) throw new Error('products.json');
        return r.json();
      })
      .then(function (data) {
        cache = data;
        return data;
      })
      .finally(function () {
        pending = null;
      });
    return pending;
  }

  global.PSCatalog = { load: load };
})(window);

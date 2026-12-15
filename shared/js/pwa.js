// Web app instalable: registra el service worker y, en el launcher, muestra el botón «Instalar app».
(function () {
  var script = document.currentScript;
  var root = new URL('../../', script ? script.src : location.href); // raíz del kit
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(new URL('sw.js', root), { scope: root.pathname }).catch(function () {});
    });
  }

  var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var isLauncher = /\/demo\/?(index\.html)?$/.test(location.pathname);
  if (standalone || !isLauncher) return;

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = '⬇ Instalar app';
  btn.setAttribute('aria-label', 'Instalar el kit como app');
  btn.style.cssText = 'position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:50;' +
    'padding:12px 18px;border-radius:999px;border:1px solid #e6c169;background:#0b1b3f;color:#f7dc93;' +
    'font:600 15px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.45);cursor:pointer;display:none';

  var deferred = null;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e; btn.style.display = 'block';
  });
  window.addEventListener('appinstalled', function () { btn.style.display = 'none'; });

  btn.addEventListener('click', function () {
    if (deferred) { deferred.prompt(); deferred.userChoice.finally(function () { deferred = null; btn.style.display = 'none'; }); return; }
    alert(ios
      ? 'Para instalar en iPhone o iPad:\n1. Abre este enlace en Safari.\n2. Toca el botón Compartir (cuadro con flecha).\n3. Elige «Agregar a inicio».'
      : 'Para instalar: abre el menú del navegador (⋮) y elige «Instalar app» o «Agregar a la pantalla de inicio».');
  });

  document.addEventListener('DOMContentLoaded', function () {
    document.body.appendChild(btn);
    if (ios) btn.style.display = 'block';
  });
})();

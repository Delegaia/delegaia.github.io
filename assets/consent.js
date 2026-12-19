/* Delegaia · Google Analytics 4 con consentimiento previo (RGPD + LSSI art. 22, guía AEPD 2023).
   - GA solo se carga si el visitante pulsa «Aceptar». Sin ID configurado, no hace nada.
   - «Aceptar» y «Rechazar» con el mismo peso visual; la elección se puede cambiar
     desde cualquier enlace con data-cookies (pie de página y aviso legal).
   - La elección se guarda 6 meses en localStorage (no es una cookie de seguimiento). */
(function () {
  var GA_ID = 'G-BN9B5QE6M1'; // ← Pegar aquí el ID de medición de Google Analytics (formato G-XXXXXXXXXX)
  var KEY = 'dg-consent', MAX_AGE = 1000 * 60 * 60 * 24 * 182;
  if (!/^G-[A-Z0-9]+$/.test(GA_ID)) return;

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY));
      if (v && Date.now() - v.t < MAX_AGE) return v.a;
    } catch (e) {}
    return null;
  }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify({ a: a, t: Date.now() })); } catch (e) {} }

  function loadGA() {
    if (window.__dgGA) return; window.__dgGA = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA_ID);
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }
  function clearGA() {
    // Borra las cookies _ga* si el visitante retira el consentimiento.
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^_ga/.test(n)) {
        ['', '; domain=.delegaia.es', '; domain=delegaia.es'].forEach(function (d) {
          document.cookie = n + '=; Max-Age=0; path=/' + d;
        });
      }
    });
  }

  var css = '.dgc{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;' +
    'background:#131b2b;color:#eef1f6;border:1px solid rgba(255,255,255,.13);border-radius:18px;padding:18px 20px;' +
    'box-shadow:0 18px 50px rgba(0,0,0,.45);font:15px/1.5 Inter,system-ui,sans-serif}' +
    '.dgc p{margin:0 0 14px;color:#c9cfdb}.dgc a{color:#5eead4}' +
    '.dgc .b{display:flex;gap:10px}.dgc button{flex:1;cursor:pointer;font:600 15px Inter,system-ui,sans-serif;' +
    'padding:11px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:#172033;color:#eef1f6}' +
    '.dgc button:hover{border-color:#2dd4bf}.dgc button:focus-visible{outline:2px solid #5eead4;outline-offset:2px}';

  function banner() {
    if (document.querySelector('.dgc')) return;
    if (!document.getElementById('dgc-css')) {
      var st = document.createElement('style'); st.id = 'dgc-css'; st.textContent = css; document.head.appendChild(st);
    }
    var d = document.createElement('div');
    d.className = 'dgc'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookies');
    d.innerHTML = '<p>Usamos cookies de <strong>Google Analytics</strong> solo para saber cuántas personas visitan la web ' +
      'y qué páginas les sirven. Nada de publicidad. Puedes aceptarlas o rechazarlas, y cambiar de opinión cuando quieras. ' +
      '<a href="/legal.html#cookies">Más información</a>.</p>' +
      '<div class="b"><button type="button" data-a="0">Rechazar</button><button type="button" data-a="1">Aceptar</button></div>';
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.getAttribute('data-a') === '1';
      save(a); d.remove();
      if (a) loadGA(); else if (window.__dgGA) { clearGA(); location.reload(); } else clearGA();
    });
    document.body.appendChild(d);
  }

  function init() {
    var a = read();
    if (a === true) loadGA(); else if (a === null) banner();
    document.addEventListener('click', function (e) {
      var l = e.target.closest('[data-cookies]'); if (!l) return;
      e.preventDefault(); banner();
    });
    document.querySelectorAll('[data-cookies]').forEach(function (l) { l.hidden = false; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

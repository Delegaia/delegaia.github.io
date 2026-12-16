// Solo para la página de prueba: botón para comparar el tono original con dos versiones más claras
(() => {
  const h = document.documentElement, box = document.createElement('div');
  box.className = 'tema-sw'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Tono de fondo');
  box.innerHTML = '<button type="button" data-t="">Original</button><button type="button" data-t="t1">Más claro</button><button type="button" data-t="t2">Aún más claro</button>';
  const cur = () => h.classList.contains('t1') ? 't1' : h.classList.contains('t2') ? 't2' : '';
  const sync = () => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === cur())));
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; h.classList.remove('t1', 't2'); if (b.dataset.t) h.classList.add(b.dataset.t); sync(); });
  sync(); document.body.appendChild(box);
})();

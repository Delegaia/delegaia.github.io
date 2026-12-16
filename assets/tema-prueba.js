// Solo para la página de prueba: botón para comparar el tema claro y el oscuro
(() => {
  const h = document.documentElement, box = document.createElement('div');
  box.className = 'tema-sw'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Tema de la web');
  box.innerHTML = '<button type="button" data-t="claro">Claro</button><button type="button" data-t="oscuro">Oscuro</button>';
  const sync = () => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(h.classList.contains('claro') === (b.dataset.t === 'claro'))));
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; h.classList.toggle('claro', b.dataset.t === 'claro'); sync(); });
  sync(); document.body.appendChild(box);
})();

// Asistente de demostración de Delegaia. Por decisión de Alejandro (12-dic) la interfaz no dice «IA»; si el usuario lo pregunta, el asistente responde con la verdad (prompt en el worker). Sin cookies ni almacenamiento: la conversación vive solo en esta pestaña.
(() => {
  const API = 'https://delegaia-polibarber.delegaia-bots.workers.dev/web/chat';
  const css = `
.dchat-btn{position:fixed;right:20px;bottom:88px;z-index:60;display:flex;align-items:center;gap:8px;padding:11px 16px;border-radius:99px;border:1px solid var(--line2,#333);background:var(--card,#0c1019);color:var(--fg,#eef1f6);font:600 14px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.45)}
.dchat-btn i{width:9px;height:9px;border-radius:50%;background:var(--acc,#2dd4bf);box-shadow:0 0 0 4px rgba(45,212,191,.18)}
.dchat{position:fixed;right:20px;bottom:88px;z-index:61;width:min(380px,calc(100vw - 32px));height:min(560px,calc(100vh - 120px));display:none;flex-direction:column;border-radius:18px;border:1px solid var(--line2,#333);background:var(--bg2,#090c15);box-shadow:0 20px 60px rgba(0,0,0,.6);overflow:hidden;font-family:Inter,system-ui,sans-serif}
.dchat.open{display:flex}
.dchat .dh{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid var(--line,#222)}
.dchat .dh b{font-size:15px}.dchat .dh small{display:block;color:var(--mute,#8c94a8);font-size:12px;font-weight:400}
.dchat .dh button{background:none;border:0;color:var(--mute,#8c94a8);font-size:20px;cursor:pointer;padding:4px 8px}
.dchat .msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
.dchat .m{max-width:86%;padding:10px 13px;border-radius:14px;font-size:14.5px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word}
.dchat .m.a{background:var(--card2,#10151f);border:1px solid var(--line,#222);align-self:flex-start;border-bottom-left-radius:4px}
.dchat .m.u{background:var(--acc,#2dd4bf);color:var(--acc-ink,#04201c);align-self:flex-end;border-bottom-right-radius:4px}
.dchat .m.w{color:var(--mute,#8c94a8)}
.dchat .sug{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px}
.dchat .sug button{font:500 12.5px Inter,system-ui,sans-serif;color:var(--fg,#eef1f6);background:none;border:1px solid var(--line2,#333);border-radius:99px;padding:6px 11px;cursor:pointer}
.dchat .df{display:flex;gap:8px;padding:12px;margin:0;max-width:none;background:none;border-radius:0;box-shadow:none;border-top:1px solid var(--line,#222)}
.dchat textarea{flex:1;resize:none;height:42px;max-height:110px;padding:10px 12px;border-radius:12px;border:1px solid var(--line2,#333);background:var(--card,#0c1019);color:var(--fg,#eef1f6);font:14.5px Inter,system-ui,sans-serif}
.dchat .df button{border:0;border-radius:12px;padding:0 16px;background:var(--acc,#2dd4bf);color:var(--acc-ink,#04201c);font:600 14px Inter,system-ui,sans-serif;cursor:pointer}
.dchat .df button:disabled{opacity:.5;cursor:default}
.dchat .legal{font-size:11px;color:var(--dim,#5b6377);padding:0 14px 10px;line-height:1.4}
.dchat .legal a{color:inherit}
@media (max-width:520px){.dchat{right:16px;left:16px;width:auto;bottom:80px;height:calc(100vh - 110px)}.dchat-btn{right:16px;bottom:80px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const btn = document.createElement('button');
  btn.className = 'dchat-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Abrir el asistente de Delegaia');
  btn.innerHTML = '<i></i>Pregunta a nuestro asistente';
  const box = document.createElement('div');
  box.className = 'dchat'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Asistente de Delegaia');
  box.innerHTML = `<div class="dh"><div><b>Asistente de Delegaia</b><small>Responde al momento</small></div><button type="button" aria-label="Cerrar">×</button></div>
<div class="msgs" aria-live="polite"></div>
<div class="sug"></div>
<p class="legal">Puede equivocarse: los precios y plazos definitivos te los damos por escrito. No guardamos la conversación; no compartas datos personales. <a href="/legal.html">Privacidad</a></p>
<form class="df"><textarea rows="1" maxlength="600" placeholder="Escribe tu pregunta…" aria-label="Tu mensaje"></textarea><button type="submit">Enviar</button></form>`;
  document.body.append(btn, box);

  const msgs = box.querySelector('.msgs'), sug = box.querySelector('.sug'), form = box.querySelector('form'),
        ta = box.querySelector('textarea'), send = form.querySelector('button');
  const historial = [];
  const pinta = (txt, cls) => { const d = document.createElement('div'); d.className = 'm ' + cls; d.textContent = txt; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; };
  pinta('¡Hola! Soy el asistente de Delegaia. Cuéntame a qué se dedica tu empresa y te digo cómo podríamos ayudarte a conseguir más clientes o ahorrar tiempo.', 'a');
  ['¿Qué hacéis exactamente?', 'Tengo un restaurante', '¿Cuánto cuesta una web?', '¿Gestionáis redes sociales?'].forEach(t => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
    b.addEventListener('click', () => { ta.value = t; form.requestSubmit(); }); sug.appendChild(b);
  });

  async function enviar(texto) {
    historial.push({ role: 'user', content: texto });
    pinta(texto, 'u'); sug.remove();
    const espera = pinta('Escribiendo…', 'a w');
    send.disabled = true;
    let r = 'No he podido conectar. Escríbenos por WhatsApp al +34 611 08 46 04 o a alejandro@delegaia.es.';
    try {
      const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mensajes: historial.slice(-12) }) });
      const j = await res.json(); if (j.respuesta) r = j.respuesta;
    } catch (e) { /* se muestra el mensaje por defecto */ }
    espera.remove(); pinta(r, 'a'); historial.push({ role: 'assistant', content: r });
    send.disabled = false; ta.focus();
  }
  form.addEventListener('submit', e => { e.preventDefault(); const t = ta.value.trim(); if (!t || send.disabled) return; ta.value = ''; enviar(t.slice(0, 600)); });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  const abrir = on => { box.classList.toggle('open', on); btn.style.display = on ? 'none' : ''; if (on) ta.focus(); };
  btn.addEventListener('click', () => abrir(true));
  box.querySelector('.dh button').addEventListener('click', () => abrir(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('open')) abrir(false); });
})();

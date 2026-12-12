// ===== Delegaia · animaciones del tema «horizonte» =====
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString('es-ES');

// Entrada: la portada espera a que carguen letra e imágenes y aparece de una vez (máx. 2,5 s)
(() => {
  const veil = document.querySelector('.intro-veil'); if (!veil) { document.body.classList.add('ready'); return; }
  const t0 = performance.now(); let done = false;
  const go = () => { if (done) return; done = true;
    setTimeout(() => { document.body.classList.add('ready'); dispatchEvent(new Event('delegaia:ready')); }, Math.max(0, 450 - (performance.now() - t0))); };
  Promise.all([new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })), document.fonts ? document.fonts.ready : 0]).then(go);
  setTimeout(go, 2500);
})();


// Navegación: fondo al hacer scroll y menú móvil
const nav = document.querySelector('nav');
const burger = document.querySelector('.burger'), links = document.querySelector('.links');
burger?.addEventListener('click', () => links.classList.toggle('open'));
links?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

// Estrellas del cielo
const sky = document.querySelector('.stars');
if (sky) for (let k = 0; k < 46; k++) {
  const s = document.createElement('i');
  s.style.left = Math.random() * 100 + '%'; s.style.top = Math.random() * 62 + '%';
  s.style.animationDelay = (Math.random() * 5).toFixed(2) + 's'; s.style.animationDuration = (3 + Math.random() * 4).toFixed(2) + 's';
  sky.appendChild(s);
}

// El «sol»: la luz recorre el borde del círculo siguiendo al ratón, con destello
const hz = document.querySelector('.horizon'), hero = document.querySelector('.hero'), pl = document.querySelector('.planet');
if (hz && hero && pl) {
  const UP = -Math.PI / 2, LIM = 1.1;
  let ta = UP, ca = UP, tg = .55, cg = .55;
  hero.addEventListener('pointermove', e => {
    const r = pl.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    ta = Math.max(UP - LIM, Math.min(UP + LIM, Math.atan2(e.clientY - cy, e.clientX - cx)));
    const d = Math.abs(Math.hypot(e.clientX - cx, e.clientY - cy) - r.width / 2);
    tg = .6 + .8 * Math.max(0, 1 - d / 520);
  });
  hero.addEventListener('pointerleave', () => { ta = UP; tg = .55 });
  (function loop() {
    ca += (ta - ca) * (reduce ? 1 : .1); cg += (tg - cg) * .12;
    const R = pl.offsetWidth / 2, px = R + R * Math.cos(ca), py = R + R * Math.sin(ca);
    const pr = pl.getBoundingClientRect(), hr = hz.getBoundingClientRect();
    pl.style.setProperty('--px', px.toFixed(1) + 'px'); pl.style.setProperty('--py', py.toFixed(1) + 'px');
    hz.style.setProperty('--ax', (pr.left - hr.left + px).toFixed(1) + 'px'); hz.style.setProperty('--ay', (pr.top - hr.top + py).toFixed(1) + 'px');
    hz.style.setProperty('--rot', (ca + Math.PI / 2).toFixed(4) + 'rad'); hz.style.setProperty('--glow', cg.toFixed(3));
    if (!reduce) requestAnimationFrame(loop);
  })();
}

// Tarjetas: foco de luz que sigue al ratón
document.querySelectorAll('.card').forEach(c => c.addEventListener('pointermove', e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--x', (e.clientX - r.left) + 'px'); c.style.setProperty('--y', (e.clientY - r.top) + 'px');
}));

// Contadores que suben
function countUp(el) {
  const to = +el.dataset.count, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
  if (reduce) return;
  const t0 = performance.now(), dur = 1400;
  (function f(t) { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = pre + fmt(to * e) + suf; if (p < 1) requestAnimationFrame(f); })(t0);
}

// Gráficos de barras
function bars(el, vals, hi) {
  if (!el.children.length) vals.forEach(() => el.appendChild(document.createElement('i')));
  const max = Math.max(...vals) || 1;
  [...el.children].forEach((b, k) => { b.style.height = (vals[k] / max * 100) + '%'; b.classList.toggle('hl', hi(k)); });
}
const pchart = $('pchart');
const pvals = [38, 52, 47, 66, 58, 81, 74, 69, 88, 96, 112, 104];

// Aparición al hacer scroll
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target; el.classList.add('in'); io.unobserve(el);
  el.querySelectorAll('[data-count]').forEach(countUp);
  if (el === panel && pchart) setTimeout(() => bars(pchart, pvals, k => k % 3 === 2 || k === 10), 250);
  if (el.id === 'tasks') runTasks();
  if (el.id === 'chat') runChat();
}), { threshold: .18 });
const panel = document.querySelector('.panel');
document.querySelectorAll('.rv, .panel, #tasks, #chat').forEach(el => io.observe(el));
if (reduce && pchart) bars(pchart, pvals, k => k % 3 === 2 || k === 10);

// Scroll: panel que se endereza, barra de navegación y línea del proceso
const stepsEl = $('steps');
function onScroll() {
  nav.classList.toggle('scrolled', scrollY > 10);
  if (panel && !reduce) {
    const r = panel.getBoundingClientRect(), vh = innerHeight;
    const p = Math.max(0, Math.min(1, (vh - r.top) / (vh * .75)));
    panel.style.setProperty('--rx', (22 * (1 - p)).toFixed(2) + 'deg');
    panel.style.setProperty('--sc', (.92 + .08 * p).toFixed(3));
  }
  if (stepsEl) {
    const r = stepsEl.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (innerHeight * .8 - r.top) / (r.height + innerHeight * .3)));
    stepsEl.style.setProperty('--prog', (reduce ? 100 : p * 100) + '%');
  }
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Flujo animado del panel
const steps = [...document.querySelectorAll('.flow .step')];
let si = 0;
function tick() {
  if (!steps.length) return;
  if (si === 0) steps.forEach(s => s.classList.remove('on', 'done'));
  steps[si].classList.add('on');
  if (si > 0) { steps[si - 1].classList.remove('on'); steps[si - 1].classList.add('done'); }
  si++;
  if (si === steps.length) {
    const last = steps[steps.length - 1];
    setTimeout(() => { last.classList.remove('on'); last.classList.add('done'); }, 900);
    si = 0; setTimeout(tick, 2800);
  } else setTimeout(tick, 1100);
}
if (!reduce) setTimeout(tick, 900); else steps.forEach(s => s.classList.add('done'));

// Mini chat del Asistente 24/7
let chatOn = false;
function runChat() {
  const chat = $('chat'); if (!chat || chatOn) return; chatOn = true;
  const msgs = [...chat.querySelectorAll('.m')], typing = chat.querySelector('.typing');
  if (reduce) { msgs.forEach(m => m.classList.add('show')); return; }
  const play = () => {
    msgs.forEach(m => m.classList.remove('show'));
    let t = 300;
    msgs.forEach(m => {
      const isA = m.classList.contains('a');
      if (isA) { setTimeout(() => { typing.classList.add('show'); chat.appendChild(typing); }, t); t += 1100; }
      setTimeout(() => { typing.classList.remove('show'); m.classList.add('show'); }, t);
      t += isA ? 1500 : 1000;
    });
    setTimeout(play, t + 3500);
  };
  play();
}

// Lista de tareas que se completan solas
function runTasks() {
  const items = [...document.querySelectorAll('#tasks div')];
  if (reduce) { items.forEach(d => d.classList.add('done')); return; }
  const cycle = () => {
    items.forEach(d => d.classList.remove('done'));
    items.forEach((d, k) => setTimeout(() => d.classList.add('done'), 700 + k * 900));
    setTimeout(cycle, 700 + items.length * 900 + 3000);
  };
  cycle();
}

// Pestañas IA / Marketing con píldora deslizante
const tabs = [...document.querySelectorAll('.tabs [role=tab]')], pill = document.querySelector('.tabs .pillbg');
function placePill(b) { if (pill && b) { pill.style.width = b.offsetWidth + 'px'; pill.style.transform = `translateX(${b.offsetLeft}px)`; } }
tabs.forEach(b => b.addEventListener('click', () => {
  tabs.forEach(o => { const on = o === b; o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1;
    const p = $(o.getAttribute('aria-controls')); p.hidden = !on; p.classList.toggle('show', on); });
  placePill(b);
}));
document.querySelector('.tabs')?.addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const k = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
  const n = tabs[(k + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.click(); n.focus();
});
// enlaces del menú antiguos (#marketing) abren su pestaña
if (location.hash === '#marketing') tabs[1]?.click();
document.querySelectorAll('a[href="#marketing"]').forEach(a => a.addEventListener('click', () => tabs[1]?.click()));
addEventListener('load', () => placePill(tabs.find(t => t.getAttribute('aria-selected') === 'true')));
addEventListener('resize', () => placePill(tabs.find(t => t.getAttribute('aria-selected') === 'true')));
placePill(tabs[0]);

// Calculadora de horas con gráfico acumulado
const cchart = $('cchart');
function paint(i) { i.style.setProperty('--p', ((i.value - i.min) / (i.max - i.min) * 100) + '%'); }
function calc() {
  const p = +$('c-personas').value, h = +$('c-horas').value, c = +$('c-coste').value;
  $('o-personas').textContent = p; $('o-horas').textContent = h + ' h'; $('o-coste').textContent = c + ' €';
  const auto = 0.6; // supuesto: se automatiza el 60 % de las tareas repetitivas
  const horasMes = p * h * auto * 4.33;
  $('r-horas').textContent = fmt(horasMes);
  $('r-euros').textContent = fmt(horasMes * c * 12) + ' €';
  $('r-dias').textContent = fmt(horasMes / 8);
  $('r-semana').textContent = fmt(h * auto) + ' h';
  // barras: horas acumuladas mes a mes, escaladas al máximo posible (50 personas × 20 h)
  if (cchart) {
    if (!cchart.children.length) for (let k = 0; k < 12; k++) cchart.appendChild(document.createElement('i'));
    const ratio = Math.min(1, horasMes / 600);
    [...cchart.children].forEach((b, k) => { b.style.height = ((k + 1) / 12 * (35 + 65 * ratio)) + '%'; b.classList.toggle('hl', k === 11 || k === 5); });
  }
  ['c-personas', 'c-horas', 'c-coste'].forEach(id => paint($(id)));
}
['c-personas', 'c-horas', 'c-coste'].forEach(id => $(id)?.addEventListener('input', calc));
if ($('c-personas')) calc();

$('year') && ($('year').textContent = new Date().getFullYear());

// Formulario de diagnóstico: envío con respaldo si el servicio falla
const form = document.getElementById('dform');
if (form) form.addEventListener('submit', async e => {
  e.preventDefault();
  if (form.botcheck?.checked) return;
  const btn = document.getElementById('dsend'), fail = document.getElementById('dfail');
  const fd = new FormData(form), data = Object.fromEntries(fd);
  btn.disabled = true; btn.textContent = 'Enviando…'; fail.hidden = true;
  try {
    // FormData = petición "simple" (sin preflight CORS), la más compatible
    const r = await fetch(form.action, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.success === false) throw new Error(j.message || ('HTTP ' + r.status));
    location.href = '/gracias.html';
  } catch (err) {
    const campos = [['Nombre', 'Nombre'], ['Empresa', 'Empresa'], ['Email', 'email'], ['Teléfono', 'Telefono'], ['Oferta', 'Oferta'], ['Zona', 'Zona'], ['Sector', 'Sector'], ['Tamaño', 'Tamano'],
      ['Situación', 'Situacion'], ['Objetivo', 'Objetivo'], ['Herramientas', 'Herramientas'], ['Urgencia', 'Urgencia']];
    const cuerpo = campos.map(([l, k]) => `${l}: ${data[k] || '-'}`).join('\n');
    const asunto = 'Diagnóstico gratuito · ' + (data.Empresa || '');
    document.getElementById('dtext').value = cuerpo;
    document.getElementById('dmail').href = 'mailto:alejandro@delegaia.es?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(cuerpo);
    document.getElementById('dgmail').href = 'https://mail.google.com/mail/?view=cm&to=alejandro@delegaia.es&su=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(cuerpo);
    document.getElementById('derr').textContent = 'Detalle técnico: ' + (err.message || err);
    fail.hidden = false; btn.disabled = false; btn.textContent = 'Reintentar envío →';
  }
});
document.getElementById('dcopy')?.addEventListener('click', async () => {
  const t = document.getElementById('dtext'), b = document.getElementById('dcopy');
  try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); }
  b.textContent = '✓ Copiado'; setTimeout(() => b.textContent = '📋 Copiar texto', 2000);
});

// Constelación: herramientas enlazadas a su línea de negocio, con pulsos de luz hacia el horizonte
if (document.querySelector('.constel')) {
const hero=document.querySelector('.hero'),cv=document.querySelector('.constel'),cx=cv.getContext('2d'),hz=document.querySelector('.horizon'),lay=document.querySelector('.stars-l');
const red=reduce;
const L={m:'/marketing/',i:'/inteligencia-artificial/',a:'/automatizacion/'};
const N=[['WhatsApp','i',.07,.20],['Instagram','m',.20,.07],['Tu web','m',.06,.52],['Google','m',.21,.38],['Calendario','i',.19,.62],
         ['Odoo','a',.93,.18],['Holded','a',.83,.34],['Excel','a',.94,.50],['Gmail','a',.78,.07],['Facturas','a',.81,.60],['CRM','a',.95,.70]];
const NOMBRES={m:'Conseguir clientes',i:'Atender con IA',a:'Ahorrar tiempo'};
let W,H,dpr,hub,mx=-999,my=-999,P=[],nodes=[],hubPulse=0;
const els=N.map(([t,l])=>{const a=document.createElement('a');a.className='star-n';a.href=L[l];a.dataset.l=l;
  a.innerHTML='<i></i><span></span><em></em>';a.querySelector('span').textContent=t;lay.appendChild(a);return a});
const pintaNombres=()=>els.forEach(a=>{const n='→ '+NOMBRES[a.dataset.l];a.querySelector('em').textContent=n;a.setAttribute('aria-label',a.querySelector('span').textContent+': ver '+NOMBRES[a.dataset.l])});pintaNombres();
function size(){dpr=Math.min(2,devicePixelRatio||1);W=hero.clientWidth;H=hero.clientHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
  const r=hz.getBoundingClientRect(),h=hero.getBoundingClientRect();hub={x:W/2,y:r.top-h.top+150};
  const mob=W<700,ymax=Math.min(H,hub.y+40)*.95;
  nodes=N.map(([t,l,x,y],k)=>({x:x*W,y:30+(y/.72)*(ymax-60)*(mob?.55:1)+(mob?ymax*.38:0),g:0,el:els[k],hide:mob&&k%2}));
  nodes.forEach(n=>{n.el.style.left=n.x+'px';n.el.style.top=n.y+'px';n.el.classList.toggle('r',n.x>W/2);n.el.style.display=n.hide?'none':''});nodes=nodes.filter(n=>!n.hide)}
function curve(a,t){const c={x:(a.x+hub.x)/2,y:Math.min(a.y,hub.y)-40},u=1-t;return{x:u*u*a.x+2*u*t*c.x+t*t*hub.x,y:u*u*a.y+2*u*t*c.y+t*t*hub.y,c}}
function spawn(){const a=nodes[Math.random()*nodes.length|0];P.push({a,t:0,v:.004+Math.random()*.004,back:Math.random()<.35})}
let fade=0;function draw(){cx.clearRect(0,0,W,H);fade=Math.min(1,fade+.015);cx.globalAlpha=fade;
  nodes.forEach(a=>{const hov=a.el.matches(':hover,:focus-visible');const d=Math.hypot(mx-a.x,my-a.y);a.g+=(((d<170||hov)?1:0)-a.g)*.1;
    const c=curve(a,0).c;cx.beginPath();cx.moveTo(a.x,a.y);cx.quadraticCurveTo(c.x,c.y,hub.x,hub.y);
    cx.strokeStyle=`rgba(45,212,191,${(W<700?.05:.09)+a.g*.35})`;cx.lineWidth=1+a.g;cx.stroke();
    nodes.forEach(b=>{if(b.x>a.x&&Math.hypot(a.x-b.x,a.y-b.y)<W*.16){cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.strokeStyle='rgba(255,255,255,.05)';cx.lineWidth=1;cx.stroke()}})});
  P.forEach(p=>{p.t+=p.v;for(let k=0;k<6;k++){const tt=p.t-k*.012,r=curve(p.a,p.back?1-tt:tt);cx.beginPath();cx.arc(r.x,r.y,2.2-k*.3,0,7);cx.fillStyle=`rgba(94,234,212,${.9-k*.15})`;cx.fill()}
    if(p.t>=1&&!p.back)hubPulse=1});P=P.filter(p=>p.t<1);
  hubPulse*=.93;cx.beginPath();cx.arc(hub.x,hub.y,4+hubPulse*10,0,7);cx.fillStyle=`rgba(94,234,212,${.25+hubPulse*.5})`;cx.fill();
  if(!red){if(Math.random()<.06)spawn();requestAnimationFrame(draw)}}
hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});
hero.addEventListener('pointerleave',()=>{mx=my=-999});
new ResizeObserver(size).observe(hero);size();
const arranca=()=>{size();els.forEach((a,k)=>a.style.transitionDelay=(.5+k*.07)+'s, 0s, 0s');draw()};
if(document.body.classList.contains('ready'))arranca();else addEventListener('delegaia:ready',arranca,{once:true});
}

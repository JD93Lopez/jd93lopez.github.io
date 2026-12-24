// Portada con la demostración, línea de tiempo, paneles que se apilan, videos, filtro y foto en grande.
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, grande = matchMedia('(min-width: 961px)');
const $ = (s, en = document) => en.querySelector(s), $$ = (s, en = document) => [...en.querySelectorAll(s)];
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Demostración: un pedido se marca por partes, cada parte va a su agente y sale un resultado por confirmar.
// Los ejemplos salen de los proyectos de esta página. Lo que va entre llaves es la parte que toma cada agente.
const ESCENAS = [
  { id: 'teamnotes', nombre: 'TeamNotes', frase: 'Crea la tarea {enviar la propuesta para mañana a las 9}, ponle {una alarma mañana a las 8 y media} y agenda {reunión con Sofía el viernes a las 3}.', agentes: ['Tareas', 'Alarmas', 'Calendario'], salidas: [['Tarea para mañana, 9:00', 'Enviar la propuesta'], ['Alarma para mañana', '8:30 a. m.'], ['Evento del viernes, 3:00', 'Reunión con Sofía']], fin: 'Nada se guarda hasta que la persona confirma.' },
  { id: 'cotizador', nombre: 'Cotizador', frase: '{Cotízame 6 mostradores y 2 carpas} {con sus precios} {para Café La Montaña, en Bucaramanga}.', agentes: ['Catálogo', 'Totales', 'Documento'], salidas: [['Del catálogo', '6 mostradores y 2 carpas'], ['Lo calcula el sistema', 'Subtotal, IVA y total'], ['Word y PDF', 'Cotización por aprobar']], fin: 'La IA entiende el pedido; los totales los calcula el sistema.' },
  { id: 'armador', nombre: 'Armador de agentes', frase: 'Hola, {¿tienen un espacio mañana} {para vacunar a mi perro}? {Si se puede, me lo confirman}.', agentes: ['Buscar horario', 'Agendar', 'Confirmar'], salidas: [['Primer paso', 'Busca un horario libre'], ['Segundo paso', 'Aparta la cita'], ['Tercer paso', 'Espera el sí de la persona']], fin: 'Los pasos de este agente se arman arrastrando piezas, sin programarlo desde cero.' },
];
const mesa = $('.mesa');
if (mesa) {
  const frase = $('.frase', mesa), agentes = $('.agentes', mesa), salidas = $('.salidas', mesa), hilos = $('.hilos', mesa), lectura = $('.lectura', mesa), ver = $('.ver', mesa), flujo = $('.flujo', mesa);
  const botones = ESCENAS.map((e, i) => { const b = document.createElement('button'); b.type = 'button'; b.append(e.nombre, document.createElement('i')); b.onclick = () => corre(i, true); $('.escenas', mesa).append(b); return b; });
  let turno = 0, visible = true, fija = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .15 }).observe(mesa);
  const arma = (e) => {
    frase.replaceChildren(); agentes.replaceChildren(); salidas.replaceChildren(); hilos.replaceChildren(); lectura.textContent = '';
    for (const parte of e.frase.split(/(\{[^}]+\})/).filter(Boolean)) {
      const marcada = parte[0] === '{', donde = marcada ? document.createElement('mark') : frase;
      for (const palabra of (marcada ? parte.slice(1, -1) : parte).split(/(?<= )/)) { const s = document.createElement('span'); s.textContent = palabra; donde.append(s); }
      if (marcada) frase.append(donde);
    }
    for (const a of e.agentes) { const li = document.createElement('li'); li.textContent = a; agentes.append(li); }
    for (const [chico, fuerte] of e.salidas) { const li = document.createElement('li'); li.innerHTML = '<small></small><b></b><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12"/><path d="M7 12.5l3.4 3.4L17 9"/></svg>'; li.children[0].textContent = chico; li.children[1].textContent = fuerte; salidas.append(li); }
  };
  // Une dos cajas con una curva: de lado en pantallas anchas, de arriba abajo en el celular.
  const une = (de, a) => {
    const f = flujo.getBoundingClientRect(), A = de.getBoundingClientRect(), B = a.getBoundingClientRect(), baja = innerWidth <= 700, corrido = new DOMMatrix(getComputedStyle(a).transform).m41;
    const x1 = (baja ? A.left + A.width / 2 : A.right + 6) - f.left, y1 = (baja ? A.bottom + 4 : A.top + A.height / 2) - f.top, x2 = (baja ? B.left + B.width / 2 : B.left - corrido - 4) - f.left, y2 = (baja ? B.top - 2 : B.top + B.height / 2) - f.top;
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', baja ? `M${x1} ${y1}C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}` : `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`); hilos.append(p); return p;
  };
  const viaja = async (p, ms) => {
    const l = p.getTotalLength(), c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 6); hilos.append(c); p.classList.add('vivo'); p.style.strokeDasharray = l;
    await new Promise((fin) => { const t0 = performance.now(); const paso = (t) => { const k = Math.min(1, (t - t0) / ms), s = 1 - (1 - k) ** 3, q = p.getPointAtLength(l * s); p.style.strokeDashoffset = l * (1 - s); c.setAttribute('cx', q.x); c.setAttribute('cy', q.y); k < 1 ? requestAnimationFrame(paso) : fin(); }; requestAnimationFrame(paso); });
    c.remove();
  };
  const final = () => { $$('.frase span, .agentes li, .salidas li', mesa).forEach((x) => x.classList.add('si')); $$('mark', mesa).forEach((x) => x.classList.add('va')); $$('.salidas li', mesa).forEach((x, i) => { x.classList.add('ok'); une(frase, agentes.children[i]); if (innerWidth > 700) une(agentes.children[i], x); }); };
  async function corre(i, aMano) {
    const mio = ++turno, e = ESCENAS[i], sigue = () => mio === turno; if (aMano) fija = true;
    botones.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.lastChild.getAnimations().forEach((x) => x.cancel()); });
    ver.href = `#${e.id}`; ver.textContent = `Ver ${e.nombre}`; arma(e);
    if (quieto) { requestAnimationFrame(final); lectura.textContent = e.fin; return; }
    for (const s of $$('span', frase)) { s.classList.add('si'); await espera(62); if (!sigue()) return; }
    await espera(350); if (!sigue()) return;
    for (const a of agentes.children) { a.classList.add('si'); await espera(110); if (!sigue()) return; }
    const marcas = $$('mark', frase);
    for (let k = 0; k < marcas.length; k++) {
      marcas[k].classList.add('va'); await espera(380); if (!sigue()) return;
      await viaja(une(frase, agentes.children[k]), 520); if (!sigue()) return;
      agentes.children[k].classList.add('piensa'); await espera(480); if (!sigue()) return;
      const hilo = innerWidth > 700 && une(agentes.children[k], salidas.children[k]); salidas.children[k].classList.add('si'); await (hilo ? viaja(hilo, 420) : espera(320)); if (!sigue()) return;
      agentes.children[k].classList.remove('piensa');
    }
    lectura.textContent = e.fin; await espera(700); if (!sigue()) return;
    for (const s of salidas.children) { s.classList.add('ok'); await espera(170); if (!sigue()) return; }
    if (fija) return;
    const barra = botones[i].lastChild.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 4200, fill: 'forwards' }); await barra.finished.catch(() => {}); if (!sigue()) return;
    while (!visible || document.hidden) { await espera(500); if (!sigue()) return; }
    corre((i + 1) % ESCENAS.length);
  }
  let ancho = innerWidth; addEventListener('resize', () => { if (Math.abs(innerWidth - ancho) > 40) { ancho = innerWidth; hilos.replaceChildren(); } });
  document.fonts.ready.then(() => setTimeout(() => corre(0), quieto ? 0 : 700));
}

// ---------- Barra de arriba, y lo que se anima una vez al aparecer
const barra = $('.barra'); new IntersectionObserver(([e]) => barra.classList.toggle('arriba', e.isIntersecting), { rootMargin: '-58px 0px 0px' }).observe($('.portada'));
for (const [que, cuanto] of [['.linea', .35], ['.ia', .4], ['.dibujo', .3]]) for (const x of $$(que)) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { x.classList.add('se-ve'); o.disconnect(); } }, { threshold: cuanto }).observe(x);

// ---------- Paneles apilados: cada panel se detiene cuando ya se leyó completo y el siguiente pasa por encima
const paneles = $$('.caso'), videos = new Map();
const mide = () => paneles.forEach((p) => p.style.setProperty('--alto', `${Math.min(64, innerHeight - p.offsetHeight - 10)}px`));
new ResizeObserver(mide).observe(document.body); addEventListener('resize', mide); mide();
for (const marco of $$('[data-videos]')) {
  const suyos = $$('video', marco), boton = $('.pausa', marco), v = { suyos, parado: quieto, corre: false, panel: marco.closest('.caso') }; videos.set(marco, v);
  const pinta = () => { boton.textContent = v.parado ? 'Ver el video' : 'Pausar'; };
  boton.addEventListener('click', () => { v.parado = !v.parado; v.corre = false; if (v.parado) suyos.forEach((x) => x.pause()); pinta(); revisa(); }); pinta();
}
let pendiente = false;
function revisa() {
  pendiente = false; const alto = innerHeight, vivos = paneles.filter((p) => !p.hidden), tapa = grande.matches;
  vivos.forEach((p, i) => { const sig = vivos[i + 1]; p.dataset.tapado = tapa && sig && sig.getBoundingClientRect().top < alto * .35 ? 'si' : ''; if (tapa && !quieto && sig) { const r = sig.getBoundingClientRect().top, k = Math.max(0, Math.min(1, 1 - r / alto)); p.style.scale = k ? String(1 - k * .045) : ''; } else p.style.scale = ''; });
  for (const [marco, v] of videos) { const r = marco.getBoundingClientRect(), se = !v.parado && !v.panel.hidden && !v.panel.dataset.tapado && r.bottom > alto * .15 && r.top < alto * .85; if (se !== v.corre) { v.corre = se; v.suyos.forEach((x) => se ? x.play().catch(() => {}) : x.pause()); } }
}
const pide = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(revisa); } };
addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide); pide();

// ---------- Filtro
const filtros = $$('.filtros button');
filtros.forEach((b) => b.addEventListener('click', () => { filtros.forEach((x) => x.setAttribute('aria-pressed', x === b)); $$('[data-tipo]').forEach((c) => { c.hidden = b.value !== 'todos' && c.dataset.tipo !== b.value; }); pide(); }));
addEventListener('hashchange', () => { const c = document.getElementById(location.hash.slice(1)); if (c?.hidden) { filtros[0].click(); c.scrollIntoView(); } });

// ---------- Foto en grande
const visor = $('dialog'), foto = $('img', visor), leyenda = $('p', visor); let grupo = [], n = 0;
const muestra = (i) => { n = (i + grupo.length) % grupo.length; const f = $('img', grupo[n]); foto.src = f.currentSrc || f.src; foto.alt = f.alt; leyenda.textContent = grupo[n].textContent.trim(); };
for (const f of $$('.fotos')) { const suyas = $$('button', f); suyas.forEach((b, i) => b.addEventListener('click', () => { grupo = suyas; muestra(i); visor.showModal(); })); }
$('.antes', visor).onclick = () => muestra(n - 1); $('.despues', visor).onclick = () => muestra(n + 1); $('.cerrar', visor).onclick = () => visor.close();
visor.addEventListener('click', (e) => { if (e.target === visor) visor.close(); });
visor.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') muestra(n - 1); if (e.key === 'ArrowRight') muestra(n + 1); });

// Quien entra por un enlace directo, como los de la hoja de vida, cae justo en su proyecto aunque la letra o las fotos carguen después.
if (location.hash.length > 1) {
  let quien = true; for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, () => { quien = false; }, { once: true, passive: true });
  const llega = () => { if (quien) { mide(); document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); } };
  llega(); document.fonts.ready.then(llega); addEventListener('load', () => { llega(); setTimeout(llega, 400); });
}

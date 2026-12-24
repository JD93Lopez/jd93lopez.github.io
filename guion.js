// Videos que corren solo cuando se ven, filtro por tipo de proyecto, foto en grande y el recorrido de la portada.
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = (s, en = document) => [...en.querySelectorAll(s)];

// Videos: cada marco tiene un botón que pausa o reanuda los suyos.
for (const marco of $$('[data-videos]')) {
  const videos = $$('video', marco), boton = marco.querySelector('.pausa');
  let parado = quieto;
  const pinta = () => { boton.textContent = parado ? 'Ver el video' : 'Pausar'; };
  const corre = () => videos.forEach((v) => v.play().catch(() => {}));
  boton.addEventListener('click', () => { parado = !parado; parado ? videos.forEach((v) => v.pause()) : corre(); pinta(); });
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !parado) corre(); else videos.forEach((v) => v.pause()); }, { threshold: .3 }).observe(marco);
  pinta();
}
for (const d of $$('.dibujo')) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { d.classList.add('se-ve'); o.disconnect(); } }, { threshold: .3 }).observe(d);

// Recorrido de la portada: siete tramos de 4,5 s con el nombre y el dueño de cada uno.
const TRAMOS = [['velozmente', 'VelozMente', 'personal', 'Proyecto personal'], ['teamnotes', 'TeamNotes', 'personal', 'Proyecto personal'], ['cotizador', 'Cotizador', 'empresa', 'Para una empresa'], ['memosauria', 'Memosauria', 'universidad', 'Universidad, en equipo'], ['armador', 'Armador de agentes', 'compartido', 'Entre dos personas'], ['metavestor', 'MetaVestor', 'personal', 'Proyecto personal'], ['turnos', 'Control de turnos', 'empresa', 'Para una empresa']];
const caja = document.querySelector('.recorrido');
if (caja) {
  const v = caja.querySelector('video'), tramos = caja.querySelector('.tramos'), tipo = caja.querySelector('.tipo'), link = caja.querySelector('.pie a'), dura = 4.5; let actual = -1;
  TRAMOS.forEach(([, nombre], i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Ir a ${nombre}`); b.innerHTML = '<i><b></b></i>'; b.onclick = () => { v.currentTime = i * dura + .05; }; tramos.append(b); });
  const barras = $$('b', tramos);
  const pinta = () => { const i = Math.min(TRAMOS.length - 1, Math.floor(v.currentTime / dura)); barras.forEach((b, k) => { b.style.width = k < i ? '100%' : k > i ? '0' : `${Math.min(100, (v.currentTime - i * dura) / dura * 100)}%`; }); if (i !== actual) { actual = i; const [id, nombre, clase, dueno] = TRAMOS[i]; tipo.className = `tipo ${clase}`; tipo.textContent = dueno; link.href = `#${id}`; link.textContent = nombre; } };
  v.addEventListener('timeupdate', pinta); v.addEventListener('seeked', pinta); pinta();
}

// Filtro
const filtros = $$('.filtros button');
filtros.forEach((b) => b.addEventListener('click', () => { filtros.forEach((x) => x.setAttribute('aria-pressed', x === b)); $$('[data-tipo]').forEach((c) => { c.hidden = b.value !== 'todos' && c.dataset.tipo !== b.value; }); }));
// Un enlace directo a un proyecto que el filtro escondió lo vuelve a mostrar.
addEventListener('hashchange', () => { const c = document.getElementById(location.hash.slice(1)); if (c?.hidden) { filtros[0].click(); c.scrollIntoView(); } });

// Foto en grande
const visor = document.querySelector('dialog'), grande = visor.querySelector('img'), leyenda = visor.querySelector('p'); let grupo = [], n = 0;
const muestra = (i) => { n = (i + grupo.length) % grupo.length; const f = grupo[n].querySelector('img'); grande.src = f.currentSrc || f.src; grande.alt = f.alt; leyenda.textContent = grupo[n].textContent.trim(); };
for (const f of $$('.fotos')) { const botones = $$('button', f); botones.forEach((b, i) => b.addEventListener('click', () => { grupo = botones; muestra(i); visor.showModal(); })); }
visor.querySelector('.antes').onclick = () => muestra(n - 1); visor.querySelector('.despues').onclick = () => muestra(n + 1); visor.querySelector('.cerrar').onclick = () => visor.close();
visor.addEventListener('click', (e) => { if (e.target === visor) visor.close(); });
visor.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') muestra(n - 1); if (e.key === 'ArrowRight') muestra(n + 1); });

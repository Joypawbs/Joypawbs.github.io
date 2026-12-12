const $ = id => document.getElementById(id);
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const supportsObserver = 'IntersectionObserver' in window;
const fmtNumber = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
const fmt = value => `${fmtNumber.format(value)}\u00a0%`;
const ease = t => 1 - (1 - t) ** 3;
const palette = { clay: '#983c2a', olive: '#4e5a43', gold: '#ac8049', sand: '#c7b69d' };

$('flat').innerHTML = Array.from({ length: 100 }, (_, i) => `<i${i < 67 ? ' class="k"' : ''}></i>`).join('');

function bars(id, rows) {
  $(id).innerHTML = rows.map(([label, value, featured], i) =>
    `<div class="bar${featured ? ' hi' : ''}"><span>${label}</span><span class="t" aria-hidden="true"><i style="--w:${value}%;--i:${i}"></i></span><span class="v">${fmt(value)}</span></div>`
  ).join('');
}
bars('b-enhogar', [['Delincuencia', 66.5, 1], ['Costo de la vida', 54.1], ['Desempleo', 27.4], ['Inseguridad', 23.3, 1], ['Pobreza', 16], ['Corrupción', 14.6], ['Servicios básicos', 12.6], ['Educación', 10.2], ['Salud', 7.1], ['Consumo de drogas', 5.6], ['Venta de drogas', 5.6]]);
bars('b-pc', [['Delincuencia', 58.7, 1], ['Falta de empleo', 57.8, 1], ['Calles sin luz', 45.2, 1], ['Venta de drogas', 36.5, 1], ['Violencia de tránsito', 23.9], ['Corrupción', 19.1], ['Violencia de género', 18.3], ['Conflictos entre bandas', 6.5], ['Otro', 2.2]]);
bars('b-conf', [['Ayuntamientos', 32.7], ['Procuraduría', 30], ['Justicia', 28.1], ['Policía Nacional', 22.2, 1], ['Congreso', 21.5], ['Gobierno', 20.8]]);

$('cols').innerHTML = [16.6, 26.2, 25.5, 24].map((v, i) =>
  `<div class="col${i === 3 ? ' hi' : ''}"><i style="--h:${v / 30 * 100}%;--i:${i}"><b>${fmt(v)}</b></i></div>`
).join('');

const donuts = new Map();
function donut(sid, lid, rows) {
  const total = rows.reduce((sum, row) => sum + row[1], 0);
  const chart = $(sid);
  const shape = 'cx="21" cy="21" r="15.915" fill="none" stroke-width="6"';
  chart.innerHTML = `<circle ${shape} stroke="#e7ded0"/>` + rows.map(([, , color]) =>
    `<circle ${shape} pathLength="100" stroke="${color}"/>`
  ).join('');
  const segments = [...chart.querySelectorAll('circle')].slice(1);
  const set = progress => {
    let offset = 0;
    rows.forEach(([, value], i) => {
      const size = value / total * 100;
      const length = Math.max(size * progress - .45, 0);
      segments[i].setAttribute('stroke-dasharray', `${length} ${100 - length}`);
      segments[i].setAttribute('stroke-dashoffset', -offset * progress);
      offset += size;
    });
  };
  set(1);
  donuts.set(chart.closest('.rv'), set);
  $(lid).innerHTML = rows.map(([label, value, color, previous]) =>
    `<li><i style="background:${color}" aria-hidden="true"></i><span>${label}${previous ? ` <span class="chg">(${fmt(previous)})</span>` : ''}</span><b>${fmt(value)}</b></li>`
  ).join('');
}
donut('d-acd', 'l-acd', [
  ['Delincuencia, violencia e inseguridad', 37.5, palette.clay, 18.4],
  ['Alto costo de la vida', 34.3, palette.olive, 43],
  ['Desempleo', 7, palette.gold, 5.8],
  ['Corrupción', 4.5, '#6e675a', 3.6],
  ['Otro', 4.4, '#b76248', 4],
  ['Migración haitiana', 2.8, '#7e886b', 3.5],
  ['Pobreza', 2.4, '#927a66', 2.3],
  ['Demás respuestas', 7.3, palette.sand],
]);
donut('d-barrio', 'l-barrio', [['Un poco inseguro', 63, palette.olive], ['Muy inseguro', 27, palette.clay], ['Nada inseguro', 10, palette.sand]]);

const hom = [[2019, 9.9], [2022, 13.2], [2023, 11.5], [2024, 9.6], [2025, 8.7]];
const chart = $('c-hom');
const steps = [...document.querySelectorAll('.step')];
function drawHom() {
  const w = chart.clientWidth, h = chart.clientHeight;
  if (!w || !h) return;
  const x = year => 21 + (year - 2019) / 6 * (w - 42);
  const y = value => 32 + (1 - value / 15) * (h - 56);
  const grid = [0, 5, 10, 15].map(value =>
    `<line x1="21" x2="${w - 21}" y1="${y(value)}" y2="${y(value)}" stroke="#ded5c7"/><text x="3" y="${y(value) - 4}" font-size="10" fill="#5e5b50">${value}</text>`
  ).join('');
  const line = hom.slice(1).map(([year, value], i) => `${i ? 'L' : 'M'}${x(year)} ${y(value)}`).join('');
  chart.innerHTML = `${grid}<path class="ln" d="${line}" pathLength="1"/>` + hom.map(([year, value]) => {
    const color = year === 2022 || year === 2025 ? palette.clay : palette.olive;
    return `<g class="chart-point" data-year="${year}"><circle cx="${x(year)}" cy="${y(value)}" r="5" fill="${color}" stroke="#fcfaf5" stroke-width="2"/><text x="${x(year)}" y="${y(value) - 12}" text-anchor="middle" font-weight="700" font-size="12" fill="#25261f">${fmtNumber.format(value)}</text><text x="${x(year)}" y="${h - 5}" text-anchor="middle" font-size="10" fill="#5e5b50">${year}</text></g>`;
  }).join('');
  highlightHom();
}
let currentStep;
function highlightHom() {
  const focus = currentStep?.dataset.y;
  chart.querySelectorAll('.chart-point').forEach(point => {
    point.classList.toggle('is-highlighted', focus === 'all' || point.dataset.year === focus);
  });
}
drawHom();
if ('ResizeObserver' in window) new ResizeObserver(drawHom).observe(chart);
if (supportsObserver) {
  const observer = new IntersectionObserver(entries => {
    const active = entries.findLast(entry => entry.isIntersecting);
    if (!active) return;
    currentStep = active.target;
    steps.forEach(step => step.classList.toggle('on', step === currentStep));
    highlightHom();
  }, { rootMargin: '-42% 0px -42% 0px' });
  steps.forEach(step => observer.observe(step));
}

function tween(duration, render) {
  const start = performance.now();
  function frame(now) {
    const progress = reduce.matches ? 1 : Math.min((now - start) / duration, 1);
    render(ease(progress));
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
if (!reduce.matches && supportsObserver) {
  const elements = [...document.querySelectorAll('.rv')];
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add('in');
      reveal.unobserve(target);
      target.querySelectorAll('.num').forEach(number => {
        const digits = Number(number.dataset.dec || 0);
        const formatter = new Intl.NumberFormat('es-ES', { minimumFractionDigits: digits, maximumFractionDigits: digits });
        tween(900, progress => { number.textContent = formatter.format(Number(number.dataset.to) * progress); });
      });
      const set = donuts.get(target);
      if (set) { set(0); tween(920, set); }
    });
  }, { rootMargin: '0px 0px -3% 0px', threshold: .02 });
  root.classList.add('anim');
  elements.forEach(el => reveal.observe(el));
  reduce.addEventListener('change', event => {
    if (event.matches) { root.classList.remove('anim'); reveal.disconnect(); }
  });
}

const slides = [...document.querySelectorAll('[data-slide]')];
const links = [...document.querySelectorAll('.nav a')];
const chapterNav = document.querySelector('.nav .in');
const prog = $('prog'), prev = $('prev'), next = $('next'), count = $('cnt');
let current = -1;
let scrollFrame = 0;
function updateProgress() {
  scrollFrame = 0;
  const height = root.scrollHeight - innerHeight;
  prog.style.transform = `scaleX(${height > 0 ? Math.max(0, Math.min(scrollY / height, 1)) : 0})`;
  const index = Math.max(0, slides.findLastIndex(slide => slide.getBoundingClientRect().top < innerHeight * .37));
  if (current === index) return;
  current = index;
  count.textContent = `${index + 1}/${slides.length}`;
  prev.disabled = index === 0;
  next.disabled = index === slides.length - 1;
  links.forEach(link => {
    const active = link.hash === `#${slides[index].id}`;
    link.classList.toggle('on', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const activeLink = chapterNav.querySelector('[aria-current]');
  if (activeLink) {
    const bounds = chapterNav.getBoundingClientRect();
    const item = activeLink.getBoundingClientRect();
    const offset = item.left < bounds.left ? item.left - bounds.left : Math.max(0, item.right - bounds.right);
    if (offset) chapterNav.scrollBy({ left: offset, behavior: reduce.matches ? 'instant' : 'smooth' });
  }
}
function scheduleProgress() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateProgress);
}
function go(direction) {
  const target = slides[current + direction];
  if (target) target.scrollIntoView({ block: 'start' });
}
addEventListener('scroll', scheduleProgress, { passive: true });
addEventListener('resize', scheduleProgress);
updateProgress();
prev.addEventListener('click', () => go(-1));
next.addEventListener('click', () => go(1));
document.querySelector('.deck').addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  go(event.key === 'ArrowRight' ? 1 : -1);
});

function setupScene(T) {
  const stage = $('stage');
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(35, 1, .1, 80);
  camera.position.set(15, 14, 18);
  camera.lookAt(0, 1.3, 0);
  scene.add(new T.HemisphereLight(0xfff3e2, 0x7a644a, 1.35));
  const sun = new T.DirectionalLight(0xfff1df, 1.3);
  sun.position.set(4, 12, 7);
  scene.add(sun);
  const group = new T.Group();
  scene.add(group);
  const base = new T.Mesh(new T.BoxGeometry(10.9, .28, 10.9), new T.MeshStandardMaterial({ color: 0xb9a48a, roughness: .88 }));
  base.position.y = -.14;
  group.add(base);
  const geo = new T.BoxGeometry(.82, 1, .82);
  geo.translate(0, .5, 0);
  const clay = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: 0xa14531, roughness: .65 }), 67);
  const olive = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: 0x647153, roughness: .8 }), 33);
  group.add(clay, olive);
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const order = Array.from({ length: 100 }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const cells = order.map((cell, i) => ({
    x: (cell % 10 - 4.5) * 1.03, z: (Math.floor(cell / 10) - 4.5) * 1.03,
    mesh: i < 67 ? clay : olive, index: i < 67 ? i : i - 67,
    height: i < 67 ? 1.8 + random() * 2.6 : .45 + random() * .48, delay: random() * 380,
  }));
  const matrix = new T.Matrix4(), start = performance.now();
  let px = 0, py = 0, visible = true, frameId = 0, poseX = 0, poseY = -.28;
  function render(now) {
    const still = reduce.matches;
    cells.forEach(cell => {
      const progress = still ? 1 : ease(Math.max(0, Math.min(1, (now - start - cell.delay) / 1050)));
      matrix.makeScale(1, Math.max(.03, cell.height * progress), 1);
      matrix.setPosition(cell.x, 0, cell.z);
      cell.mesh.setMatrixAt(cell.index, matrix);
    });
    clay.instanceMatrix.needsUpdate = olive.instanceMatrix.needsUpdate = true;
    const targetY = still ? -.28 : -.28 + px * .36 + Math.sin((now - start) * .00048) * .08;
    poseY += (targetY - poseY) * (still ? 1 : .09);
    poseX += ((still ? 0 : py * .16) - poseX) * (still ? 1 : .09);
    group.rotation.set(poseX, poseY, 0);
    renderer.render(scene, camera);
  }
  function tick(now) {
    frameId = 0;
    render(now);
    if (visible && !document.hidden && !reduce.matches) frameId = requestAnimationFrame(tick);
  }
  function sync() {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    if (visible && !document.hidden) tick(performance.now());
  }
  function size() {
    const width = stage.clientWidth, height = stage.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (visible) render(performance.now());
  }
  render(start);
  stage.prepend(renderer.domElement);
  root.classList.add('has3d');
  size();
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(stage);
  if (supportsObserver) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(stage);
  else sync();
  stage.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduce.matches) return;
    const rect = stage.getBoundingClientRect();
    px = (event.clientX - rect.left) / rect.width - .5;
    py = (event.clientY - rect.top) / rect.height - .5;
  });
  stage.addEventListener('pointerleave', () => { px = py = 0; });
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
}

// La escena se carga cerca de su sección, sin competir con las fotos ni con el texto.
function loadScene() {
  const three = document.createElement('script');
  three.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  three.onload = () => {
    if (!window.THREE) return;
    try { setupScene(window.THREE); } catch { root.classList.remove('has3d'); $('stage').querySelector('canvas')?.remove(); }
  };
  document.head.append(three);
}
if (supportsObserver) {
  const nearStage = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    nearStage.disconnect();
    loadScene();
  }, { rootMargin: '200px 0px' });
  nearStage.observe($('stage'));
} else loadScene();

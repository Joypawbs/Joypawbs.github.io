const $ = id => document.getElementById(id);
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const supportsObserver = 'IntersectionObserver' in window;
const fmtNumber = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
const fmt = value => `${fmtNumber.format(value)}\u00a0%`;
const ease = t => 1 - (1 - t) ** 3;
const palette = { clay: '#8c392a', olive: '#4e5a43', gold: '#ac8049', sand: '#c7b69d', slate: '#6e675a' };

$('flat').innerHTML = Array.from({ length: 100 }, (_, i) => `<i${i < 67 ? ' class="k"' : ''}></i>`).join('');

// Cinta cinética continua
const marquee = $('marquee');
if (marquee && !reduce.matches) {
  marquee.innerHTML += marquee.innerHTML.replace(/<span>/g, '<span aria-hidden="true">');
}

function bars(id, rows) {
  const el = $(id);
  if (!el) return;
  el.innerHTML = rows.map(([label, value, featured], i) =>
    `<div class="bar${featured ? ' hi' : ''}"><span>${label}</span><span class="t" aria-hidden="true"><i style="--w:${value}%;--i:${i}"></i></span><span class="v">${fmt(value)}</span></div>`
  ).join('');
}
function segBar(id, rows) {
  const el = $(id);
  if (!el) return;
  el.innerHTML = rows.map(([, value, color]) => `<i style="--w:${value}%;--c:${color}"></i>`).join('');
}

bars('b-enhogar', [['Delincuencia', 66.5, 1], ['Costo de la vida', 54.1], ['Desempleo', 27.4], ['Inseguridad', 23.3, 1], ['Pobreza', 16], ['Corrupción', 14.6], ['Servicios básicos', 12.6], ['Educación', 10.2], ['Salud', 7.1], ['Consumo de drogas', 5.6], ['Venta de drogas', 5.6]]);
bars('b-pc', [['Delincuencia', 58.7, 1], ['Falta de empleo', 57.8, 1], ['Calles sin luz', 45.2, 1], ['Venta de drogas', 36.5, 1], ['Violencia de tránsito', 23.9], ['Corrupción', 19.1], ['Violencia de género', 18.3], ['Conflictos entre bandas', 6.5], ['Otro', 2.2]]);
bars('b-habitos', [
  ['Evita salir de noche (capital)', 74.5, 1],
  ['Evita salir de noche (país)', 64.5, 1],
  ['Menos efectivo (capital)', 57.9, 1],
  ['Menos efectivo (país)', 48.8],
  ['Sin usar joyas (capital)', 46.6],
  ['Menos visitas sociales (país)', 41],
  ['Menos vida barrial (país)', 34.2],
  ['Deja transporte público (país)', 28.8],
]);
bars('b-hom-tipo', [['Conflictos sociales', 45.4, 1], ['Delincuencia', 24.3, 1], ['En investigación', 18.2], ['Acción legal', 12.1]]);
segBar('seg-hom', [['Conflictos', 45.4, palette.clay], ['Delincuencia', 24.3, palette.gold], ['Investigación', 18.2, palette.olive], ['Acción legal', 12.1, palette.sand]]);
bars('b-robos', [['Robos simples', 36.5, 1], ['Asaltos', 32.5, 1], ['Rotura o escalamiento', 17.4], ['Arrebato', 9.6], ['Otros', 3.9]]);
segBar('seg-robos', [['Simples', 36.5, palette.clay], ['Asaltos', 32.5, '#b76248'], ['Escalamiento', 17.4, palette.olive], ['Arrebato', 9.6, palette.gold], ['Otros', 3.9, palette.sand]]);
bars('b-sectores', [
  ['Educación · buena/muy buena', 54.2],
  ['Salud · buena/muy buena', 50.4],
  ['Economía · buena/muy buena', 41.2],
  ['Seguridad · buena/muy buena', 34.3],
  ['Seguridad · mala/muy mala', 55.1, 1],
]);
bars('b-conf', [
  ['Junta Central Electoral', 41.1],
  ['Presidente de la República', 38.6],
  ['Fuerzas Armadas', 36.9],
  ['Ayuntamientos', 32.7],
  ['Procuraduría', 30],
  ['Justicia', 28.1],
  ['Policía Nacional', 22.2, 1],
  ['Congreso Nacional', 21.5],
  ['Gobierno central', 20.8],
  ['Partidos políticos', 20.4],
]);

// Explorador interactivo territorial y socioeconómico (ENHOGAR 2022)
const territorialViews = {
  provincias: {
    title: 'Menciones a la delincuencia según provincia',
    src: 'Porcentaje de personas de 15 años o más que señala la delincuencia entre los principales problemas del país. <a href="#fuente-provincia">Fuente: ONE · ENHOGAR 2022 vía elDinero</a>.',
    rows: [
      ['Prov. Santo Domingo', 76.9, 1],
      ['Tope 10 prov. intermedias', 74.1, 1],
      ['Promedio nacional', 66.5, 1],
      ['Santiago', 64.8],
      ['Barahona', 48.5],
      ['Montecristi', 42.5],
      ['Elías Piña', 36.4],
      ['Pedernales', 32.2],
    ],
    ins1: ['Concentración urbana', '44,7\u00a0pts', 'Brecha entre Santo Domingo y Pedernales', 'Mientras en la provincia Santo Domingo el 76,9\u00a0% menciona la delincuencia y en diez provincias intermedias varía entre 62,3\u00a0% y 74,1\u00a0%, en Pedernales baja a 32,2\u00a0%.'],
    ins2: ['Umbral del 50 %', '4 de 31', 'Únicas provincias por debajo de la mitad', 'Solo Barahona (48,5\u00a0%), Montecristi (42,5\u00a0%), Elías Piña (36,4\u00a0%) y Pedernales (32,2\u00a0%) registraron valores inferiores al 50\u00a0% en ENHOGAR 2022.'],
  },
  noche: {
    title: 'Percepción al caminar a solas de noche por región',
    src: 'Porcentaje que se siente «nada segura» o «muy segura» al caminar sin compañía de noche en su sector. El 20,1\u00a0% nacional declaró no caminar solo de noche. <a href="#fuente-enhogar">Fuente: ONE · ENHOGAR 2022 vía Prensa Latina</a>.',
    rows: [
      ['Enriquillo · muy segura', 47.0],
      ['Cibao Noroeste · muy segura', 35.4],
      ['Cibao Nordeste · muy segura', 32.8],
      ['Metropolitana · nada segura', 28.8, 1],
      ['Región Yuma · nada segura', 23.1, 1],
      ['Nacional · muy segura', 22.0],
      ['Cibao Norte · nada segura', 21.5, 1],
      ['Nacional · nada segura', 20.8, 1],
    ],
    ins1: ['Horario nocturno', '39,3\u00a0%', 'Se siente nada o poco segura de noche', 'A escala nacional, el 20,8\u00a0% dijo sentirse «nada segura» y el 18,5\u00a0% «poco segura» al caminar en solitario por su sector durante la noche.'],
    ins2: ['Contraste regional', '47,0\u00a0%', 'Se siente «muy segura» en la región Enriquillo', 'Las regiones Enriquillo (47,0\u00a0%), Cibao Noroeste (35,4\u00a0%) y Cibao Nordeste (32,8\u00a0%) lideran la sensación de seguridad nocturna frente al área Metropolitana.'],
  },
  estrato: {
    title: 'Prioridades según estrato socioeconómico y nivel educativo',
    src: 'Porcentaje que señala cada problemática según grupo socioeconómico y escolaridad alcanzada en las 35.665 viviendas efectivas. <a href="#fuente-enhogar">Fuente: ONE · ENHOGAR 2022 vía elDinero</a>.',
    rows: [
      ['Estrato alto · delincuencia', 74.0, 1],
      ['Universitario · delincuencia', 71.2, 1],
      ['Primaria · costo de la vida', 58.1],
      ['Estrato bajo · costo de la vida', 58.0],
      ['Posgrado · inseguridad', 44.0, 1],
      ['Estrato alto · inseguridad', 37.0, 1],
      ['Universitario · desempleo', 31.0],
      ['Posgrado · corrupción', 27.0],
    ],
    ins1: ['Estrato alto y universidad', '74,0\u00a0%', 'Señala la delincuencia en el estrato alto', 'Entre quienes tienen estudios universitarios o superiores, el 71,2\u00a0% menciona la delincuencia; en posgrado, el 44,0\u00a0% ubica la inseguridad como principal preocupación.'],
    ins2: ['Presión económica', '58,0\u00a0%', 'Prioriza el costo de la vida en el estrato bajo', 'En los hogares de menores ingresos (58,0\u00a0%) y entre quienes completaron primaria (58,1\u00a0%), la carestía supera a otras preocupaciones cotidianas.'],
  },
};
const terrTabs = [...document.querySelectorAll('#terr-tabs [role="tab"]')];
const segPill = $('seg-pill'), terrPanel = $('terr-panel');
function syncSegPill() {
  const active = terrTabs.find(t => t.getAttribute('aria-selected') === 'true');
  if (!active || !segPill) return;
  segPill.style.setProperty('--seg-x', `${active.offsetLeft}px`);
  segPill.style.setProperty('--seg-y', `${active.offsetTop - 5}px`);
  segPill.style.setProperty('--seg-w', `${active.offsetWidth}px`);
  segPill.style.setProperty('--seg-h', `${active.offsetHeight}px`);
}
function renderTerritorial(key, animateBlur = false) {
  const data = territorialViews[key];
  if (!data) return;
  const apply = () => {
    $('terr-title').textContent = data.title;
    $('terr-src').innerHTML = data.src;
    bars('b-territorio', data.rows);
    [$('ins-tag-1').textContent, $('ins-val-1').textContent, $('ins-head-1').textContent, $('ins-body-1').textContent] = data.ins1;
    [$('ins-tag-2').textContent, $('ins-val-2').textContent, $('ins-head-2').textContent, $('ins-body-2').textContent] = data.ins2;
  };
  if (!animateBlur || reduce.matches) { apply(); return; }
  terrPanel.classList.add('is-switching');
  setTimeout(() => {
    apply();
    requestAnimationFrame(() => terrPanel.classList.remove('is-switching'));
  }, 175);
}
renderTerritorial('provincias', false);
terrTabs.forEach((tab, idx) => {
  tab.addEventListener('click', () => {
    if (tab.getAttribute('aria-selected') === 'true') return;
    terrTabs.forEach(t => t.setAttribute('aria-selected', String(t === tab)));
    terrPanel.setAttribute('aria-labelledby', tab.id);
    syncSegPill();
    renderTerritorial(tab.dataset.view, true);
  });
  tab.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextTab = terrTabs[(idx + (e.key === 'ArrowRight' ? 1 : terrTabs.length - 1)) % terrTabs.length];
    nextTab.focus();
    nextTab.click();
  });
});
addEventListener('resize', syncSegPill);
requestAnimationFrame(syncSegPill);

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

const hom = [
  [2019, 9.9, 'Referencia prepandemia publicada por la ONE.'],
  [2022, 13.2, '1.586 homicidios registrados (Policía Nacional).'],
  [2023, 11.5, '1.475 homicidios y 3.378 heridos; 11 provincias con tasa cero.'],
  [2024, 9.6, 'Descenso anual reportado por Presidencia / InSight Crime.'],
  [2025, 8.7, '951 homicidios intencionales consolidados por el CADSECI.'],
];
const chart = $('c-hom');
const homTip = $('hom-tip');
const steps = [...document.querySelectorAll('.step')];
function drawHom() {
  const w = chart.clientWidth, h = chart.clientHeight;
  if (!w || !h) return;
  const x = year => 26 + (year - 2019) / 6 * (w - 52);
  const y = value => 32 + (1 - value / 15) * (h - 56);
  const grid = [0, 5, 10, 15].map(value =>
    `<line x1="26" x2="${w - 26}" y1="${y(value)}" y2="${y(value)}" stroke="#ded5c7"/><text x="3" y="${y(value) - 4}" font-size="10" fill="#5e5b50">${value}</text>`
  ).join('');
  const line = hom.slice(1).map(([year, value], i) => `${i ? 'L' : 'M'}${x(year)} ${y(value)}`).join('');
  const area = `${line}L${x(2025)} ${y(0)}L${x(2022)} ${y(0)}Z`;
  const defs = `<defs><linearGradient id="homGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8c392a" stop-opacity=".18"/><stop offset="100%" stop-color="#8c392a" stop-opacity="0"/></linearGradient></defs>`;
  chart.innerHTML = `${defs}${grid}<path class="area" d="${area}" fill="url(#homGrad)"/><path class="ln" d="${line}" pathLength="1"/>` + hom.map(([year, value, note]) => {
    const color = year === 2022 || year === 2025 ? palette.clay : palette.olive;
    return `<g class="chart-point" data-year="${year}" data-rate="${fmtNumber.format(value)}" data-note="${note}" data-cx="${x(year)}" data-cy="${y(value)}" tabindex="0" role="button" aria-label="Año ${year}: tasa ${fmtNumber.format(value)}. ${note}"><circle class="halo" cx="${x(year)}" cy="${y(value)}" r="10"/><circle cx="${x(year)}" cy="${y(value)}" r="5.5" fill="${color}" stroke="#fcfaf5" stroke-width="2"/><text x="${x(year)}" y="${y(value) - 13}" text-anchor="middle" font-weight="700" font-size="12" fill="#22251f">${fmtNumber.format(value)}</text><text x="${x(year)}" y="${h - 5}" text-anchor="middle" font-size="10.5" fill="#4d5048">${year}</text></g>`;
  }).join('');
  chart.querySelectorAll('.chart-point').forEach(pt => {
    const show = () => {
      if (!homTip) return;
      homTip.style.setProperty('--tx', `${Number(pt.dataset.cx) - 96}px`);
      homTip.style.setProperty('--ty', `${Number(pt.dataset.cy)}px`);
      homTip.innerHTML = `<strong>${pt.dataset.year} · Tasa ${pt.dataset.rate}</strong><span>${pt.dataset.note}</span>`;
      homTip.hidden = false;
    };
    const hide = () => { if (homTip) homTip.hidden = true; };
    pt.addEventListener('pointerenter', show);
    pt.addEventListener('focus', show);
    pt.addEventListener('click', show);
    pt.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); }
    });
    pt.addEventListener('pointerleave', hide);
    pt.addEventListener('blur', hide);
  });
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
const navPill = $('nav-pill'), deckLabel = $('deck-label'), deckStatus = document.querySelector('.deck-status');
const prog = $('prog'), prev = $('prev'), next = $('next'), count = $('cnt');
const parallaxImgs = [...document.querySelectorAll('.parallax-frame img')];
let current = -1;
let scrollFrame = 0;
function syncNavPill(activeLink) {
  if (!navPill || !activeLink) {
    if (navPill) navPill.classList.remove('ready');
    return;
  }
  navPill.style.setProperty('--pill-x', `${activeLink.offsetLeft}px`);
  navPill.style.setProperty('--pill-w', `${activeLink.offsetWidth}px`);
  navPill.classList.add('ready');
}
function updateProgress() {
  scrollFrame = 0;
  const height = root.scrollHeight - innerHeight;
  prog.style.transform = `scaleX(${height > 0 ? Math.max(0, Math.min(scrollY / height, 1)) : 0})`;
  if (!reduce.matches) {
    parallaxImgs.forEach(img => {
      const rect = img.parentElement.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      const ratio = (rect.top + rect.height / 2 - innerHeight / 2) / innerHeight;
      img.style.setProperty('--py', `${(ratio * -22).toFixed(1)}px`);
    });
  }
  const index = Math.max(0, slides.findLastIndex(slide => slide.getBoundingClientRect().top < innerHeight * .37));
  if (current === index) return;
  current = index;
  count.textContent = `${index + 1}/${slides.length}`;
  if (deckLabel) {
    const nextName = slides[index].dataset.label || slides[index].id;
    if (!reduce.matches && deckStatus) {
      deckStatus.classList.add('swapping');
      setTimeout(() => { deckLabel.textContent = nextName; deckStatus.classList.remove('swapping'); }, 120);
    } else deckLabel.textContent = nextName;
  }
  prev.disabled = index === 0;
  next.disabled = index === slides.length - 1;
  links.forEach(link => {
    const active = link.hash === `#${slides[index].id}`;
    link.classList.toggle('on', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const activeLink = chapterNav.querySelector('[aria-current]');
  syncNavPill(activeLink);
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

// Efecto spotlight radial e inclinación 3D sutil en tarjetas
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.spotlight').forEach(card => {
    card.addEventListener('pointermove', e => {
      if (reduce.matches) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      if (card.classList.contains('tilt')) {
        const rx = ((y / rect.height) - .5) * -4.2;
        const ry = ((x / rect.width) - .5) * 4.2;
        card.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }
    });
    card.addEventListener('pointerleave', () => {
      if (card.classList.contains('tilt')) card.style.transform = '';
    });
  });
}

// Simulador interactivo del cuestionario comunitario con referencias nacionales
const surveyNotes = [
  'En la consulta juvenil de Participación Ciudadana (18 a 35 años), el 53\u00a0% tenía entre 18 y 25 años; en LAPOP 2023, las personas menores de 65 años reportaron mayor victimización.',
  'En ENHOGAR 2022, solo el 17,9\u00a0% de las mujeres dijo sentirse «muy segura» caminando sola de noche frente al 26,3\u00a0% de los hombres; en LAPOP 2023, los hombres declararon 26\u00a0% de victimización y las mujeres 22\u00a0%.',
  'Referencia nacional (ENHOGAR 2022): el 53,4\u00a0% siente miedo en su comunidad (29,1\u00a0% mucho y 24,3\u00a0% algo) y el 39,3\u00a0% se siente nada o poco seguro al caminar solo de noche.',
  'En Participación Ciudadana (2024), la falta de empleo alcanzó 57,8\u00a0% (casi empatada con robos y atracos, 58,7\u00a0%), seguida por venta de drogas (36,5\u00a0%) y corrupción (19,1\u00a0%).',
  'Las calles sin iluminación fueron señaladas por el 45,2\u00a0% de los jóvenes consultados; además, el 45,4\u00a0% de los homicidios clasificados en 2023 derivó de conflictos sociales y de convivencia.',
  'En el Barómetro de las Américas (LAPOP 2023), el 24\u00a0% de las personas adultas declaró haber sufrido un delito en los últimos 12 meses (26\u00a0% en zonas urbanas y 19\u00a0% en rurales).',
  'En la Encuesta de Cultura Democrática 2024, el 22,2\u00a0% expresó confianza alta o moderada en la Policía Nacional, por debajo de los ayuntamientos (32,7\u00a0%) y la Justicia (28,1\u00a0%).',
  'El 98\u00a0% de los jóvenes consultados por Participación Ciudadana consideró que la ciudadanía debe involucrarse en seguridad, priorizando empleo juvenil, luminarias municipales y reforma policial.',
];
const answeredQuestions = new Set();
const sfBar = $('survey-feedback'), sfKicker = $('sf-kicker'), sfText = $('sf-text'), sfReset = $('sf-reset');
document.querySelectorAll('#qs-list li').forEach(item => {
  const holder = item.querySelector('.q-opts');
  const qIdx = Number(item.dataset.q);
  const multi = holder.dataset.multi === '1';
  const choices = holder.dataset.choices.split('|');
  holder.innerHTML = choices.map(choice => `<button type="button" class="q-chip" aria-pressed="false">${choice}</button>`).join('');
  holder.querySelectorAll('.q-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!multi) {
        holder.querySelectorAll('.q-chip').forEach(other => {
          if (other !== btn) other.setAttribute('aria-pressed', 'false');
        });
      }
      const nextState = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(nextState));
      const hasAny = [...holder.querySelectorAll('.q-chip')].some(c => c.getAttribute('aria-pressed') === 'true');
      item.classList.toggle('answered', hasAny);
      if (hasAny) answeredQuestions.add(qIdx);
      else answeredQuestions.delete(qIdx);
      sfReset.hidden = answeredQuestions.size === 0;
      const updateFeedback = () => {
        sfKicker.textContent = `Pregunta ${qIdx + 1} · ${answeredQuestions.size} de 8 preguntas exploradas`;
        sfText.textContent = surveyNotes[qIdx];
      };
      if (!reduce.matches) {
        sfBar.classList.add('pulse-blur');
        setTimeout(() => { updateFeedback(); sfBar.classList.remove('pulse-blur'); }, 130);
      } else updateFeedback();
    });
  });
});
sfReset?.addEventListener('click', () => {
  answeredQuestions.clear();
  document.querySelectorAll('#qs-list li').forEach(li => li.classList.remove('answered'));
  document.querySelectorAll('#qs-list .q-chip').forEach(c => c.setAttribute('aria-pressed', 'false'));
  sfReset.hidden = true;
  sfKicker.textContent = 'Instrumento interactivo · 0 de 8 preguntas exploradas';
  sfText.textContent = 'Haz clic en cualquier opción de respuesta abajo para ver cómo se relaciona cada pregunta con los hallazgos de ENHOGAR 2022, LAPOP 2023, Participación Ciudadana y Cultura Democrática 2024.';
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

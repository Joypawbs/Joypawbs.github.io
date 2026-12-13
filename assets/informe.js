const $ = id => document.getElementById(id);
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const supportsObserver = 'IntersectionObserver' in window;
const fmtNumber = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
const fmt = value => `${fmtNumber.format(value)}\u00a0%`;
const ease = t => 1 - (1 - t) ** 3;
const palette = { clay: '#8c392a', olive: '#4e5a43', gold: '#ac8049', sand: '#c7b69d', slate: '#6e675a' };

// Escultura interactiva de 100 ciudadanos (2D + 3D sincronizados)
const stageModes = {
  delincuencia: {
    count: 67, value: 66.5, dec: 1,
    kicker: 'Escultura de 100 personas', src: ['ENHOGAR 2022', '#fuente-enhogar'],
    lbl1: 'Mencionó la delincuencia', lbl2: 'Resto de encuestados',
    desc: 'de las personas de 15 años o más mencionó la delincuencia entre los principales problemas del país.',
  },
  miedo: {
    count: 53, value: 53.4, dec: 1,
    kicker: 'Sensación en el entorno', src: ['ENHOGAR 2022', '#fuente-enhogar'],
    lbl1: 'Siente algo o mucho miedo', lbl2: 'Resto de respuestas',
    desc: 'de las personas de 15 años o más siente algo (24,3\u00a0%) o mucho miedo (29,1\u00a0%) en su comunidad.',
  },
  victima: {
    count: 24, value: 24, dec: 0,
    kicker: 'Experiencia directa (12 meses)', src: ['LAPOP 2023', '#fuente-lapop'],
    lbl1: 'Declaró haber sufrido un delito', lbl2: 'Sin delito reportado',
    desc: 'de las personas adultas declaró haber sido víctima de un delito en el último año (26\u00a0% en zona urbana).',
  },
  policia: {
    count: 22, value: 22.2, dec: 1,
    kicker: 'Confianza institucional', src: ['Cultura Democrática 2024', '#fuente-confianza'],
    lbl1: 'Confianza alta o moderada', lbl2: 'Resto de respuestas',
    desc: 'reportó confianza alta o moderada en la Policía Nacional, frente al 32,7\u00a0% en los ayuntamientos.',
  },
};
let activeStageCount = 67;
let notifySceneMode = null;
const flatCells = Array.from({ length: 100 }, () => document.createElement('i'));
$('flat').append(...flatCells);
function renderFlatGrid(n) {
  flatCells.forEach((cell, i) => cell.classList.toggle('k', i < n));
}
renderFlatGrid(activeStageCount);

function tabIndexForKey(event, index, size) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return -1;
  if (event.key === 'Home') return 0;
  if (event.key === 'End') return size - 1;
  if (event.key === 'ArrowRight') return (index + 1) % size;
  if (event.key === 'ArrowLeft') return (index - 1 + size) % size;
  return -1;
}

const evidence = $('evidence');
const evidenceTabs = [...evidence.querySelectorAll('[data-evidence]')];
$('evidence-tabs').setAttribute('role', 'tablist');
$('evidence-tabs').setAttribute('aria-label', 'Indicadores del informe');
function showEvidence(active) {
  evidenceTabs.forEach(tab => {
    const selected = active === tab;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    $(tab.dataset.evidence).hidden = !selected;
  });
}
evidenceTabs.forEach((tab, index) => {
  const panel = $(tab.dataset.evidence);
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  tab.addEventListener('click', event => { event.preventDefault(); showEvidence(tab); });
  tab.addEventListener('keydown', event => {
    if (event.key === ' ') { event.preventDefault(); showEvidence(tab); return; }
    const target = tabIndexForKey(event, index, evidenceTabs.length);
    if (target < 0) return;
    event.preventDefault();
    showEvidence(evidenceTabs[target]);
    evidenceTabs[target].focus();
  });
});
showEvidence(evidenceTabs[0]);
evidence.classList.add('evidence-ready');

function bars(id, rows, { interactive = false, rate = false } = {}) {
  const el = $(id);
  if (!el) return;
  el.innerHTML = rows.map(([label, value, featured], i) =>
    `<div class="bar${featured ? ' hi' : ''}"${interactive ? ` data-idx="${i}"` : ''}><span>${label}</span><span class="t" aria-hidden="true"><i style="--w:${rate ? value / 15 * 100 : value}%;--i:${i}"></i></span><span class="v">${rate ? fmtNumber.format(value) : fmt(value)}</span></div>`
  ).join('');
}
function segBar(id, rows) {
  const el = $(id);
  if (!el) return;
  el.innerHTML = rows.map(([, value, color]) => `<i style="--w:${value}%;--c:${color}"></i>`).join('');
}

bars('b-enhogar', [['Delincuencia', 66.5, 1], ['Costo de la vida', 54.1], ['Desempleo', 27.4], ['Inseguridad', 23.3, 1], ['Pobreza', 16], ['Corrupción', 14.6], ['Servicios básicos', 12.6], ['Educación', 10.2], ['Salud', 7.1], ['Consumo de drogas', 5.6], ['Venta de drogas', 5.6]]);
bars('b-pc', [['Delincuencia', 58.7, 1], ['Falta de empleo', 57.8, 1], ['Calles sin luz', 45.2, 1], ['Venta de drogas', 36.5, 1], ['Violencia de tránsito', 23.9], ['Corrupción', 19.1], ['Violencia de género', 18.3], ['Conflictos entre bandas', 6.5], ['Otro', 2.2]]);

// Gráfico Dumbbell: País vs. Gran Santo Domingo en hábitos cotidianos
(function renderHabitos() {
  const el = $('b-habitos');
  if (!el) return;
  const paired = [
    ['Evitar salir de noche', 64.5, 74.5, '+10,0\u00a0pts en la capital'],
    ['Llevar menos dinero en efectivo', 48.8, 57.9, '+9,1\u00a0pts en la capital'],
  ];
  const single = [
    ['Dejar de usar joyas o accesorios', 46.6, 'cap', 'Capital'],
    ['Reducir visitas a amigos o familia', 41.0, 'nat', 'Nacional'],
    ['Menos actividades comunitarias', 34.2, 'nat', 'Nacional'],
    ['Dejar el transporte público', 28.8, 'nat', 'Nacional'],
  ];
  el.innerHTML = paired.map(([lbl, nat, cap, delta]) => `
    <div class="db-row">
      <div class="db-top"><strong>${lbl}</strong><span class="db-vals">${fmt(nat)} → <b>${fmt(cap)}</b> · ${delta}</span></div>
      <div class="db-track" aria-hidden="true">
        <span class="db-rail"></span>
        <span class="db-gap" style="--a:${nat}%;--b:${cap}%"></span>
        <span class="db-dot nat" style="--p:${nat}%"></span>
        <span class="db-dot cap" style="--p:${cap}%"></span>
      </div>
    </div>
  `).join('') + single.map(([lbl, val, kind, scope]) => `
    <div class="db-row">
      <div class="db-top"><strong>${lbl}</strong><span class="db-vals">${scope} · <b>${fmt(val)}</b></span></div>
      <div class="db-track" aria-hidden="true">
        <span class="db-rail"></span>
        <span class="db-fill" style="--b:${val}%"></span>
        <span class="db-dot ${kind}" style="--p:${val}%"></span>
      </div>
    </div>
  `).join('');
})();

bars('b-hom-tipo', [['Conflictos sociales', 45.4, 1], ['Delincuencia', 24.3, 1], ['En investigación', 18.2], ['Acción legal', 12.1]]);
segBar('seg-hom', [['Conflictos', 45.4, palette.clay], ['Delincuencia', 24.3, palette.gold], ['Investigación', 18.2, palette.olive], ['Acción legal', 12.1, palette.sand]]);
bars('b-robos', [['Robos simples', 36.5, 1], ['Asaltos', 32.5, 1], ['Rotura o escalamiento', 17.4], ['Arrebato', 9.6], ['Otros', 3.9]]);
segBar('seg-robos', [['Simples', 36.5, palette.clay], ['Asaltos', 32.5, '#b76248'], ['Escalamiento', 17.4, palette.olive], ['Arrebato', 9.6, palette.gold], ['Otros', 3.9, palette.sand]]);

// Gráfico divergente bipolar de evaluación sectorial (ACD Media, enero 2025)
(function renderSectores() {
  const el = $('b-sectores');
  if (!el) return;
  const rows = [
    ['Educación', 32.7, 54.2],
    ['Salud', 34.0, 50.4],
    ['Economía', 46.4, 41.2],
    ['Seguridad', 55.1, 34.3],
  ];
  el.innerHTML = rows.map(([name, neg, pos]) => `
    <div class="div-row">
      <strong>${name}</strong>
      <span class="neg-v">${fmt(neg)}</span>
      <div class="div-bars" aria-hidden="true">
        <i class="div-neg" style="--neg:${neg / 60 * 100}%"></i>
        <i class="div-pos" style="--pos:${pos / 60 * 100}%"></i>
      </div>
      <span class="pos-v">${fmt(pos)}</span>
    </div>
  `).join('');
})();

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

// Slopegraph Octubre 2024 -> Enero 2025 (ACD Media)
(function drawSlope() {
  const svg = $('slope-acd');
  if (!svg) return;
  const x1 = 116, x2 = 314;
  const y = v => 148 - (v / 48) * 116;
  const series = [
    { label: 'Costo de la vida', a: 43.0, b: 34.3, color: palette.olive, w: 2.5 },
    { label: 'Delincuencia', a: 18.4, b: 37.5, color: palette.clay, w: 3.4 },
    { label: 'Desempleo', a: 5.8, b: 7.0, color: palette.gold, w: 2.1 },
  ];
  const pct = v => `${v.toLocaleString('es-DO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}\u00a0%`;
  svg.setAttribute('aria-label', `Gráfico de pendientes, octubre de 2024 a enero de 2025. ${series.map(s => `${s.label}: de ${pct(s.a)} a ${pct(s.b)}`).join('; ')}.`);
  let out = `
    <line x1="${x1}" x2="${x1}" y1="22" y2="156" stroke="#d8cebe" stroke-dasharray="3 3"/>
    <line x1="${x2}" x2="${x2}" y1="22" y2="156" stroke="#d8cebe" stroke-dasharray="3 3"/>
    <text x="${x1}" y="15" text-anchor="middle" font-size="11" font-weight="750" fill="#4d5048">OCT 2024</text>
    <text x="${x2}" y="15" text-anchor="middle" font-size="11" font-weight="750" fill="#8c392a">ENE 2025</text>
  `;
  series.forEach(s => {
    const y1 = y(s.a), y2 = y(s.b);
    out += `<path d="M${x1} ${y1.toFixed(1)} C 215 ${y1.toFixed(1)}, 215 ${y2.toFixed(1)}, ${x2} ${y2.toFixed(1)}" fill="none" stroke="${s.color}" stroke-width="${s.w}" stroke-linecap="round"/>`;
    out += `<circle cx="${x1}" cy="${y1.toFixed(1)}" r="4.5" fill="${s.color}" stroke="#fffdf8" stroke-width="2"/>`;
    out += `<circle cx="${x2}" cy="${y2.toFixed(1)}" r="${s.w > 3 ? 6 : 4.5}" fill="${s.color}" stroke="#fffdf8" stroke-width="2"/>`;
    out += `<text x="${x1 - 10}" y="${(y1 + 4).toFixed(1)}" text-anchor="end" font-size="11.5" font-weight="${s.w > 3 ? 750 : 600}" fill="${s.color}">${s.label} · ${fmt(s.a)}</text>`;
    out += `<text x="${x2 + 10}" y="${(y2 + 4).toFixed(1)}" font-size="12" font-weight="800" fill="${s.color}">${fmt(s.b)}</text>`;
  });
  svg.innerHTML = out;
})();

// Atlas cartográfico interactivo y explorador territorial (ENHOGAR 2022 + Policía Nacional 2023)
const mapProj = (lat, lon) => [((lon + 72.2) / 4) * 1400, ((20.3 - lat) / 3.1) * 1139];
const territorialViews = {
  provincias: {
    kicker: 'Percepción provincial · ENHOGAR 2022',
    title: 'Menciones a la delincuencia según provincia',
    src: 'Porcentaje de personas de 15 años o más que señala la delincuencia entre los principales problemas del país. <a href="#fuente-provincia">Fuente: ONE · ENHOGAR 2022 vía elDinero</a>.',
    legend: [['#8c392a', 'Mayor preocupación (≥ 64 %)'], ['#4e5a43', 'Por debajo del 50 % (solo 4 provincias)']],
    pins: [
      { name: 'Prov. Santo Domingo', lat: 18.51, lon: -69.88, val: '76,9\u00a0%', short: '76,9%', color: palette.clay, r: 15, desc: 'Máximo provincial del país; el 74,5\u00a0% evita salir de noche y el 57,9\u00a0% porta menos efectivo.', row: 0 },
      { name: 'La Romana (grupo alto)', lat: 18.43, lon: -68.97, val: '62,3–74,1\u00a0%', short: '≤74,1%', color: palette.clay, r: 12, desc: 'Parte de las diez provincias intermedias con alta preocupación por la delincuencia.', row: 1 },
      { name: 'Puerto Plata (grupo alto)', lat: 19.79, lon: -70.69, val: '62,3–74,1\u00a0%', short: '', color: palette.clay, r: 11, desc: 'Incluida por la ONE entre las provincias con preocupación significativa (62,3\u00a0% a 74,1\u00a0%).', row: 1 },
      { name: 'Duarte (grupo alto)', lat: 19.30, lon: -70.25, val: '62,3–74,1\u00a0%', short: '', color: palette.clay, r: 11, desc: 'Corredor del Cibao Nordeste con preocupación entre 62,3\u00a0% y 74,1\u00a0% en ENHOGAR 2022.', row: 1 },
      { name: 'Santiago', lat: 19.45, lon: -70.70, val: '64,8\u00a0%', short: '64,8%', color: '#b0553d', r: 13.5, desc: 'Segunda metrópoli nacional: casi dos de cada tres residentes señalan la delincuencia.', row: 3 },
      { name: 'Barahona', lat: 18.21, lon: -71.10, val: '48,5\u00a0%', short: '48,5%', color: palette.olive, r: 11, desc: 'Una de las únicas cuatro provincias dominicanas con menciones por debajo del 50\u00a0%.', row: 4 },
      { name: 'Montecristi', lat: 19.85, lon: -71.65, val: '42,5\u00a0%', short: '42,5%', color: palette.olive, r: 10.5, desc: 'Extremo noroeste fronterizo; cuarta menor percepción provincial en ENHOGAR 2022.', row: 5 },
      { name: 'Elías Piña', lat: 18.88, lon: -71.70, val: '36,4\u00a0%', short: '36,4%', color: palette.olive, r: 10, desc: 'Frontera central; segunda provincia con menor mención a la delincuencia.', row: 6 },
      { name: 'Pedernales', lat: 18.04, lon: -71.74, val: '32,2\u00a0%', short: '32,2%', color: palette.olive, r: 10, desc: 'Menor porcentaje provincial del país (32,2\u00a0%) y tasa cero de homicidios en el corte de 2023.', row: 7 },
    ],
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
    kicker: 'Seguridad nocturna por región · ENHOGAR 2022',
    title: 'Percepción al caminar a solas de noche por región',
    src: 'Porcentaje que se siente «nada segura» o «muy segura» al caminar sin compañía de noche en su sector. El 20,1\u00a0% nacional declaró no caminar solo de noche. <a href="#fuente-enhogar">Fuente: ONE · ENHOGAR 2022 vía Prensa Latina</a>.',
    legend: [['#8c392a', 'Mayor proporción «nada segura»'], ['#4e5a43', 'Mayor proporción «muy segura»']],
    pins: [
      { name: 'Región Enriquillo', lat: 18.18, lon: -71.36, val: '47,0\u00a0%', short: '47% segura', color: palette.olive, r: 14, desc: 'Mayor proporción del país que dice sentirse «muy segura» al caminar sola de noche.', row: 0 },
      { name: 'Cibao Noroeste', lat: 19.62, lon: -71.35, val: '35,4\u00a0%', short: '35,4%', color: palette.olive, r: 12, desc: 'Segunda región con mayor sensación de estar «muy segura» en horario nocturno.', row: 1 },
      { name: 'Cibao Nordeste', lat: 19.32, lon: -70.12, val: '32,8\u00a0%', short: '32,8%', color: palette.olive, r: 11.5, desc: 'Tercera región con mayor porcentaje en la categoría «muy segura» de noche.', row: 2 },
      { name: 'Región Metropolitana', lat: 18.50, lon: -69.92, val: '28,8\u00a0%', short: '28,8% inseg.', color: palette.clay, r: 14.5, desc: 'Concentra el porcentaje más alto de personas que se sienten «nada seguras» de noche.', row: 3 },
      { name: 'Región Yuma (Este)', lat: 18.58, lon: -68.72, val: '23,1\u00a0%', short: '23,1%', color: palette.clay, r: 12, desc: 'Segunda macrorregión con mayor proporción de personas «nada seguras» de noche.', row: 4 },
      { name: 'Cibao Norte', lat: 19.58, lon: -70.68, val: '21,5\u00a0%', short: '21,5%', color: palette.clay, r: 11.5, desc: 'Tercera región con mayor sensación de nula seguridad nocturna en ENHOGAR 2022.', row: 6 },
    ],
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
  cero: {
    kicker: 'Registros policiales · Corte anual 2023',
    title: 'Once provincias con tasa cero frente al promedio nacional',
    src: 'En las Estadísticas de Criminalidad 2023 de la Policía Nacional, once de las 32 demarcaciones reportaron tasa cero por cada 100.000 habitantes. <a href="#fuente-homicidios">Fuente: Policía Nacional vía Acento y CADSECI</a>.',
    legend: [['#4e5a43', '11 provincias con tasa cero (2023)'], ['#8c392a', 'Referencia nacional (2022–2025)']],
    pins: [
      { name: 'Pedernales', lat: 18.04, lon: -71.74, val: '0,0', short: '0,0', color: palette.olive, r: 10, desc: 'Reportada con tasa cero de homicidios en 2023 y menor percepción delictiva (32,2\u00a0%).', row: 5 },
      { name: 'San Juan', lat: 18.81, lon: -71.23, val: '0,0', short: '0,0', color: palette.olive, r: 10, desc: 'Incluida entre las once provincias sin tasa de homicidios en el corte policial de 2023.', row: 5 },
      { name: 'Azua', lat: 18.45, lon: -70.73, val: '0,0', short: '', color: palette.olive, r: 10, desc: 'Provincia del sur incluida en el listado de once demarcaciones con tasa cero en 2023.', row: 5 },
      { name: 'San José de Ocoa', lat: 18.55, lon: -70.50, val: '0,0', short: '', color: palette.olive, r: 9.5, desc: 'Demarcación montañosa meridional con tasa cero reportada en el corte de 2023.', row: 5 },
      { name: 'Santiago Rodríguez', lat: 19.47, lon: -71.34, val: '0,0', short: '', color: palette.olive, r: 10, desc: 'Cibao Noroeste: una de las once provincias con tasa cero en el balance de 2023.', row: 5 },
      { name: 'Valverde', lat: 19.58, lon: -71.08, val: '0,0', short: '', color: palette.olive, r: 10, desc: 'Provincia del Cibao Noroeste con tasa cero en las estadísticas policiales de 2023.', row: 5 },
      { name: 'Sánchez Ramírez', lat: 19.05, lon: -70.15, val: '0,0', short: '', color: palette.olive, r: 10, desc: 'Provincia central incluida entre las once demarcaciones con tasa cero en 2023.', row: 5 },
      { name: 'María Trinidad Sánchez', lat: 19.38, lon: -69.85, val: '0,0', short: '0,0', color: palette.olive, r: 10, desc: 'Litoral noreste incluido en las once provincias con tasa cero en el informe de 2023.', row: 5 },
      { name: 'Monte Plata', lat: 18.81, lon: -69.78, val: '0,0', short: '', color: palette.olive, r: 10, desc: 'Provincia colindante con el Gran Santo Domingo incluida en el corte de tasa cero de 2023.', row: 5 },
      { name: 'El Seibo', lat: 18.77, lon: -69.04, val: '0,0', short: '', color: palette.olive, r: 10, desc: 'Región Este: reportada entre las once provincias con tasa cero en 2023.', row: 5 },
      { name: 'La Romana', lat: 18.43, lon: -68.97, val: '0,0', short: '0,0', color: palette.olive, r: 10.5, desc: 'Contraste clave: tasa cero en el corte policial de 2023, pero alta preocupación ciudadana.', row: 5 },
      { name: 'Promedio nacional (2023 → 2025)', lat: 18.50, lon: -69.93, val: '11,5 → 8,7', short: '8,7 (2025)', color: palette.clay, r: 14, desc: 'La tasa nacional pasó de 13,2 (2022) y 11,5 (2023) a 8,7 consolidado por el CADSECI en 2025.', row: 3 },
    ],
    rows: [
      ['Pico mensual mayo 2023 (tasa)', 13.8, 1],
      ['Tasa anual 2022 (1.586 casos)', 13.2, 1],
      ['Tasa anual 2023 (1.475 casos)', 11.5, 1],
      ['Cierre dic. 2023 (tasa mensual)', 10.3],
      ['Tasa anual 2024 (InSight Crime)', 9.6],
      ['Tasa consolidada 2025 (CADSECI)', 8.7],
    ],
    unit: 'rate',
    ins1: ['Dispersión territorial', '11 de 32', 'Demarcaciones sin tasa registrada en 2023', 'Azua, El Seibo, La Romana, María Trinidad Sánchez, Monte Plata, Pedernales, San José de Ocoa, San Juan, Sánchez Ramírez, Santiago Rodríguez y Valverde figuraron con tasa cero.'],
    ins2: ['Consolidación 2025', '951 casos', 'Tasa revisada de 8,7 por cada 100.000 hab.', 'La Mesa Técnica interinstitucional encabezada por Interior y Policía depuró el registro definitivo de 2025 (+0,6 puntos respecto al preliminar).'],
  },
  estrato: {
    kicker: 'Brechas sociales y educativas · ENHOGAR 2022',
    title: 'Prioridades según estrato socioeconómico y nivel educativo',
    src: 'Porcentaje que señala cada problemática según grupo socioeconómico y escolaridad alcanzada en las 35.665 viviendas efectivas. <a href="#fuente-enhogar">Fuente: ONE · ENHOGAR 2022 vía elDinero</a>.',
    legend: [['#8c392a', 'Prioridad en delincuencia / inseguridad'], ['#ac8049', 'Prioridad en costo de la vida']],
    pins: [
      { name: 'Estrato socioeconómico alto', lat: 18.47, lon: -69.94, val: '74,0\u00a0%', short: '74% delito', color: palette.clay, r: 14.5, desc: 'El 74,0\u00a0% señala la delincuencia, el 37,0\u00a0% la inseguridad y el 24,2\u00a0% la corrupción.', row: 0 },
      { name: 'Nivel universitario o superior', lat: 19.45, lon: -70.70, val: '71,2\u00a0%', short: '71,2% univ.', color: palette.clay, r: 13.5, desc: 'El 71,2\u00a0% menciona la delincuencia y el 31,0\u00a0% el desempleo en ENHOGAR 2022.', row: 1 },
      { name: 'Posgrado, maestría o doctorado', lat: 19.22, lon: -70.52, val: '44,0\u00a0%', short: '44% posg.', color: palette.clay, r: 11.5, desc: 'El 44,0\u00a0% señala la inseguridad, el 27,0\u00a0% la corrupción y el 25,0\u00a0% la educación.', row: 4 },
      { name: 'Estrato socioeconómico bajo', lat: 18.80, lon: -71.22, val: '58,0\u00a0%', short: '58% carestía', color: palette.gold, r: 13, desc: 'El 58,0\u00a0% ubica el alto costo de la vida como su mayor problemática cotidiana.', row: 3 },
      { name: 'Educación primaria aprobada', lat: 18.58, lon: -69.02, val: '58,1\u00a0%', short: '58,1% prim.', color: palette.gold, r: 13, desc: 'El 58,1\u00a0% prioriza el costo de la vida por encima de otros problemas sociales.', row: 2 },
    ],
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
const rdMap = $('rd-map'), mapLegend = $('map-legend');
function drawAtlas(data) {
  if (!rdMap || !window.RD_MAP_PATHS) return;
  const P = window.RD_MAP_PATHS;
  let grid = '';
  [18, 19, 20].forEach(lat => {
    const [, gy] = mapProj(lat, -70);
    grid += `<line class="map-grid" x1="85" x2="1350" y1="${gy.toFixed(1)}" y2="${gy.toFixed(1)}"/><text class="map-deg" x="102" y="${(gy - 8).toFixed(1)}">${lat}°N</text>`;
  });
  [-71, -70, -69].forEach(lon => {
    const [gx] = mapProj(19, lon);
    grid += `<line class="map-grid" x1="${gx.toFixed(1)}" x2="${gx.toFixed(1)}" y1="110" y2="1060"/><text class="map-deg" x="${(gx + 8).toFixed(1)}" y="1044">${Math.abs(lon)}°O</text>`;
  });
  // Área táctil invisible: tan grande como permita la distancia al marcador vecino más cercano.
  const pos = data.pins.map(p => mapProj(p.lat, p.lon));
  const hitR = pos.map(([cx, cy], i) => {
    const near = Math.min(Infinity, ...pos.filter((_, j) => j !== i).map(([x2, y2]) => Math.hypot(cx - x2, cy - y2)));
    return Math.max(data.pins[i].r * 1.35, Math.min(54, near / 2 - 2));
  });
  const pins = data.pins.map((p, idx) => {
    const [cx, cy] = pos[idx];
    return `<g class="map-pin${idx === 0 ? ' is-active' : ''}" data-pin="${idx}" data-row="${p.row ?? ''}" tabindex="0" role="button" aria-label="${p.short ? `${p.short} · ` : ''}${p.name}: ${p.val}" style="--pin-c:${p.color}">
      <circle class="pin-hit" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${hitR[idx].toFixed(1)}"/>
      <circle class="pin-pulse" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(p.r * 1.35).toFixed(1)}"/>
      <circle class="pin-core" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${p.r}"/>
      ${p.short ? `<text x="${(cx < 160 ? cx - 8 : cx > 1275 ? cx + 8 : cx).toFixed(1)}" y="${(cy - p.r - 8).toFixed(1)}" text-anchor="${cx < 160 ? 'start' : cx > 1275 ? 'end' : 'middle'}">${p.short}</text>` : ''}
    </g>`;
  }).join('');
  rdMap.innerHTML = `${grid}<path class="map-haiti" d="${P.haiti}"/><path class="map-land" d="${P.land}"/><path class="map-lakes" d="${P.lakes}"/><path class="map-borders" d="${P.borders}"/><path class="map-frontier" d="${P.frontier}"/>${pins}`;
  if (mapLegend) {
    mapLegend.innerHTML = data.legend.map(([c, txt]) => `<span><i style="--c:${c}"></i>${txt}</span>`).join('');
  }
  const selectPin = idx => {
    const pin = data.pins[idx];
    if (!pin) return;
    $('mi-zone').textContent = pin.name;
    $('mi-val').textContent = pin.val;
    $('mi-desc').textContent = pin.desc;
    rdMap.querySelectorAll('.map-pin').forEach((g, i) => g.classList.toggle('is-active', i === idx));
    $('b-territorio')?.querySelectorAll('.bar').forEach((b, rIdx) => b.classList.toggle('is-active', rIdx === pin.row));
  };
  selectPin(0);
  rdMap.querySelectorAll('.map-pin').forEach(g => {
    const idx = Number(g.dataset.pin);
    g.addEventListener('pointerenter', () => selectPin(idx));
    g.addEventListener('focus', () => selectPin(idx));
    g.addEventListener('click', () => selectPin(idx));
    g.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectPin(idx); }
    });
  });
  $('b-territorio')?.querySelectorAll('.bar').forEach((barEl, rIdx) => {
    const matchIdx = data.pins.findIndex(p => p.row === rIdx);
    if (matchIdx < 0) return;
    barEl.addEventListener('pointerenter', () => selectPin(matchIdx));
    barEl.addEventListener('click', () => selectPin(matchIdx));
  });
}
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
    $('map-kicker').textContent = data.kicker;
    $('terr-title').textContent = data.title;
    $('terr-src').innerHTML = data.src;
    if (data.unit === 'rate') {
      $('b-territorio').innerHTML = data.rows.map(([label, value, featured], i) =>
        `<div class="bar${featured ? ' hi' : ''}" data-idx="${i}"><span>${label}</span><span class="t" aria-hidden="true"><i style="--w:${value / 15 * 100}%;--i:${i}"></i></span><span class="v">${fmtNumber.format(value)}</span></div>`
      ).join('');
    } else {
      bars('b-territorio', data.rows, true);
    }
    drawAtlas(data);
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
    `<line x1="26" x2="${w - 26}" y1="${y(value)}" y2="${y(value)}" stroke="#ded5c7"/><text x="3" y="${y(value) - 4}" font-size="11" fill="#5e5b50">${value}</text>`
  ).join('');
  const vGuides = hom.map(([yr]) => `<line x1="${x(yr)}" x2="${x(yr)}" y1="24" y2="${y(0)}" stroke="#e6ddd0" stroke-dasharray="2 4"/>`).join('');
  const pts = hom.slice(1).map(([yr, val]) => [x(yr), y(val)]);
  let line = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const mx = ((x0 + x1) / 2).toFixed(1);
    line += ` C ${mx} ${y0.toFixed(1)}, ${mx} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  const preGap = `<line x1="${x(2019)}" y1="${y(9.9)}" x2="${x(2022)}" y2="${y(13.2)}" stroke="#9e9484" stroke-width="1.6" stroke-dasharray="4 4"/>`;
  const area = `${line}L${x(2025)} ${y(0)}L${x(2022)} ${y(0)}Z`;
  const defs = `<defs><linearGradient id="homGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8c392a" stop-opacity=".2"/><stop offset="100%" stop-color="#8c392a" stop-opacity="0"/></linearGradient></defs>`;
  const labels = hom.map(([year, value]) => `<text x="${x(year)}" y="${y(value) - 13}" text-anchor="middle" font-weight="700" font-size="12" fill="#22251f">${fmtNumber.format(value)}</text><text x="${x(year)}" y="${h - 5}" text-anchor="middle" font-size="11" fill="#4d5048">${year}</text>`).join('');
  chart.innerHTML = `${defs}${grid}${vGuides}${preGap}<path class="area" d="${area}" fill="url(#homGrad)"/><path class="ln" d="${line}" pathLength="1"/>` + hom.map(([year, value, note]) => {
    const color = year === 2022 || year === 2025 ? palette.clay : palette.olive;
    return `<g class="chart-point" data-year="${year}" data-rate="${fmtNumber.format(value)}" data-note="${note}" data-cx="${x(year)}" data-cy="${y(value)}" tabindex="0" role="button" aria-label="Año ${year}: tasa ${fmtNumber.format(value)}. ${note}"><rect class="hit" x="${x(year) - 15}" y="18" width="30" height="${Math.max(h - 18, 0)}"/><circle class="halo" cx="${x(year)}" cy="${y(value)}" r="10"/><circle cx="${x(year)}" cy="${y(value)}" r="5.5" fill="${color}" stroke="#fcfaf5" stroke-width="2"/></g>`;
  }).join('') + `<g class="chart-labels" aria-hidden="true">${labels}</g>`;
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

// Conmutador en vivo de la escultura de 100 ciudadanos
document.querySelectorAll('#stage-modes button').forEach(btn => {
  btn.addEventListener('click', () => {
    const cfg = stageModes[btn.dataset.mode];
    if (!cfg || btn.classList.contains('is-on')) return;
    document.querySelectorAll('#stage-modes button').forEach(b => b.classList.toggle('is-on', b === btn));
    activeStageCount = cfg.count;
    renderFlatGrid(cfg.count);
    if (notifySceneMode) notifySceneMode(cfg.count);
    $('stage-kicker').textContent = cfg.kicker;
    const srcLink = $('stage-source');
    [srcLink.textContent, srcLink.href] = cfg.src;
    $('sg-lbl-1').textContent = cfg.lbl1;
    $('sg-lbl-2').textContent = cfg.lbl2;
    $('stage-desc').textContent = cfg.desc;
    const numEl = $('stage-num');
    const fromVal = Number(numEl.dataset.to || 66.5);
    numEl.dataset.to = String(cfg.value);
    numEl.dataset.dec = String(cfg.dec);
    const formatter = new Intl.NumberFormat('es-ES', { minimumFractionDigits: cfg.dec, maximumFractionDigits: cfg.dec });
    tween(680, p => { numEl.textContent = formatter.format(fromVal + (cfg.value - fromVal) * p); });
  });
});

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
  ['En la consulta juvenil de Participación Ciudadana (18 a 35 años), el 53\u00a0% tenía entre 18 y 25 años; en LAPOP 2023, las personas menores de 65 años reportaron mayor victimización.', 'Participantes de 18 a 25 años (consulta juvenil)', 53],
  ['En ENHOGAR 2022, solo el 17,9\u00a0% de las mujeres dijo sentirse «muy segura» caminando sola de noche frente al 26,3\u00a0% de los hombres; en LAPOP 2023, los hombres declararon 26\u00a0% de victimización y las mujeres 22\u00a0%.', 'Mujeres que se sienten «muy seguras» de noche (ONE)', 17.9],
  ['Referencia nacional (ENHOGAR 2022): el 53,4\u00a0% siente miedo en su comunidad (29,1\u00a0% mucho y 24,3\u00a0% algo) y el 39,3\u00a0% se siente nada o poco seguro al caminar solo de noche.', 'Población que siente miedo en su comunidad (ENHOGAR)', 53.4],
  ['En Participación Ciudadana (2024), la falta de empleo alcanzó 57,8\u00a0% (casi empatada con robos y atracos, 58,7\u00a0%), seguida por venta de drogas (36,5\u00a0%) y corrupción (19,1\u00a0%).', 'Jóvenes que señalan la falta de empleo', 57.8],
  ['Las calles sin iluminación fueron señaladas por el 45,2\u00a0% de los jóvenes consultados; además, el 45,4\u00a0% de los homicidios clasificados en 2023 derivó de conflictos sociales y de convivencia.', 'Mención a calles sin luz en su comunidad', 45.2],
  ['En el Barómetro de las Américas (LAPOP 2023), el 24\u00a0% de las personas adultas declaró haber sufrido un delito en los últimos 12 meses (26\u00a0% en zonas urbanas y 19\u00a0% en rurales).', 'Adultos víctimas de algún delito en 12 meses (LAPOP)', 24],
  ['En la Encuesta de Cultura Democrática 2024, el 22,2\u00a0% expresó confianza alta o moderada en la Policía Nacional, por debajo de los ayuntamientos (32,7\u00a0%) y la Justicia (28,1\u00a0%).', 'Confianza alta o moderada en la Policía Nacional', 22.2],
  ['El 98\u00a0% de los jóvenes consultados por Participación Ciudadana consideró que la ciudadanía debe involucrarse en seguridad, priorizando empleo juvenil, luminarias municipales y reforma policial.', 'Respaldo juvenil a participar en seguridad ciudadana', 98],
];
const answeredQuestions = new Set();
const sfBar = $('survey-feedback'), sfKicker = $('sf-kicker'), sfText = $('sf-text'), sfReset = $('sf-reset');
const sfMeter = $('sf-meter'), sfMeterLbl = $('sf-meter-label'), sfMeterVal = $('sf-meter-val'), sfMeterFill = $('sf-meter-fill');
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
        const [noteText, meterLabel, meterVal] = surveyNotes[qIdx];
        sfKicker.textContent = `Pregunta ${qIdx + 1} · ${answeredQuestions.size} de 8 preguntas exploradas`;
        sfText.textContent = noteText;
        if (sfMeter) {
          sfMeter.hidden = false;
          sfMeterLbl.textContent = meterLabel;
          sfMeterVal.textContent = fmt(meterVal);
          requestAnimationFrame(() => sfMeterFill.style.setProperty('--mw', `${meterVal}%`));
        }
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
  if (sfMeter) { sfMeter.hidden = true; sfMeterFill.style.setProperty('--mw', '0%'); }
  sfKicker.textContent = 'Instrumento interactivo · 0 de 8 preguntas exploradas';
  sfText.textContent = 'Haz clic en cualquier opción de respuesta abajo para ver cómo se relaciona cada pregunta con los hallazgos de ENHOGAR 2022, LAPOP 2023, Participación Ciudadana y Cultura Democrática 2024.';
});

// Explorador modal rápido de cifras y secciones (tecla /)
(function initCommandModal() {
  const modal = $('cmd-modal'), input = $('cmd-input'), results = $('cmd-results'), chapBox = $('cmd-chapters');
  if (!modal || !input || !results) return;
  const catalog = [
    ['ENHOGAR 2022', '66,5 %', 'Menciona la delincuencia entre los principales problemas del país', '#opinion', 'percepcion problema nacional one'],
    ['ACD Media · Ene 2025', '37,5 %', 'Elige delincuencia e inseguridad como problema principal (+19,1 pts vs. oct 2024)', '#opinion', 'inflacion costo vida encuesta'],
    ['Prov. Santo Domingo', '76,9 %', 'Mayor mención provincial a la delincuencia; 74,5 % evita salir de noche', '#territorio', 'capital provincia mapa'],
    ['Pedernales y frontera', '32,2 %', 'Menor percepción provincial del país; solo 4 provincias bajan del 50 %', '#territorio', 'barahona montecristi elias pina sur'],
    ['Seguridad nocturna', '28,8 %', 'Se siente «nada segura» de noche en la región Metropolitana vs. 47 % «muy segura» en Enriquillo', '#territorio', 'noche regiones caminar'],
    ['Estrato y estudios', '74,0 %', 'El estrato alto prioriza delincuencia; el estrato bajo (58,0 %) prioriza costo de la vida', '#territorio', 'educacion universidad pobreza'],
    ['Consulta juvenil 2024', '57,8 %', 'Señala la falta de empleo y 45,2 % las calles sin luz en su comunidad', '#causas', 'jovenes iluminacion drogas'],
    ['Brecha de género', '17,9 %', 'Solo 17,9 % de las mujeres se siente muy segura de noche frente al 26,3 % de los hombres', '#vida', 'mujeres hombres genero noche'],
    ['Hábitos y efectivo', '57,9 %', 'Evita portar mucho efectivo en la capital (48,8 % nacional) y 46,6 % deja de usar joyas', '#vida', 'dinero efectivo joyas transporte visitas'],
    ['Victimización LAPOP', '24 %', 'Declaró haber sufrido un delito en 12 meses (26 % zona urbana vs. 19 % rural)', '#vida', 'victimas robo asalto'],
    ['Tasa CADSECI 2025', '8,7', '951 homicidios intencionales consolidados por cada 100.000 habitantes', '#paradoja', 'homicidios 2025 muertes violentas'],
    ['Origen de homicidios', '45,4 %', 'De los 1.475 homicidios de 2023 provino de conflictos sociales vs. 24,3 % por delincuencia', '#paradoja', 'convivencia peleas 2023'],
    ['Tasa cero provincial', '11 de 32', 'Once provincias registraron tasa cero de homicidios en el corte policial de 2023', '#territorio', 'cero provincias azua la romana'],
    ['Robos registrados', '78.372', '36,5 % robos simples, 32,5 % asaltos, 17,4 % escalamiento y 9,6 % arrebatos (2023)', '#paradoja', 'robos atracos policia'],
    ['Confianza policial', '22,2 %', 'Confianza alta o moderada en la Policía Nacional (JCE 41,1 %, Ayuntamientos 32,7 %)', '#confianza', 'instituciones policia justicia partidos'],
    ['Evaluación sectorial', '55,1 %', 'Califica mal o muy mal Seguridad en ACD Media, frente a 54,2 % positivo en Educación', '#confianza', 'gobierno gallup salud educacion'],
  ];
  chapBox.innerHTML = slides.slice(1).map((s, i) => `<a href="#${s.id}">${String(i + 1).padStart(2, '0')} ${s.dataset.label || s.id}</a>`).join('');
  const renderList = q => {
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const term = norm(q.trim());
    const hits = catalog.filter(row => !term || norm(row.join(' ')).includes(term));
    results.innerHTML = hits.length
      ? hits.map(([src, val, desc, href]) => `<a class="cmd-item" href="${href}"><small>${src}</small><b>${val}</b><span>${desc}</span></a>`).join('')
      : `<div class="cmd-empty">No hay coincidencias para «${q}». Prueba con «provincias», «mujeres», «robos» o «2025».</div>`;
  };
  renderList('');
  const openModal = () => {
    renderList(input.value);
    modal.showModal();
    requestAnimationFrame(() => input.focus());
  };
  $('open-cmd')?.addEventListener('click', openModal);
  $('hero-open-cmd')?.addEventListener('click', openModal);
  $('close-cmd')?.addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('a[href^="#"]')) modal.close();
  });
  input.addEventListener('input', () => renderList(input.value));
  addEventListener('keydown', e => {
    if (e.key === '/' && !modal.open && !e.target.closest('input,textarea,[contenteditable]')) {
      e.preventDefault();
      openModal();
    }
  });
})();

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
  const clay = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: 0xa14531, roughness: .65 }), 100);
  const olive = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: 0x647153, roughness: .8 }), 100);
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
    rank: i,
    hiH: 1.85 + random() * 2.55,
    loH: .44 + random() * .44,
    curH: .04,
    delay: random() * 360,
  }));
  const matrix = new T.Matrix4(), zeroMatrix = new T.Matrix4().makeScale(0, 0, 0), start = performance.now();
  let px = 0, py = 0, visible = true, frameId = 0, poseX = 0, poseY = -.28;
  function render(now) {
    const still = reduce.matches;
    cells.forEach((cell, idx) => {
      const progress = still ? 1 : ease(Math.max(0, Math.min(1, (now - start - cell.delay) / 1050)));
      const isHi = cell.rank < activeStageCount;
      const targetH = (isHi ? cell.hiH : cell.loH) * progress;
      cell.curH += (targetH - cell.curH) * (still ? 1 : .14);
      matrix.makeScale(1, Math.max(.03, cell.curH), 1);
      matrix.setPosition(cell.x, 0, cell.z);
      clay.setMatrixAt(idx, isHi ? matrix : zeroMatrix);
      olive.setMatrixAt(idx, isHi ? zeroMatrix : matrix);
    });
    clay.instanceMatrix.needsUpdate = olive.instanceMatrix.needsUpdate = true;
    const targetY = still ? -.28 : -.28 + px * .36 + Math.sin((now - start) * .00048) * .08;
    poseY += (targetY - poseY) * (still ? 1 : .09);
    poseX += ((still ? 0 : py * .16) - poseX) * (still ? 1 : .09);
    group.rotation.set(poseX, poseY, 0);
    renderer.render(scene, camera);
  }
  notifySceneMode = () => { if (!frameId) sync(); };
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

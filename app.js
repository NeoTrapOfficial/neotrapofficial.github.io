// ============================================================
// DATA
// ============================================================
const SPECIES = [
  { name: 'Aedes aegypti',         color: '#dc2626', count: 52400, pct: 28 },
  { name: 'Aedes albopictus',      color: '#d97706', count: 38700, pct: 21 },
  { name: 'Culex pipiens',         color: '#2563eb', count: 48200, pct: 26 },
  { name: 'Cx. quinquefasciatus',  color: '#0d9488', count: 26300, pct: 14 },
  { name: 'Aedes japonicus',       color: '#7c3aed', count:  9800, pct:  5 },
  { name: 'Aedes koreicus',        color: '#db2777', count:  5500, pct:  3 },
  { name: 'Armigeres subalbatus',  color: '#059669', count:  3832, pct:  2 },
];

const DISTRICTS = ['Dhaka North','Dhaka South','Mirpur','Uttara','Mohammadpur','Rayer Bazar','Demra','Gulshan'];

const STATUSES = ['online','online','online','online','online','online','warning','offline'];

const ALERTS = [
  { level:'critical', title:'Critical surge — Demra Zone 4',        desc:'Ae. aegypti count 340% above 30-day baseline. Immediate fogging advised.',  time:'08:14' },
  { level:'high',     title:'Humidity spike — Mirpur',              desc:'Sustained 94% RH over 6h. High Culex breeding probability.',                time:'07:52' },
  { level:'high',     title:'Machine cluster offline — Mohammadpur',desc:'14 machines unresponsive. Coverage gap detected.',                          time:'07:30' },
  { level:'medium',   title:'Seasonal threshold crossed',           desc:'National average exceeds May 5-year mean by 18%.',                          time:'06:00' },
  { level:'info',     title:'Model retrain complete',               desc:'Classifier updated with 1,240 new validated samples.',                      time:'04:20' },
];

const ZONES_RISK = [
  { name:'Demra Zone 4',          district:'Demra',        count:8420, risk:'critical' },
  { name:'Rayer Bazar West',      district:'Rayer Bazar',  count:6210, risk:'critical' },
  { name:'Mirpur-10',             district:'Mirpur',       count:5880, risk:'high'     },
  { name:'Jatrabari',             district:'Dhaka South',  count:4970, risk:'high'     },
  { name:'Uttara Sector 7',       district:'Uttara',       count:3840, risk:'medium'   },
  { name:'Mohammadpur Beribadh',  district:'Mohammadpur',  count:3210, risk:'medium'   },
];

const DAYS7 = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

const FORECAST_DATA = [
  { count:'41.2K', emoji:'⬜', color:'#9ca3af', temp:'27°C', label:'normal'   },
  { count:'47.8K', emoji:'🟡', color:'#d97706', temp:'29°C', label:'medium'   },
  { count:'52.1K', emoji:'🟠', color:'#ea580c', temp:'30°C', label:'high'     },
  { count:'58.4K', emoji:'🔴', color:'#dc2626', temp:'31°C', label:'critical' },
  { count:'61.2K', emoji:'🔴', color:'#dc2626', temp:'30°C', label:'critical' },
  { count:'56.7K', emoji:'🟠', color:'#ea580c', temp:'29°C', label:'high'     },
  { count:'49.3K', emoji:'🟡', color:'#d97706', temp:'28°C', label:'medium'   },
];

// Generate 892 mock machines
const MACHINES = Array.from({ length: 892 }, (_, i) => {
  const status  = STATUSES[Math.floor(Math.random() * STATUSES.length)];
  const species = SPECIES[Math.floor(Math.random() * SPECIES.length)];
  const district = DISTRICTS[i % DISTRICTS.length];
  return {
    id:       `MWB-${String(i + 1001).padStart(4, '0')}`,
    status,
    district,
    zone:     `Zone ${Math.ceil((i + 1) / 6)}`,
    count:    status === 'offline' ? 0 : Math.floor(Math.random() * 800 + 50),
    species:  species.name,
    temp:     (26 + Math.random() * 6).toFixed(1),
    humidity: Math.floor(65 + Math.random() * 30),
    battery:  status === 'offline' ? Math.floor(Math.random() * 15) : Math.floor(Math.random() * 80 + 20),
    sync:     status === 'offline' ? '> 2h ago' : `${Math.floor(Math.random() * 8 + 1)}m ago`,
  };
});

// ============================================================
// CLOCK
// ============================================================
function updateClock() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-GB', { hour12: false });
  document.getElementById('nav-clock').textContent = timeStr;
  const syncEl = document.getElementById('lastSync');
  if (syncEl) syncEl.textContent = now.toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' });
}
setInterval(updateClock, 1000);
updateClock();

// ============================================================
// PAGE NAVIGATION
// ============================================================
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  const map = { dashboard:'Dashboard', map:'Map View', machines:'Machine Network', species:'Species Analytics', reports:'Reports' };
  document.querySelectorAll('.nav-link').forEach(l => {
    if (l.textContent.trim() === map[id]) l.classList.add('active');
  });
  if (id === 'map' && !window.mapInitialized) initMap();
}

// ============================================================
// COUNTER ANIMATION
// ============================================================
function animateCount(el) {
  const target   = parseInt(el.dataset.count);
  const duration = 1300;
  const start    = performance.now();
  const step = now => {
    const t    = Math.min((now - start) / duration, 1);
    const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    el.textContent = Math.floor(ease * target).toLocaleString();
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
document.querySelectorAll('[data-count]').forEach(animateCount);

// ============================================================
// ALERT LIST
// ============================================================
function renderAlerts() {
  document.getElementById('alertList').innerHTML = ALERTS.map(a => `
    <div class="alert-item ${a.level}">
      <span class="alert-dot"></span>
      <div style="flex:1">
        <div class="alert-title">${a.title}</div>
        <div class="alert-desc">${a.desc}</div>
      </div>
      <span class="alert-time">${a.time}</span>
    </div>
  `).join('');
}
renderAlerts();

// ============================================================
// FORECAST ROW
// ============================================================
function renderForecastRow() {
  const todayIdx = new Date().getDay();
  document.getElementById('forecastRow').innerHTML = FORECAST_DATA.map((f, i) => `
    <div class="forecast-day">
      <div class="day">${DAYS7[(todayIdx + i) % 7]}</div>
      <div class="risk-level">${f.emoji}</div>
      <div class="count" style="color:${f.color}">${f.count}</div>
      <div class="temp">${f.temp}</div>
    </div>
  `).join('');
}
renderForecastRow();

// ============================================================
// SIDEBAR ZONES
// ============================================================
function renderSidebarZones() {
  const el = document.getElementById('sidebarZones');
  if (!el) return;
  const riskColors = { critical:'#dc2626', high:'#ea580c', medium:'#d97706', low:'#16a34a' };
  el.innerHTML = ZONES_RISK.map(z => `
    <div class="zone-item">
      <div>
        <div class="zone-name">${z.name}</div>
        <div style="font-size:11px;color:var(--text-muted)">${z.district}</div>
      </div>
      <div style="text-align:right">
        <div class="zone-count" style="color:${riskColors[z.risk]}">${z.count.toLocaleString()}</div>
        <span class="risk-badge ${z.risk}" style="margin-top:4px;font-size:10px;display:inline-block">${z.risk}</span>
      </div>
    </div>
  `).join('');
}
renderSidebarZones();

// ============================================================
// MACHINE TABLE
// ============================================================
let machineCurrentPage = 1;
const MACHINE_PAGE_SIZE = 20;

function renderMachineTable() {
  const q  = document.getElementById('machineSearch').value.toLowerCase();
  const st = document.getElementById('statusFilter').value;
  const di = document.getElementById('districtFilter').value;

  const filtered = MACHINES.filter(m =>
    (!q  || m.id.toLowerCase().includes(q) || m.zone.toLowerCase().includes(q) || m.district.toLowerCase().includes(q)) &&
    (!st || m.status === st) &&
    (!di || m.district === di)
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / MACHINE_PAGE_SIZE));
  if (machineCurrentPage > totalPages) machineCurrentPage = 1;

  const page = filtered.slice((machineCurrentPage - 1) * MACHINE_PAGE_SIZE, machineCurrentPage * MACHINE_PAGE_SIZE);

  document.getElementById('pageInfo').textContent =
    `Page ${machineCurrentPage} of ${totalPages}  ·  ${filtered.length.toLocaleString()} machines`;

  document.getElementById('machineTableBody').innerHTML = page.map(m => {
    const batteryColor = m.battery < 20 ? 'var(--accent-red)' : m.battery < 50 ? 'var(--accent-amber)' : 'var(--accent-green)';
    return `
      <tr>
        <td>${m.id}</td>
        <td><span class="online-dot ${m.status}"></span>${m.status.charAt(0).toUpperCase() + m.status.slice(1)}</td>
        <td>${m.district} · ${m.zone}</td>
        <td class="mono-num">${m.count.toLocaleString()}</td>
        <td style="font-size:12px;color:var(--text-secondary);font-style:italic">${m.species}</td>
        <td class="mono-num">${m.temp}°C</td>
        <td class="mono-num">${m.humidity}%</td>
        <td>
          <div style="display:flex;align-items:center;gap:6px">
            <div style="width:44px;height:5px;border-radius:3px;background:var(--bg-elevated);overflow:hidden">
              <div style="height:100%;width:${m.battery}%;background:${batteryColor};border-radius:3px"></div>
            </div>
            <span class="mono-num">${m.battery}%</span>
          </div>
        </td>
        <td style="font-size:12px;color:var(--text-muted)">${m.sync}</td>
      </tr>
    `;
  }).join('');
}

function changePage(delta) {
  machineCurrentPage = Math.max(1, machineCurrentPage + delta);
  renderMachineTable();
}

renderMachineTable();

// ============================================================
// SPECIES CARDS
// ============================================================
function renderSpeciesCards() {
  const el = document.getElementById('speciesCards');
  if (!el) return;
  el.innerHTML = SPECIES.map(s => `
    <div class="species-card">
      <span class="species-dot" style="background:${s.color}"></span>
      <div class="species-name">${s.name}</div>
      <div class="species-latin">${s.name}</div>
      <div class="species-count-big" style="color:${s.color}">${s.count.toLocaleString()}</div>
      <div class="species-bar">
        <div class="species-bar-fill" style="width:${s.pct}%;background:${s.color}"></div>
      </div>
      <div class="species-pct">${s.pct}% of total today</div>
    </div>
  `).join('');
}
renderSpeciesCards();

// ============================================================
// REPORTS
// ============================================================
const REPORT_WEEKS = [
  { week:'Week 18 · Apr 28 – May 4',  risk:'high',   count:'1.02M', zones:12, status:'Published' },
  { week:'Week 17 · Apr 21 – Apr 27', risk:'medium', count:'870K',  zones:7,  status:'Published' },
  { week:'Week 16 · Apr 14 – Apr 20', risk:'medium', count:'812K',  zones:5,  status:'Published' },
  { week:'Week 15 · Apr 7 – Apr 13',  risk:'low',    count:'654K',  zones:2,  status:'Published' },
];

function renderReports() {
  const el = document.getElementById('reportsGrid');
  if (!el) return;
  el.innerHTML = REPORT_WEEKS.map(r => `
    <div class="report-card">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
        <div style="font-size:14px;font-weight:600;color:var(--text-primary)">${r.week}</div>
        <span class="risk-badge ${r.risk}">${r.risk}</span>
      </div>
      <div class="report-row"><span class="report-key">Total detected</span><span class="report-val">${r.count}</span></div>
      <div class="report-row"><span class="report-key">High-risk zones</span><span class="report-val">${r.zones}</span></div>
      <div class="report-row"><span class="report-key">Status</span><span class="report-val" style="color:var(--accent-green)">${r.status}</span></div>
      <button class="btn-outline">↓ Download PDF</button>
    </div>
  `).join('');
}
renderReports();

// ============================================================
// CHARTS
// ============================================================
Chart.defaults.color       = '#5a7090';
Chart.defaults.borderColor = 'rgba(255,255,255,0.06)';
Chart.defaults.font.family = "'IBM Plex Sans', sans-serif";

// Utility: date labels
function dateLabels(n, daysBack = 0) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i) + daysBack);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  });
}
function makeWave(base, noise, seed) {
  return Array.from({ length: 30 }, (_, i) =>
    Math.round(base + Math.sin((i + seed) / 5) * noise + Math.random() * noise * 0.3)
  );
}

// — Forecast chart
const fLabels  = dateLabels(14, -7);
const fActual  = [32000,35400,38200,41000,38700,42300,44100,45200,48700,51200,null,null,null,null];
const fForecast= [null,null,null,null,null,null,null,45200,52100,58400,61200,56700,49300,null];

new Chart(document.getElementById('forecastChart'), {
  type: 'line',
  data: {
    labels: fLabels,
    datasets: [
      { label:'Observed', data:fActual,   borderColor:'#2563eb', backgroundColor:'rgba(37,99,235,0.07)',  tension:0.4, borderWidth:2, pointRadius:3, fill:true },
      { label:'Forecast', data:fForecast, borderColor:'#d97706', backgroundColor:'rgba(217,119,6,0.05)',  tension:0.4, borderWidth:2, borderDash:[5,4], pointRadius:3, fill:true },
    ],
  },
  options: {
    responsive:true, maintainAspectRatio:false,
    plugins: { legend:{ position:'top', labels:{ boxWidth:12, padding:16, font:{ size:11 } } }, tooltip:{ mode:'index', intersect:false } },
    scales: {
      x: { grid:{ color:'rgba(255,255,255,0.05)' }, ticks:{ font:{ size:10 } } },
      y: { grid:{ color:'rgba(255,255,255,0.05)' }, ticks:{ font:{ size:10 }, callback: v => v >= 1000 ? (v/1000).toFixed(0)+'K' : v } },
    },
  },
});

// — Species doughnut
new Chart(document.getElementById('speciesDoughnut'), {
  type: 'doughnut',
  data: {
    labels:   SPECIES.map(s => s.name),
    datasets: [{ data: SPECIES.map(s => s.pct), backgroundColor: SPECIES.map(s => s.color), borderWidth:3, borderColor:'#fff' }],
  },
  options: {
    responsive:true, maintainAspectRatio:false, cutout:'66%',
    plugins: { legend:{ position:'right', labels:{ boxWidth:10, padding:10, font:{ size:11 } } } },
  },
});

// — Hourly bar
const hours      = Array.from({ length:24 }, (_, i) => `${String(i).padStart(2,'0')}:00`);
const hourlyData = hours.map((_, i) => Math.floor(3000 + Math.sin(i / 3.8) * 1800 + Math.random() * 800));
new Chart(document.getElementById('hourlyChart'), {
  type: 'bar',
  data: {
    labels:   hours,
    datasets: [{ data:hourlyData, backgroundColor: hourlyData.map(v => v>5000?'rgba(220,38,38,0.65)':v>4000?'rgba(217,119,6,0.65)':'rgba(37,99,235,0.45)'), borderRadius:3 }],
  },
  options: {
    responsive:true, maintainAspectRatio:false,
    plugins: { legend:{ display:false } },
    scales: {
      x: { grid:{ display:false }, ticks:{ font:{ size:9 }, maxRotation:0, autoSkip:true, maxTicksLimit:8 } },
      y: { grid:{ color:'rgba(255,255,255,0.05)' }, ticks:{ font:{ size:10 }, callback: v => v>=1000 ? (v/1000).toFixed(1)+'K' : v } },
    },
  },
});

// — Species 30-day trend
const days30 = dateLabels(30);
new Chart(document.getElementById('speciesTrendChart'), {
  type: 'line',
  data: {
    labels:   days30,
    datasets: SPECIES.slice(0,4).map(s => ({
      label: s.name, data: makeWave(s.count / 30, s.count / 50, s.name.length),
      borderColor: s.color, backgroundColor:'transparent', tension:0.4, borderWidth:2, pointRadius:1,
    })),
  },
  options: {
    responsive:true, maintainAspectRatio:false,
    plugins: { legend:{ position:'top', labels:{ boxWidth:10, padding:10, font:{ size:11 } } } },
    scales: {
      x: { ticks:{ font:{ size:9 }, maxTicksLimit:8 } },
      y: { grid:{ color:'rgba(255,255,255,0.05)' }, ticks:{ font:{ size:10 }, callback: v => v>=1000 ? (v/1000).toFixed(1)+'K' : v } },
    },
  },
});

// — Species by district stacked bar
new Chart(document.getElementById('speciesDistrictChart'), {
  type: 'bar',
  data: {
    labels:   DISTRICTS,
    datasets: SPECIES.slice(0,4).map(s => ({
      label: s.name.split(' ')[1] || s.name,
      data:  DISTRICTS.map(() => Math.floor(Math.random() * 5000 + 1000)),
      backgroundColor: s.color + 'bb', borderRadius:3,
    })),
  },
  options: {
    responsive:true, maintainAspectRatio:false,
    plugins: { legend:{ position:'top', labels:{ boxWidth:10, padding:8, font:{ size:10 } } } },
    scales: {
      x: { stacked:true, ticks:{ font:{ size:9 } } },
      y: { stacked:true, grid:{ color:'rgba(255,255,255,0.05)' }, ticks:{ font:{ size:9 }, callback: v => v>=1000 ? (v/1000).toFixed(0)+'K' : v } },
    },
  },
});

// — Confusion monitor
new Chart(document.getElementById('confusionChart'), {
  type: 'line',
  data: {
    labels: dateLabels(14),
    datasets: [
      { label:'Cx. pipiens confidence',    data: Array.from({length:14}, () => +(0.72+Math.random()*0.18).toFixed(2)), borderColor:'#2563eb', tension:0.4, borderWidth:2, fill:false, pointRadius:3 },
      { label:'Other_species confidence',  data: Array.from({length:14}, () => +(0.68+Math.random()*0.22).toFixed(2)), borderColor:'#d97706', tension:0.4, borderWidth:2, fill:false, pointRadius:3 },
      { label:'Threshold (0.80)',          data: Array.from({length:14}, () => 0.80), borderColor:'rgba(220,38,38,0.45)', borderDash:[4,3], borderWidth:1.5, pointRadius:0 },
    ],
  },
  options: {
    responsive:true, maintainAspectRatio:false,
    plugins: { legend:{ position:'top', labels:{ boxWidth:10, padding:10, font:{ size:11 } } } },
    scales: {
      x: { ticks:{ font:{ size:9 } } },
      y: { min:0.5, max:1.0, grid:{ color:'rgba(255,255,255,0.05)' }, ticks:{ font:{ size:10 }, callback: v => (v*100).toFixed(0)+'%' } },
    },
  },
});

// ============================================================
// LEAFLET MAP
// ============================================================
let leafletMap, heatLayer, machineLayerGroup, zoneLayerGroup;
window.mapLayers = { heatmap:true, machines:true, zones:true };

function initMap() {
  window.mapInitialized = true;

  leafletMap = L.map('leaflet-map', { center:[23.76, 90.38], zoom:12 });

  // Light Voyager tiles — readable on light UI
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap contributors © CARTO',
    subdomains: 'abcd', maxZoom: 19,
  }).addTo(leafletMap);

  // — Heatmap (circle-marker simulation)
  heatLayer = L.layerGroup();
  const hotspots = [
    [23.726, 90.386, 1.0],  // Demra — critical
    [23.768, 90.358, 0.92], // Rayer Bazar
    [23.806, 90.357, 0.78], // Mirpur
    [23.822, 90.398, 0.62], // Uttara
    [23.752, 90.367, 0.55], // Mohammadpur
    [23.737, 90.415, 0.48], // Jatrabari
  ];

  hotspots.forEach(([lat, lng, intensity]) => {
    for (let i = 0; i < 90; i++) {
      const lat2 = lat + (Math.random() - 0.5) * 0.042;
      const lng2 = lng + (Math.random() - 0.5) * 0.042;
      const v    = intensity * (0.55 + Math.random() * 0.45);
      const fill = v > 0.85 ? '#bd0026' : v > 0.70 ? '#f03b20' : v > 0.50 ? '#fd8d3c' : v > 0.30 ? '#fecc5c' : '#ffffb2';
      const r    = v > 0.75 ? 14 : v > 0.50 ? 10 : v > 0.30 ? 7 : 5;
      heatLayer.addLayer(L.circleMarker([lat2, lng2], {
        radius: r, fillColor: fill, fillOpacity: v * 0.20,
        color:'transparent', weight:0,
      }));
    }
  });
  // Background scatter
  for (let i = 0; i < 200; i++) {
    heatLayer.addLayer(L.circleMarker([
      23.70 + Math.random() * 0.16,
      90.34 + Math.random() * 0.11,
    ], {
      radius: 4, fillColor:'#ffffb2', fillOpacity: Math.random() * 0.10,
      color:'transparent', weight:0,
    }));
  }
  heatLayer.addTo(leafletMap);

  // — Machine markers (sample 150)
  machineLayerGroup = L.layerGroup();
  MACHINES.slice(0, 150).forEach(m => {
    const lat = 23.70 + Math.random() * 0.16;
    const lng = 90.34 + Math.random() * 0.11;
    const col = m.status==='online' ? '#16a34a' : m.status==='warning' ? '#d97706' : '#9ca3af';
    const icon = L.divIcon({
      html: `<div style="width:10px;height:10px;border-radius:50%;background:${col};border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,0.25)"></div>`,
      className:'', iconSize:[10,10], iconAnchor:[5,5],
    });
    const marker = L.marker([lat, lng], { icon });
    marker.bindPopup(`
      <div class="popup-inner">
        <div class="popup-title">${m.id}</div>
        <div class="popup-row"><span class="popup-key">Status</span><span class="popup-val">${m.status}</span></div>
        <div class="popup-row"><span class="popup-key">Count today</span><span class="popup-val">${m.count.toLocaleString()}</span></div>
        <div class="popup-row"><span class="popup-key">Top species</span><span class="popup-val">${m.species.split(' ').slice(0,2).join(' ')}</span></div>
        <div class="popup-row"><span class="popup-key">Temperature</span><span class="popup-val">${m.temp}°C</span></div>
        <div class="popup-row"><span class="popup-key">Humidity</span><span class="popup-val">${m.humidity}%</span></div>
        <div class="popup-row"><span class="popup-key">Battery</span><span class="popup-val">${m.battery}%</span></div>
        <div class="popup-row"><span class="popup-key">Last sync</span><span class="popup-val">${m.sync}</span></div>
      </div>
    `, { maxWidth:250 });
    machineLayerGroup.addLayer(marker);
  });
  machineLayerGroup.addTo(leafletMap);

  // — Risk zone circles
  zoneLayerGroup = L.layerGroup();
  const zoneCoords = [
    { center:[23.726,90.386], r:0.018, risk:'critical', name:'Demra Zone 4'     },
    { center:[23.768,90.358], r:0.015, risk:'critical', name:'Rayer Bazar West' },
    { center:[23.806,90.357], r:0.013, risk:'high',     name:'Mirpur-10'        },
    { center:[23.752,90.367], r:0.012, risk:'medium',   name:'Mohammadpur'      },
    { center:[23.737,90.415], r:0.010, risk:'high',     name:'Jatrabari'        },
  ];
  const riskColors = { critical:'#dc2626', high:'#ea580c', medium:'#d97706', low:'#16a34a' };
  zoneCoords.forEach(z => {
    const circle = L.circle(z.center, {
      radius: z.r * 111000,
      color:       riskColors[z.risk],
      fillColor:   riskColors[z.risk],
      fillOpacity: 0.10,
      weight: 2, dashArray:'6,4', opacity:0.85,
    });
    circle.bindTooltip(`<b>${z.name}</b><br>Risk: <b>${z.risk}</b>`, { sticky:true });
    zoneLayerGroup.addLayer(circle);
  });
  zoneLayerGroup.addTo(leafletMap);
}

function toggleLayer(name, el) {
  const sw = el.querySelector('.toggle-switch');
  window.mapLayers[name] = !window.mapLayers[name];
  sw.classList.toggle('on',  window.mapLayers[name]);
  sw.classList.toggle('off', !window.mapLayers[name]);
  if (!leafletMap) return;
  const layerMap = { heatmap:heatLayer, machines:machineLayerGroup, zones:zoneLayerGroup };
  const layer = layerMap[name];
  if (!layer) return;
  window.mapLayers[name] ? leafletMap.addLayer(layer) : leafletMap.removeLayer(layer);
}
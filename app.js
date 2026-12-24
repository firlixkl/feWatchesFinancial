'use strict';
/* FeWatches: gestión de compra, arreglo y venta de relojes.
   Todo se guarda en el propio móvil (IndexedDB). Copia de seguridad en un archivo .json. */

// ───────────────────────── Iconos ─────────────────────────
// Trazos de Lucide (https://lucide.dev), licencia ISC, © Lucide Icons and Contributors
const ICONS = {
  watch: '<path d="M12 10v2.2l1.6 1" /><path d="m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05" /><path d="m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05" /><circle cx="12" cy="12" r="6" />',
  box: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" /><path d="M12 22V12" /><polyline points="3.29 7 12 12 20.71 7" /><path d="m7.5 4.27 9 5.15" />',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" />',
  heart: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />',
  settings: '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" /><circle cx="12" cy="12" r="3" />',
  camera: '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" /><circle cx="12" cy="13" r="3" />',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z" />',
  crystal: '<path d="M10.5 3 8 9l4 13 4-13-2.5-6" /><path d="M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z" /><path d="M2 9h20" />',
  person: '<path d="m14.305 19.53.923-.382" /><path d="m15.228 16.852-.923-.383" /><path d="m16.852 15.228-.383-.923" /><path d="m16.852 20.772-.383.924" /><path d="m19.148 15.228.383-.923" /><path d="m19.53 21.696-.382-.924" /><path d="M2 21a8 8 0 0 1 10.434-7.62" /><path d="m20.772 16.852.924-.383" /><path d="m20.772 19.148.924.383" /><circle cx="10" cy="8" r="5" /><circle cx="18" cy="18" r="3" />',
  battery: '<path d="M22 14v-4" /><rect x="2" y="6" width="16" height="12" rx="2" />',
  strap: '<path d="M9 17H7A5 5 0 0 1 7 7h2" /><path d="M15 7h2a5 5 0 1 1 0 10h-2" /><line x1="8" x2="16" y1="12" y2="12" />',
  clean: '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" /><path d="M20 2v4" /><path d="M22 4h-4" /><circle cx="4" cy="20" r="2" />',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" />',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" /><circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />',
  other: '<circle cx="12" cy="12" r="10" /><path d="M17 12h.01" /><path d="M12 12h.01" /><path d="M7 12h.01" />',
  timer: '<line x1="10" x2="14" y1="2" y2="2" /><line x1="12" x2="15" y1="14" y2="11" /><circle cx="12" cy="14" r="8" />',
  status: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" />',
  money: '<rect width="20" height="12" x="2" y="6" rx="2" /><circle cx="12" cy="12" r="2" /><path d="M6 12h.01M18 12h.01" />',
  cart: '<path d="m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18" /><path d="M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25" /><circle cx="18" cy="20" r="2" /><circle cx="8" cy="20" r="2" />',
  undo: '<path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />',
  edit: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /><path d="m15 5 4 4" />',
  download: '<path d="M12 15V3" /><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" />',
  share: '<circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" x2="15.42" y1="13.51" y2="17.49" /><line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />',
  wallet: '<path d="M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17" /><path d="m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9" /><path d="m2 16 6 6" /><circle cx="16" cy="9" r="2.9" /><circle cx="6" cy="5" r="3" />',
  tools: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />',
  plus: '<path d="M5 12h14" /><path d="M12 5v14" />',
  back: '<path d="m12 19-7-7 7-7" /><path d="M19 12H5" />',
  warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" />',
  check: '<rect width="18" height="18" x="3" y="3" rx="2" /><path d="m9 12 2 2 4-4" />',
  square: '<rect width="18" height="18" x="3" y="3" rx="2" />',
  calc: '<rect width="16" height="20" x="4" y="2" rx="2" /><path d="M8 6h8" /><path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01" />',
  megaphone: '<path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" /><path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" /><path d="M8 6v8" />',
  auto: '<path d="M11 10.27 7 3.34" /><path d="m11 13.73-4 6.93" /><path d="M12 22v-2" /><path d="M12 2v2" /><path d="M14 12h8" /><path d="m17 20.66-1-1.73" /><path d="m17 3.34-1 1.73" /><path d="M2 12h2" /><path d="m20.66 17-1.73-1" /><path d="m20.66 7-1.73 1" /><path d="m3.34 17 1.73-1" /><path d="m3.34 7 1.73 1" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="12" r="8" />',
};
const ic = name => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.other}</svg>`;

// ───────────────────────── Constantes ─────────────────────────
// open: sigue en stock. owned: te lo quedas; sale del stock y lo gastado cuenta como gasto, no como venta con pérdida
const STATUSES = {
  comprado:       { label: 'Comprado',       open: true },
  en_reparacion:  { label: 'En reparación',  open: true },
  arreglado:      { label: 'Arreglado',      open: true },
  a_la_venta:     { label: 'A la venta',     open: true },
  vendido:        { label: 'Vendido',        open: false },
  en_propiedad:   { label: 'En propiedad',   open: false, owned: true },
  devuelto:       { label: 'Devuelto',       open: false },
  para_piezas:    { label: 'Para piezas',    open: false },
};
const COST_TYPES = {
  reparacion: { label: 'Reparación / repuesto', ico: 'wrench' },
  cristal:    { label: 'Cristal',               ico: 'crystal' },
  relojero:   { label: 'Servicio de relojero',  ico: 'person' },
  pila:       { label: 'Pila / junta',          ico: 'battery' },
  correa:     { label: 'Correa / armis',        ico: 'strap' },
  pulido:     { label: 'Pulido / limpieza',     ico: 'clean' },
  envio:      { label: 'Envío de piezas o arreglos',                 ico: 'truck' },
  comision:   { label: 'Comisión plataforma',   ico: 'tag' },
  otro:       { label: 'Otro',                  ico: 'other' },
};
const EXPENSE_TYPES = ['Herramientas', 'Consumibles', 'Suscripciones', 'Material de envío', 'Otro'];
// Lista cerrada: no se puede ampliar desde la app
const CONDITIONS = ['Nuevo', 'Como nuevo', 'Muy bueno', 'Bueno', 'Aceptable', 'Para revisar', 'No funciona'];
const DEFAULT_SETTINGS = {
  hourlyRate: 10,
  platforms: ['Wallapop', 'Vinted', 'eBay', 'Chrono24', 'Todocoleccion', 'Milanuncios', 'Mercadillo', 'Particular', 'Tienda', 'Otro'],
  theme: 'dark',
  autoCapital: true,
  staleDays: 30,      // aviso de relojes parados; 0 = sin aviso
  payPending: {},     // plataforma → si la última venta quedó pendiente de cobro
  lastExport: null,
};

// ───────────────────────── Base de datos ─────────────────────────
const DB_NAME = 'fewatches';
const STORES = ['watches', 'entries', 'lots', 'expenses', 'capital', 'photos', 'kv'];
let db;
function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      for (const s of STORES) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: s === 'kv' ? 'key' : 'id' });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
function tx(store, mode, fn) {
  return new Promise((res, rej) => {
    const t = db.transaction(store, mode);
    const out = fn(t.objectStore(store));
    t.oncomplete = () => res(out && 'result' in out ? out.result : out);
    t.onerror = t.onabort = () => rej(t.error);
  });
}
const dbAll = s => tx(s, 'readonly', st => st.getAll());
const dbPut = (s, v) => tx(s, 'readwrite', st => st.put(v));
const dbDel = (s, id) => tx(s, 'readwrite', st => st.delete(id));
const dbGet = (s, id) => tx(s, 'readonly', st => st.get(id));
const dbClear = s => tx(s, 'readwrite', st => st.clear());

// Estado en memoria (todo menos las fotos, que se cargan bajo demanda)
const S = { watches: [], entries: [], lots: [], expenses: [], capital: [], settings: { ...DEFAULT_SETTINGS }, timer: null };
async function loadAll() {
  for (const s of ['watches', 'entries', 'lots', 'expenses', 'capital']) S[s] = await dbAll(s);
  const st = await dbGet('kv', 'settings');
  S.settings = { ...DEFAULT_SETTINGS, ...(st ? st.value : {}) };
  const tm = await dbGet('kv', 'timer');
  S.timer = tm ? tm.value : null;
  await migrate();
  applyTheme();
}
// Pone al día datos guardados con versiones anteriores
async function migrate() {
  delete S.settings.conditions;
  for (const w of S.watches) {
    let changed = false;
    const known = CONDITIONS.find(c => c.toLowerCase() === String(w.condition || '').trim().toLowerCase());
    if (known && known !== w.condition) { w.condition = known; changed = true; }
    if (needsShare(w)) { w.lotShare = lotShare(S.lots.find(l => l.id === w.lotId), w); changed = true; }
    // El valor real que ya estaba puesto es el primer punto de la evolución, con la fecha en que se guardó
    if (!w.prices && STATUSES[w.status]?.owned && num(w.realValue)) { putPrice(w, dayOf('', w.updatedAt || w.createdAt), num(w.realValue)); changed = true; }
    if (w.status === 'a_la_venta' && !w.listLog) {
      // Antes la fecha se reiniciaba al cambiar el precio: la de publicación se recupera del historial
      const h = w.history || [];
      let i = h.length;
      while (i > 0 && h[i - 1].status === 'a_la_venta') i--;
      const priced = w.listedDate;
      if (h[i]?.date && (!priced || h[i].date < priced)) w.listedDate = h[i].date;
      w.listLog = num(w.listedPrice) && (priced || w.listedDate) ? [{ date: priced || w.listedDate, price: num(w.listedPrice) }] : [];
      changed = true;
    }
    if (changed) await dbPut('watches', w);
  }
}
const THEME_KEY = 'fewatches-theme';
const lightQuery = matchMedia('(prefers-color-scheme: light)');
function applyTheme() {
  const t = S.settings.theme === 'auto' ? (lightQuery.matches ? 'light' : 'dark') : S.settings.theme;
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem(THEME_KEY, t); } catch { /* sin almacenamiento: se aplica igual al arrancar */ }
  $('meta[name=theme-color]').content = t === 'light' ? '#1f2a37' : '#0d1117';
}
lightQuery.addEventListener('change', applyTheme);
async function save(store, obj) {
  obj.updatedAt = Date.now();
  await dbPut(store, obj);
  const arr = S[store];
  const i = arr.findIndex(x => x.id === obj.id);
  if (i >= 0) arr[i] = obj; else arr.push(obj);
  markDirty();
}
async function remove(store, id) {
  await dbDel(store, id);
  S[store] = S[store].filter(x => x.id !== id);
  markDirty();
}
// Guarda un reloj y fija su parte del lote al cerrarlo (vendido, en propiedad, devuelto o para piezas),
// para que tocar el lote después no cambie el beneficio de lo ya vendido.
async function saveWatch(w) {
  logValue(w); logListing(w);
  if (!w.lotId || STATUSES[w.status]?.open) w.lotShare = null;
  await save('watches', w);
  if (needsShare(w)) { w.lotShare = lotShare(S.lots.find(l => l.id === w.lotId), w); await save('watches', w); }
}
async function saveSettings() { await dbPut('kv', { key: 'settings', value: S.settings }); }
async function saveTimer() { S.timer ? await dbPut('kv', { key: 'timer', value: S.timer }) : await dbDel('kv', 'timer'); }
function markDirty() { if (!S.settings.dirtySince) { S.settings.dirtySince = Date.now(); saveSettings(); } }

// ───────────────────────── Utilidades ─────────────────────────
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Entiende los importes como se escriben en España: 1.200 · 1.200,50 · 1200,5 · 1 200 €
function num(v) {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  let t = String(v ?? '').replace(/[\s€]/g, '');
  const dot = t.lastIndexOf('.'), comma = t.lastIndexOf(',');
  if (dot >= 0 && comma >= 0) t = dot > comma ? t.replace(/,/g, '') : t.replace(/\./g, '').replace(',', '.');
  else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  else t = t.replace(',', '.');
  const n = parseFloat(t);
  return isFinite(n) ? n : 0;
}
// Como se escribe en España: 1.200 € o 1.200,50 € (sin decimales si es redondo, nunca uno solo)
const fmtEUR = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always', trailingZeroDisplay: 'stripIfInteger' });
const eur = v => fmtEUR.format((Math.round((v || 0) * 100) / 100) || 0).replace('-', '−');
// En los estados contables, siempre con dos decimales y con el mismo signo menos
const fmtEUR2 = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always' });
const eur2 = v => fmtEUR2.format((Math.round((v || 0) * 100) / 100) || 0).replace('-', '−');
const neg0 = v => (v > 0.005 ? '−' : '') + eur(v);
const eurSigned = v => (v > 0 ? '+' : '') + eur(v);
const cls = v => v > 0.005 ? 'pos' : v < -0.005 ? 'neg' : '';
// Importe en verde si es positivo y en rojo si es negativo
const tint = v => `<span class="${cls(v)}">${eur(v)}</span>`;
// Fecha local del móvil (no UTC: de madrugada daría el día anterior)
const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => isoDay(new Date());
const fmtDate = d => d ? new Date(d + (d.length === 10 ? 'T12:00:00' : '')).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const fmtHours = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
const fmtClock = ms => { const s = Math.floor(ms / 1000); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(x => String(x).padStart(2, '0')).join(':'); };
const pct = v => isFinite(v) ? (v * 100).toFixed(0) + ' %' : '—';
const watchName = w => [w.brand, w.model].filter(Boolean).join(' ') || 'Reloj sin nombre';
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => t.hidden = true, 2600); }

// URLs de fotos (cache)
const photoURL = new Map();
async function getPhotoURL(id) {
  if (!id) return null;
  if (photoURL.has(id)) return photoURL.get(id);
  const p = await dbGet('photos', id);
  if (!p) return null;
  const url = URL.createObjectURL(p.blob);
  photoURL.set(id, url);
  return url;
}
async function fillPhotos(root = document) {
  for (const el of $$('[data-photo]', root)) {
    const url = await getPhotoURL(el.dataset.photo);
    if (url) { el.style.backgroundImage = `url("${url}")`; el.textContent = ''; }
  }
}
// Reduce cada foto a 1600 px como máximo para no llenar el móvil
async function compressImage(file) {
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) return file;
  const max = 1600, k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(b => r(b || file), 'image/jpeg', 0.82));
}

// ───────────────────────── Cálculos ─────────────────────────
function lotCost(lot) { return num(lot.price) + num(lot.shipping); }
function watchesInLot(lotId) { return S.watches.filter(w => w.lotId === lotId); }
const needsShare = w => !!w.lotId && w.lotShare == null && !STATUSES[w.status]?.open && S.lots.some(l => l.id === w.lotId);
// Parte del lote que toca a un reloj: la fijada al cerrarlo o, si sigue abierto, lo que queda a partes iguales
function lotShare(lot, w) {
  if (w.lotShare != null) return w.lotShare;
  const ws = watchesInLot(lot.id);
  const fixed = ws.reduce((a, x) => a + (x.lotShare ?? 0), 0);
  return (lotCost(lot) - fixed) / Math.max(1, ws.filter(x => x.lotShare == null).length);
}
function calc(w) {
  let buy;
  const lot = w.lotId && S.lots.find(l => l.id === w.lotId);
  if (lot) buy = lotShare(lot, w);
  else buy = num(w.purchasePrice) + num(w.purchaseShipping);
  const costs = S.entries.filter(e => e.watchId === w.id && e.kind === 'cost');
  const times = S.entries.filter(e => e.watchId === w.id && e.kind === 'time');
  const extra = costs.reduce((a, e) => a + num(e.amount), 0);
  let hours = times.reduce((a, e) => a + num(e.minutes) / 60, 0);
  if (S.timer && S.timer.watchId === w.id) hours += (Date.now() - S.timer.start) / 3600000;
  const total = buy + extra;
  const saleCosts = num(w.saleCommission) + num(w.saleShipping);
  let income = 0;
  if (w.status === 'vendido') income = num(w.salePrice) - saleCosts;
  else if (w.status === 'devuelto') income = num(w.refundAmount);
  const owned = !!STATUSES[w.status]?.owned;
  const closed = !owned && !STATUSES[w.status]?.open;
  const value = num(w.realValue);
  const profit = income - total;
  const labor = hours * num(S.settings.hourlyRate);
  const days = (w.status === 'vendido' && w.purchaseDate && w.saleDate)
    ? Math.round((new Date(w.saleDate) - new Date(w.purchaseDate)) / 86400000) : null;
  const target = num(w.targetPrice);
  return { buy, extra, total, hours, saleCosts, income, closed, owned, value, gain: value ? value - total : null, profit, labor, profitLabor: profit - labor,
           roi: total > 0 ? profit / total : NaN, days, target, potential: target ? target - total : null, lot, costs, times };
}
// Venta sin cobrar: el beneficio cuenta desde la venta, pero el dinero no entra en la caja hasta que llega
const isPending = w => w.status === 'vendido' && !!w.salePending;
const receivable = w => num(w.salePrice) - num(w.saleCommission);
const daysSince = d => Math.max(0, Math.round((new Date(today()) - new Date(d)) / 86400000));
const listDays = w => w.status === 'a_la_venta' && w.listedDate ? daysSince(w.listedDate) : null;
// Cada reloj puede tener su plazo; si no, vale el de Ajustes. Con 0 no avisa
const staleLimit = w => String(w.staleDays ?? '').trim() !== '' ? num(w.staleDays) : num(S.settings.staleDays);
const isStale = w => { const d = listDays(w), lim = staleLimit(w); return d != null && lim > 0 && d >= lim; };
// Precios publicados desde que está a la venta esta vez
const listingPrices = w => (w.listLog || []).filter(x => !w.listedDate || x.date >= w.listedDate);
function logListing(w, date = today()) {
  const price = num(w.listedPrice);
  if (w.status !== 'a_la_venta' || !price) return;
  w.listedDate ||= date;
  if (listingPrices(w).pop()?.price === price) return;
  if (date < w.listedDate) date = w.listedDate;
  w.listLog = [...(w.listLog || []).filter(x => x.date !== date), { date, price }].sort((a, b) => a.date.localeCompare(b.date));
}
const todo = w => (w.tasks || []).filter(t => !t.done);
const taskPaid = t => !!t.entryId && S.entries.some(e => e.id === t.entryId);
// Coste previsto de lo pendiente que aún no está apuntado como gasto
const planned = w => todo(w).reduce((a, t) => a + (taskPaid(t) ? 0 : num(t.cost)), 0);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
function dayOf(d, ts) { return d || (ts ? isoDay(new Date(ts)) : '0000-00-00'); }
// Todos los cobros (+) y pagos (−) de la actividad, uno a uno. Lo que metes o sacas de tu bolsillo va aparte.
// «o» ordena los del mismo día: primero cobros, luego pagos. «date» es cuándo cuenta para el resultado y
// «cash» cuándo se mueve el dinero (null: todavía no ha llegado).
function movements() {
  const ev = [];
  const add = (kind, date, o, v, label, cash = date) => { if (v) ev.push({ kind, date, o, v, label, cash }); };
  S.watches.forEach(w => {
    const name = watchName(w);
    if (!S.lots.some(l => l.id === w.lotId)) add('compra', dayOf(w.purchaseDate, w.createdAt), 2, -(num(w.purchasePrice) + num(w.purchaseShipping)), 'Compra de ' + name);
    if (w.status === 'vendido') {
      const d = closeDate(w);
      // La comisión se descuenta al cobrar; el envío lo pagas al vender
      const paid = isPending(w) ? null : w.paidDate > d ? w.paidDate : d;
      add('venta', d, 1, num(w.salePrice), 'Venta de ' + name, paid);
      add('gastoVenta', d, 1, -num(w.saleCommission), 'Comisión de ' + name, paid);
      add('gastoVenta', d, 1, -num(w.saleShipping), 'Envío de ' + name);
    }
    if (w.status === 'devuelto') add('reembolso', closeDate(w), 1, num(w.refundAmount), 'Reembolso de ' + name);
  });
  S.lots.forEach(l => add('compra', dayOf(l.date, l.createdAt), 2, -lotCost(l), 'Compra del lote ' + (l.name || '')));
  S.entries.filter(e => e.kind === 'cost').forEach(e => {
    const w = S.watches.find(x => x.id === e.watchId);
    if (w) add(e.type === 'relojero' ? 'taller' : 'arreglo', dayOf(e.date, e.updatedAt), 2, -num(e.amount), (e.concept || COST_TYPES[e.type]?.label || 'Gasto') + ' · ' + watchName(w));
  });
  S.expenses.forEach(x => add('general', dayOf(x.date, x.updatedAt), 2, -num(x.amount), 'Gasto general: ' + (x.concept || x.category || '')));
  return ev;
}
// Día en que un reloj deja de estar en stock
function closeDate(w) {
  if (w.status === 'vendido') return dayOf(w.saleDate, w.updatedAt);
  if (w.status === 'devuelto') return dayOf(w.refundDate, w.updatedAt);
  if (w.status === 'en_propiedad') return dayOf(w.ownedDate || w.purchaseDate, w.createdAt);
  return dayOf((w.history || []).filter(h => h.status === w.status).pop()?.date, w.updatedAt);
}
// Cuando un gasto deja la caja en negativo, lo que falta se cuenta como aportado de tu bolsillo
// (solo la diferencia, nunca el precio entero).
function autoCapital() {
  if (!S.settings.autoCapital) return [];
  const ev = [...S.capital.map(x => ({ date: dayOf(x.date), o: 0, v: num(x.amount) })), ...movements().filter(m => m.cash).map(m => ({ ...m, date: m.cash }))];
  ev.sort((a, b) => a.date.localeCompare(b.date) || a.o - b.o);
  let bal = 0;
  const auto = [];
  for (const e of ev) {
    bal += e.v;
    if (bal < -0.005) { auto.push({ date: e.date, amount: -bal, label: e.label || 'Retirada' }); bal = 0; }
  }
  return auto;
}
const buyDate = (w, c) => c.lot ? dayOf(c.lot.date, c.lot.createdAt) : dayOf(w.purchaseDate, w.createdAt);
// Gasto en los relojes que te quedas: cuenta desde el día en que pasan a ser tuyos; lo que les pongas después, en su fecha
function ownedSpend() {
  return S.watches.filter(w => STATUSES[w.status]?.owned).flatMap(w => {
    const c = calc(w), since = closeDate(w), label = 'Me quedo ' + watchName(w);
    const at = d => d > since ? d : since;
    return [{ date: at(buyDate(w, c)), v: c.buy, label }, ...c.costs.map(e => ({ date: at(dayOf(e.date, e.updatedAt)), v: num(e.amount), label }))].filter(x => x.v);
  });
}
// Existencias a precio de coste al terminar un día (sin fecha: ahora mismo)
function stockAt(end) {
  const by = d => !end || d <= end;
  let v = 0;
  S.lots.forEach(l => { if (by(dayOf(l.date, l.createdAt))) v += lotCost(l) - watchesInLot(l.id).reduce((a, w) => a + lotShare(l, w), 0); });
  S.watches.forEach(w => {
    if (!STATUSES[w.status]?.open && by(closeDate(w))) return;
    const c = calc(w);
    if (by(buyDate(w, c))) v += c.buy;
    c.costs.forEach(e => { if (by(dayOf(e.date, e.updatedAt))) v += num(e.amount); });
  });
  return v;
}
// Cuentas de un ejercicio (año natural) o, sin año, de toda la actividad.
// Sigue el orden de la cuenta de pérdidas y ganancias y del balance del Plan General de Contabilidad de pymes.
function accounts(year) {
  const end = year && `${year}-12-31`, before = year && `${year - 1}-12-31`;
  const mv = movements();
  const k = {}, kc = {};   // por fecha de la operación y por fecha del cobro o pago
  const inYear = d => d && (!year || d.slice(0, 4) === String(year));
  mv.forEach(m => {
    if (inYear(m.date)) k[m.kind] = (k[m.kind] || 0) + m.v;
    if (inYear(m.cash)) kc[m.kind] = (kc[m.kind] || 0) + m.v;
  });
  const get = x => k[x] || 0, getCash = x => kc[x] || 0;
  const stock = stockAt(end), stockStart = year ? stockAt(before) : 0;
  const purchases = get('compra') + get('arreglo') + get('reembolso');
  const owned = -ownedSpend().reduce((a, x) => a + (!year || x.date.slice(0, 4) === String(year) ? x.v : 0), 0);
  const supplies = purchases + (stock - stockStart) + get('taller') - owned;
  const otherCosts = get('gastoVenta') + get('general');
  const collected = getCash('venta') + getCash('reembolso');
  const paid = ['compra', 'arreglo', 'taller', 'gastoVenta', 'general'].reduce((a, x) => a + getCash(x), 0);
  // Balance de situación al cierre
  const upTo = (list, date, val) => list.reduce((a, x) => a + (!end || date(x) <= end ? val(x) : 0), 0);
  const capital = upTo(S.capital, x => dayOf(x.date), x => num(x.amount)) + upTo(autoCapital(), x => x.date, x => x.amount);
  const cash = capital + upTo(mv.filter(m => m.cash), m => m.cash, m => m.v);
  // Vendido antes del cierre y sin cobrar en esa fecha
  const owed = upTo(mv, m => m.date, m => !m.cash || (end && m.cash > end) ? m.v : 0);
  const result = get('venta') + supplies + owned + otherCosts;
  const equity = cash + stock + owed;
  return { get, getCash, owed, owned, stock, stockStart, purchases, supplies, otherCosts, collected, paid, balance: collected + paid, result, capital, cash, equity, previous: equity - capital - result };
}
// Años con movimientos, del más reciente al más antiguo
function activeYears() {
  return [...new Set([...movements(), ...movements().filter(m => m.cash).map(m => ({ date: m.cash })), ...S.capital.map(x => ({ date: dayOf(x.date) }))].map(m => +m.date.slice(0, 4)).filter(Boolean))].sort((a, b) => b - a);
}
function totals() {
  const all = S.watches.map(w => ({ w, c: calc(w) }));
  const capitalManual = S.capital.reduce((a, x) => a + num(x.amount), 0);
  const auto = autoCapital();
  const capitalAuto = auto.reduce((a, x) => a + x.amount, 0);
  const capitalIn = capitalManual + capitalAuto;
  const general = S.expenses.reduce((a, x) => a + num(x.amount), 0);
  // Compras: los lotes cuentan una vez aunque no tengan relojes asignados
  const lotsTotal = S.lots.reduce((a, l) => a + lotCost(l), 0);
  const buyNoLot = all.filter(x => !x.c.lot).reduce((a, x) => a + x.c.buy, 0);
  const purchases = lotsTotal + buyNoLot;
  const extras = all.reduce((a, x) => a + x.c.extra, 0);
  const income = all.reduce((a, x) => a + x.c.income, 0);
  const grossSales = all.filter(x => x.w.status === 'vendido').reduce((a, x) => a + num(x.w.salePrice), 0);
  const saleCosts = all.filter(x => x.w.status === 'vendido').reduce((a, x) => a + x.c.saleCosts, 0);
  const closed = all.filter(x => x.c.closed);
  const open = all.filter(x => !x.c.closed && !x.c.owned);
  const owned = all.filter(x => x.c.owned);
  const ownedCost = owned.reduce((a, x) => a + x.c.total, 0);
  const ownedValue = owned.reduce((a, x) => a + x.c.value, 0);
  // La diferencia solo compara los que tienen valor puesto
  const ownedGain = owned.reduce((a, x) => a + (x.c.gain ?? 0), 0);
  const unvalued = owned.filter(x => !x.c.value).length;
  const realized = closed.reduce((a, x) => a + x.c.profit, 0);
  const stockCost = open.reduce((a, x) => a + x.c.total, 0);
  const stockTarget = open.reduce((a, x) => a + (x.c.target || x.c.total), 0);
  // Parte de los lotes que no está asignada a ningún reloj
  const emptyLots = S.lots.reduce((a, l) => a + lotCost(l) - watchesInLot(l.id).reduce((b, w) => b + lotShare(l, w), 0), 0);
  const pending = all.filter(x => isPending(x.w));
  const owed = pending.reduce((a, x) => a + receivable(x.w), 0);
  const cash = capitalIn + income - owed - purchases - extras - general;
  const net = realized - ownedCost - general;
  const hours = all.reduce((a, x) => a + x.c.hours, 0);
  const collected = income + saleCosts - pending.reduce((a, x) => a + num(x.w.salePrice), 0);
  const spent = purchases + extras + general + saleCosts - pending.reduce((a, x) => a + num(x.w.saleCommission), 0);
  const stale = open.filter(x => isStale(x.w));
  return { all, pending, owed, stale, staleCost: stale.reduce((a, x) => a + x.c.total, 0), collected, spent, balance: collected - spent, capitalIn, capitalManual, capitalAuto, auto, general, purchases, extras, income, grossSales, saleCosts, realized, net, stockCost: stockCost + emptyLots,
           stockTarget: stockTarget + emptyLots, cash, hours, closed, open, owned, ownedCost, ownedValue, ownedGain, unvalued,
           winners: closed.filter(x => x.c.profit > 0.005).length, losers: closed.filter(x => x.c.profit < -0.005).length };
}

// ───────────────────────── Navegación ─────────────────────────
let tab = 'watches';
const ui = { filter: 'activos', q: '', finTab: 'venta', finYear: null, sort: 'reciente', list: 'relojes', open: new Set(['resultados']) };
function setTab(t) {
  tab = t;
  $$('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
  render();
  window.scrollTo(0, 0);
}
function render() {
  const titles = { watches: 'Mis relojes', lots: 'Lotes', owned: 'En propiedad', finance: 'Finanzas', settings: 'Ajustes' };
  $('#title').textContent = titles[tab];
  $('#fab').hidden = !['watches', 'lots', 'owned'].includes(tab) || (tab === 'watches' && ui.list === 'tareas');
  $('#topActions').innerHTML = tab === 'watches' ? `<button data-act="calc">${ic('calc')} Calculadora</button>` : '';
  ({ watches: renderWatches, lots: renderLots, owned: renderOwned, finance: renderFinance, settings: renderSettings })[tab]();
  renderTimerBar();
}

// ───────────────────────── Catálogo ─────────────────────────
function backupBanner() {
  const last = S.settings.lastExport, dirty = S.settings.dirtySince;
  if (!S.watches.length || !dirty) return '';
  const days = last ? Math.floor((Date.now() - last) / 86400000) : null;
  if (last && days < 7) return '';
  return `<div class="banner">${ic('download')}<span>${last ? `Tu última copia es de hace ${days} días.` : 'Aún no has hecho ninguna copia de seguridad.'}</span><button data-act="export">Copiar ahora</button></div>`;
}
// Con tareas pendientes: lo que sigue en stock y lo que te quedas
const withTodo = () => S.watches.filter(w => (STATUSES[w.status]?.open || STATUSES[w.status]?.owned) && todo(w).length);
function listSeg() {
  const n = withTodo().reduce((a, w) => a + todo(w).length, 0);
  return `<div class="seg">${[['relojes', 'Relojes'], ['tareas', `Pendiente${n ? ` (${n})` : ''}`]].map(([k, l]) => `<button class="${ui.list === k ? 'on' : ''}" aria-pressed="${ui.list === k}" data-list-view="${k}">${l}</button>`).join('')}</div>`;
}
function wireSeg() { $$('[data-list-view]').forEach(b => b.onclick = () => { ui.list = b.dataset.listView; render(); }); }
function renderWatches() {
  if (ui.list === 'tareas') return renderTasks();
  const counts = {};
  S.watches.forEach(w => counts[w.status] = (counts[w.status] || 0) + 1);
  const openCount = S.watches.filter(w => STATUSES[w.status]?.open).length;
  const filters = [['activos', `En stock (${openCount})`], ['todos', `Todos (${S.watches.length})`],
    ...Object.entries(STATUSES).map(([k, v]) => [k, `${v.label} (${counts[k] || 0})`])];
  // Estos dos solo salen cuando hay alguno
  const special = { cobrar: isPending, parados: isStale };
  for (const [k, l] of [['parados', 'Parados'], ['cobrar', 'Sin cobrar']]) {
    const n = S.watches.filter(special[k]).length;
    if (n) filters.splice(1, 0, [k, `${l} (${n})`]); else if (ui.filter === k) ui.filter = 'activos';
  }
  const q = ui.q.trim().toLowerCase();
  let list = S.watches.filter(w => special[ui.filter] ? special[ui.filter](w) : ui.filter === 'todos' ? true : ui.filter === 'activos' ? STATUSES[w.status]?.open : w.status === ui.filter);
  if (q) list = list.filter(w => [w.brand, w.model, w.reference, w.serial, w.caliber, w.notes, w.purchasePlatform, w.salePlatform].join(' ').toLowerCase().includes(q));
  const sorters = {
    reciente: (a, b) => (b.purchaseDate || '').localeCompare(a.purchaseDate || '') || b.createdAt - a.createdAt,
    marca: (a, b) => watchName(a).localeCompare(watchName(b)),
    beneficio: (a, b) => calc(b).profit - calc(a).profit,
    coste: (a, b) => calc(b).total - calc(a).total,
    dias: (a, b) => (listDays(b) ?? -1) - (listDays(a) ?? -1),
  };
  list.sort(sorters[ui.sort]);
  $('#view').innerHTML = `
    ${backupBanner()}
    ${listSeg()}
    <div class="search">
      <input id="q" type="search" placeholder="Buscar marca, modelo, referencia…" value="${esc(ui.q)}">
      <select id="sort" class="chip" style="padding:8px">
        ${[['reciente', 'Recientes'], ['marca', 'Marca'], ['beneficio', 'Beneficio'], ['coste', 'Coste'], ['dias', 'Días a la venta']].map(([k, l]) => `<option value="${k}" ${ui.sort === k ? 'selected' : ''}>${l}</option>`).join('')}
      </select>
    </div>
    <div class="chips">${filters.map(([k, l]) => `<button class="chip ${ui.filter === k ? 'on' : ''}" data-filter="${k}">${l}</button>`).join('')}</div>
    ${list.length ? `<div class="grid">${list.map(cardHTML).join('')}</div>`
      : `<div class="empty"><div class="big">${ic('watch')}</div>${S.watches.length ? 'No hay relojes con este filtro.' : 'Aún no tienes relojes.<br>Pulsa <b>+</b> para añadir el primero.'}</div>`}`;
  fillPhotos($('#view'));
  wireSeg();
  const qi = $('#q');
  qi.oninput = () => { ui.q = qi.value; const pos = qi.selectionStart; renderWatches(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); };
  $('#sort').onchange = e => { ui.sort = e.target.value; renderWatches(); };
  $$('[data-filter]').forEach(b => b.onclick = () => { ui.filter = b.dataset.filter; renderWatches(); });
}
function cardHTML(w) {
  const c = calc(w);
  const invested = `Invertido ${eur(c.total)}`;
  const listed = w.status === 'a_la_venta' && num(w.listedPrice);
  let price, sub;
  if (c.closed) {
    price = `<span class="${cls(c.profit)}">${eurSigned(c.profit)}</span>`;
    sub = w.status !== 'vendido' ? STATUSES[w.status].label : isPending(w) ? `Sin cobrar ${eur(receivable(w))}` : num(w.salePrice) ? `Vendido en ${eur(num(w.salePrice))}` : 'Falta el precio de venta';
  } else if (c.owned) {
    price = `${eur(c.total)} <small>gastado</small>`;
    sub = c.value ? `Valor real ${eur(c.value)}` : 'Sin valor real';
  } else if (listed) { price = tint(listed); sub = invested; }
  else { price = `${eur(c.total)} <small>invertido</small>`; sub = w.status === 'a_la_venta' ? 'Sin precio publicado' : c.target ? `Objetivo ${eur(c.target)}` : ''; }
  const days = listDays(w), left = c.closed ? 0 : todo(w).length;
  const side = days != null ? `<span class="${isStale(w) ? 'warn' : ''}">${plural(days, 'día', 'días')}</span>`
    : left ? `<span>${plural(left, 'tarea', 'tareas')}</span>`
    : c.hours > 0.01 ? `<span>${c.hours.toFixed(1)} h</span>` : '';
  return `<div class="card" data-open="${w.id}">
    <div class="ph" ${w.photos?.length ? `data-photo="${w.coverId || w.photos[0]}"` : ''}>${ic('watch')}</div>
    <span class="badge st-${w.status}">${STATUSES[w.status]?.label || w.status}</span>
    ${c.lot ? `<span class="lotflag" title="Lote">${ic('box')}</span>` : ''}
    <div class="body">
      <div class="name">${esc(watchName(w))}</div>
      <div class="price num">${price}</div>
      <div class="meta"><span>${esc(sub)}</span>${side}</div>
    </div></div>`;
}

// ───────────────────────── Ficha del reloj ─────────────────────────
let openWatchId = null;
async function openWatch(id) {
  openWatchId = id;
  const w = S.watches.find(x => x.id === id);
  if (!w) return closeWatch();
  const c = calc(w);
  const d = $('#detail');
  d.hidden = false;
  document.body.style.overflow = 'hidden';
  const events = [];
  if (w.purchaseDate || c.buy) events.push({ date: w.purchaseDate || '', ico: 'cart', t: c.lot ? `Compra en lote «${esc(c.lot.name)}»` : 'Compra', s: [w.purchasePlatform, w.seller].filter(Boolean).map(esc).join(' · '), v: -c.buy });
  c.costs.forEach(e => events.push({ id: e.id, date: e.date || '', ico: COST_TYPES[e.type]?.ico || 'other', t: esc(e.concept || COST_TYPES[e.type]?.label || 'Gasto'), s: COST_TYPES[e.type]?.label + (e.note ? ' · ' + esc(e.note) : ''), v: -num(e.amount) }));
  c.times.forEach(e => events.push({ id: e.id, date: e.date || '', ico: 'timer', t: fmtHours(num(e.minutes) / 60) + ' de trabajo', s: esc(e.note || ''), v: null }));
  (w.history || []).forEach(h => events.push({ date: h.date, ico: 'status', t: `Estado: ${STATUSES[h.status]?.label || h.status}`, s: esc(h.note || ''), v: null }));
  if (w.status === 'vendido') events.push({ date: w.saleDate || '', ico: 'money', t: 'Venta', s: [w.salePlatform, w.buyer].filter(Boolean).map(esc).join(' · '), v: num(w.salePrice) - c.saleCosts });
  if (w.status === 'vendido' && !isPending(w) && w.paidDate) events.push({ date: w.paidDate, ico: 'wallet', t: 'Cobrado', s: '', v: null });
  if (w.status === 'devuelto' && w.refundAmount) events.push({ date: w.refundDate || '', ico: 'undo', t: 'Reembolso', s: '', v: num(w.refundAmount) });
  events.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const plan = planned(w);
  const spec = (l, v) => v ? `<div><small>${l}</small>${esc(v)}</div>` : '';
  const listed = w.status === 'a_la_venta' && num(w.listedPrice);
  const headPrice = listed
    ? `${tint(listed)} <span class="muted small" style="font-weight:400">publicado</span><div class="muted invested">Invertido ${eur(c.total)}</div>`
    : c.owned
    ? `${eur(c.total)} <span class="muted small" style="font-weight:400">gastado</span>`
    : c.closed
    ? `<span class="${cls(c.profit)}">${eurSigned(c.profit)}</span>`
    : `${eur(c.total)} <span class="muted small" style="font-weight:400">invertido</span>`;
  d.innerHTML = `
    <div class="dtop"><button data-act="close">${ic('back')} Volver</button><button data-act="edit">${ic('edit')} Editar</button></div>
    <div id="dtimer"></div>
    <div class="gallery">${w.photos?.length ? w.photos.map(p => `<img data-img="${p}" alt="">`).join('') : `<div class="noimg">${ic('watch')}<small>Sin fotos · pulsa Editar para añadir</small></div>`}</div>
    <div class="dhead">
      <span class="badge st-${w.status}">${STATUSES[w.status]?.label}</span>
      ${c.lot ? `<span class="badge">${ic('box')} ${esc(c.lot.name)}</span>` : ''}
      <div class="title">${esc(watchName(w))}${w.reference ? ` <span class="muted">· ${esc(w.reference)}</span>` : ''}</div>
      <div class="bigprice num">${headPrice}</div>
    </div>
    <div class="dbody">
      <div class="actions">
        <button data-act="cost"><span>${ic('plus')}</span>Gasto</button>
        <button data-act="timer"><span>${ic('timer')}</span>${S.timer?.watchId === w.id ? 'Parar' : 'Cronómetro'}</button>
        <button data-act="status"><span>${ic('status')}</span>Estado</button>
        <button data-act="sell"><span>${ic('money')}</span>${w.status === 'vendido' ? 'Venta' : 'Vender'}</button>
      </div>
      ${w.status === 'vendido' && !num(w.salePrice) ? `<div class="banner">${ic('warn')}<span>Falta el precio de venta, así que ahora cuenta como pérdida.</span><button data-act="sell">Ponerlo</button></div>` : ''}
      ${isPending(w) && num(w.salePrice) ? `<div class="banner">${ic('wallet')}<span>Pendiente de cobro: <b>${eur(receivable(w))}</b>. Aún no cuenta en la caja.</span><button data-act="collect">Cobrado</button></div>` : ''}
      ${c.owned && !c.value ? `<div class="banner">${ic('heart')}<span>Apunta su precio de mercado para compararlo con lo que te has gastado.</span><button data-act="price">Ponerlo</button></div>` : ''}
      <div class="panel">
        <h2>Números</h2>
        <div class="rows">
          <div class="row"><span>${c.lot ? `Compra (parte del lote de ${eur(lotCost(c.lot))})` : 'Compra' + (num(w.purchaseShipping) ? ' + envío' : '')}</span><span class="num">${tint(-c.buy)}</span></div>
          <div class="row"><span>Gastos y arreglos (${c.costs.length})</span><span class="num">${tint(-c.extra)}</span></div>
          <div class="row total"><span>${c.owned ? 'Total gastado' : 'Total invertido'}</span><span class="num">${tint(-c.total)}</span></div>
          ${w.status === 'vendido' ? `
            <div class="row"><span>Precio de venta</span><span class="num">${tint(num(w.salePrice))}</span></div>
            ${c.saleCosts ? `<div class="row"><span>Comisión y envío de la venta</span><span class="num">${tint(-c.saleCosts)}</span></div>` : ''}
            <div class="row total"><span>Beneficio</span><span class="num ${cls(c.profit)}">${eurSigned(c.profit)} · ${pct(c.roi)}</span></div>`
          : w.status === 'devuelto' ? `
            <div class="row"><span>Reembolso recibido</span><span class="num">${tint(c.income)}</span></div>
            <div class="row total"><span>Resultado</span><span class="num ${cls(c.profit)}">${eurSigned(c.profit)}</span></div>`
          : c.owned ? (c.value ? `
            <div class="row"><span>Valor real</span><span class="num">${tint(c.value)}</span></div>
            <div class="row total"><span>Diferencia</span><span class="num ${cls(c.gain)}">${eurSigned(c.gain)}</span></div>` : '')
          : w.status === 'para_piezas' ? `
            <div class="row total"><span>Pérdida (usado como donante)</span><span class="num neg">${eurSigned(c.profit)}</span></div>`
          : `
            ${listed ? `<div class="row"><span>Publicado${w.listedPlatform ? ' en ' + esc(w.listedPlatform) : ''}</span><span class="num">${tint(num(w.listedPrice))}</span></div>` : ''}
            ${c.target ? `<div class="row"><span>Precio objetivo</span><span class="num">${tint(c.target)}</span></div>
            <div class="row"><span>Beneficio si se vende al objetivo</span><span class="num ${cls(c.potential)}">${eurSigned(c.potential)}</span></div>` : ''}
            ${plan ? `<div class="row"><span>Previsto en tareas pendientes</span><span class="num">${tint(-plan)}</span></div>
            ${c.target ? `<div class="row"><span>Beneficio al objetivo contando lo previsto</span><span class="num ${cls(c.potential - plan)}">${eurSigned(c.potential - plan)}</span></div>` : ''}` : ''}`}
          <div class="row"><span>Horas de trabajo</span><span class="num">${fmtHours(c.hours)}</span></div>
          ${c.hours > 0.01 ? `<div class="row"><span>Horas valoradas a ${eur(num(S.settings.hourlyRate))}/h</span><span class="num">${eur(c.labor)}</span></div>
            ${c.closed ? `<div class="row"><span>Beneficio contando horas</span><span class="num ${cls(c.profitLabor)}">${eurSigned(c.profitLabor)}</span></div>
            <div class="row"><span>Ganado por hora</span><span class="num ${cls(c.profit)}">${eur(c.profit / c.hours)}/h</span></div>` : ''}` : ''}
          ${c.days != null ? `<div class="row"><span>Días hasta vender</span><span class="num">${c.days}</span></div>` : ''}
        </div>
      </div>
      ${w.status === 'a_la_venta' ? listingHTML(w) : ''}
      ${c.closed ? '' : tasksHTML(w)}
      ${STATUSES[w.status]?.open && w.status !== 'a_la_venta' ? `<button class="btn block" style="margin-bottom:12px" data-act="ad">${ic('megaphone')} Preparar anuncio</button>` : ''}
      ${c.owned ? marketHTML(w) : ''}
      <div class="panel">
        <h2>Ficha</h2>
        <div class="specs">
          ${spec('Marca', w.brand)}${spec('Modelo', w.model)}${spec('Referencia', w.reference)}${spec('Nº de serie', w.serial)}
          ${spec('Año', w.year)}${spec('Calibre', w.caliber)}${spec('Movimiento', w.movement)}${spec('Estado físico', w.condition)}
          ${spec('Diámetro', w.size)}${spec('Material', w.material)}
          <div><small>Caja / papeles</small>${w.box ? 'Con caja' : 'Sin caja'} · ${w.papers ? 'con papeles' : 'sin papeles'}</div>
          ${spec('Comprado en', w.purchasePlatform)}${spec('Fecha de compra', fmtDate(w.purchaseDate))}
          ${spec('Vendedor', w.seller)}${w.status === 'vendido' ? spec('Vendido en', w.salePlatform) + spec('Fecha de venta', fmtDate(w.saleDate)) + spec('Comprador', w.buyer) : ''}${c.owned ? spec('Me lo quedo desde', fmtDate(closeDate(w))) : ''}
        </div>
        ${w.notes ? `<h3>Notas</h3><div style="white-space:pre-wrap">${esc(w.notes)}</div>` : ''}
      </div>
      <div class="panel">
        <h2>Historial</h2>
        <div class="timeline">${events.length ? events.map(e => `
          <div class="ev"><div class="ico">${ic(e.ico)}</div>
            <div class="grow"><div>${e.t}</div><div class="small muted">${fmtDate(e.date)}${e.s ? ' · ' + e.s : ''}</div></div>
            ${e.v != null ? `<div class="num ${cls(e.v)}">${eurSigned(e.v)}</div>` : ''}
            ${e.id ? `<button class="del" data-edit-entry="${e.id}" aria-label="Editar">${ic('edit')}</button>` : ''}
          </div>`).join('') : '<div class="muted">Sin movimientos todavía.</div>'}
        </div>
      </div>
      <button class="btn danger block" data-act="delete">Borrar este reloj</button>
    </div>`;
  for (const img of $$('[data-img]', d)) { const u = await getPhotoURL(img.dataset.img); if (u) img.src = u; }
  renderTimerBar();
  drawPrices($('#priceChart', d), w);
  d.onclick = async e => {
    const b = e.target.closest('[data-act],[data-edit-entry],[data-task]');
    if (!b) return;
    if (b.dataset.task) return toggleTask(w, b.dataset.task);
    if (b.dataset.editEntry) {
      const entry = S.entries.find(x => x.id === b.dataset.editEntry);
      return entry.kind === 'time' ? timeForm(w, entry) : costForm(w, entry);
    }
    const act = b.dataset.act;
    if (act === 'close') closeWatch();
    if (act === 'edit') watchForm(w);
    if (act === 'cost') costForm(w);
    if (act === 'timer') timerSheet(w);
    if (act === 'status') statusForm(w);
    if (act === 'sell') sellForm(w);
    if (act === 'price') priceForm(w, (w.prices || []).find(p => p.id === b.dataset.price));
    if (act === 'collect') collectForm(w);
    if (act === 'listing') listingForm(w);
    if (act === 'ad') adForm(w);
    if (act === 'task') taskForm(w, (w.tasks || []).find(t => t.id === b.dataset.id));
    if (act === 'fixed') statusForm(w, 'arreglado');
    if (act === 'c24part') {
      const off = w.c24Off || [], k = b.dataset.part, top = d.scrollTop;
      w.c24Off = off.includes(k) ? off.filter(x => x !== k) : [...off, k];
      await saveWatch(w); await openWatch(w.id); d.scrollTop = top;
    }
    if (act === 'delete') {
      if (!confirm(`¿Borrar «${watchName(w)}» con todo su historial y fotos? No se puede deshacer.`)) return;
      for (const e of S.entries.filter(x => x.watchId === w.id)) await remove('entries', e.id);
      for (const p of w.photos || []) await dbDel('photos', p);
      if (S.timer?.watchId === w.id) { S.timer = null; await saveTimer(); }
      await remove('watches', w.id);
      closeWatch(); toast('Reloj borrado');
    }
  };
}
function closeWatch() {
  openWatchId = null;
  $('#detail').hidden = true;
  document.body.style.overflow = '';
  render();
}
function refresh() { openWatchId ? openWatch(openWatchId) : render(); }

// ───────────────────────── Cobros pendientes ─────────────────────────
function collectForm(w) {
  const due = receivable(w);
  sheet(`
    <h2>Cobrado · ${esc(watchName(w))}</h2>
    <form class="form">
      ${money('got', 'Dinero que te ha llegado (€)', due)}
      ${input('date', 'Fecha', today(), `type="date" max="${today()}" required`)}
      <div class="hint">Si te ha llegado menos, la diferencia se apunta como comisión de la plataforma.</div>
      <div class="full">${buttons('Cobrado')}</div>
    </form>`,
    async d => {
      const got = num(d.got), price = num(w.salePrice);
      if (!(got > 0)) { toast('Pon lo que te ha llegado'); return false; }
      if (got > price + 0.005) { toast('Es más que el precio de venta. Corrige antes la venta.'); return false; }
      if (Math.abs(got - due) > 0.005) w.saleCommission = Math.round((price - got) * 100) / 100;
      w.salePending = false; w.paidDate = d.date;
      await saveWatch(w); toast('Cobro apuntado'); refresh();
    });
}

// ───────────────────────── A la venta: días y precios ─────────────────────────
function listingHTML(w) {
  const days = listDays(w), log = listingPrices(w), lim = staleLimit(w), left = todo(w).length;
  return `<div class="panel" id="listing">
    <h2>A la venta</h2>
    ${days != null ? `<div class="mkt num ${isStale(w) ? 'warn' : ''}">${plural(days, 'día', 'días')}</div>
      <div class="small muted">Publicado el ${fmtDate(w.listedDate)}${w.listedPlatform ? ' en ' + esc(w.listedPlatform) : ''}${lim ? ` · aviso a los ${lim} días` : ''}</div>` : '<div class="small muted">Falta la fecha en que lo publicaste.</div>'}
    ${isStale(w) ? `<p class="small" style="margin:8px 0 0">Lleva más de lo que esperabas. Puedes bajar el precio o renovar el anuncio${left ? `, y aún tiene ${plural(left, 'tarea pendiente', 'tareas pendientes')}` : ''}.</p>` : ''}
    ${log.length > 1 ? `<p class="small" style="margin:8px 0 0">Precios: ${log.map(x => `<span class="num">${eur(x.price)}</span> <span class="muted">(${fmtDate(x.date)})</span>`).join(' → ')}</p>` : ''}
    <div class="btnrow" style="margin-top:12px">
      <button class="btn" data-act="listing">Cambiar precio o plazo</button>
      <button class="btn" data-act="ad">${ic('megaphone')} Anuncio</button>
    </div></div>`;
}
function listingForm(w) {
  const c = calc(w), own = String(w.staleDays ?? '').trim();
  sheet(`
    <h2>Precio y plazo · ${esc(watchName(w))}</h2>
    <form class="form">
      ${money('listedPrice', 'Precio publicado (€)', w.listedPrice)}
      ${platformSel('listedPlatform', 'Plataforma', w.listedPlatform)}
      ${input('listedDate', 'Publicado desde', w.listedDate || today(), `type="date" max="${today()}" required`)}
      ${input('staleDays', 'Avisar a los (días)', own, `inputmode="numeric" placeholder="${num(S.settings.staleDays) || 'Sin aviso'}"`)}
      <div class="hint">Si dejas el aviso vacío, vale el de Ajustes. Con 0, este reloj no avisa.</div>
      <div class="full" id="listInfo" aria-live="polite"></div>
      <div class="full">${buttons()}</div>
    </form>`,
    async d => {
      if (!num(d.listedPrice)) { toast('Pon el precio publicado'); return false; }
      const days = d.staleDays.trim() === '' ? '' : Math.max(0, Math.round(num(d.staleDays)));
      // Al corregir la fecha, los precios apuntados antes de ella se quedan fuera de esta publicación
      const same = num(d.listedPrice) === num(w.listedPrice), log = listingPrices(w);
      Object.assign(w, d, { staleDays: days });
      if (same && log.length === 1) { w.listLog = (w.listLog || []).filter(x => x !== log[0]); logListing(w, d.listedDate); }
      await saveWatch(w); toast('Guardado'); refresh();
    },
    panel => {
      const f = $('form', panel);
      const show = () => {
        const v = num(f.listedPrice.value), p = v - c.total;
        $('#listInfo', panel).innerHTML = v ? `<div class="small">Si lo vendes a ese precio: <b class="${cls(p)}">${eurSigned(p)}</b>. Por debajo de ${eur(c.total)} pierdes dinero. No incluye comisión ni envío.</div>` : '';
      };
      f.addEventListener('input', show); show();
    });
}

// ───────────────────────── Tareas ─────────────────────────
// Van dentro del reloj (w.tasks). part: hay que comprar una pieza; bought: ya la tienes; entryId: gasto apuntado
const needsPart = t => t.part && !t.bought && !t.done;
function taskRow(t) {
  const info = [needsPart(t) ? 'Falta comprar la pieza' : t.part && !t.done ? 'Pieza comprada' : '', num(t.cost) && !taskPaid(t) && !t.done ? `previsto ${eur(num(t.cost))}` : ''].filter(Boolean).join(' · ');
  return `<div class="task ${t.done ? 'done' : ''}">
    <button class="tick" data-task="${t.id}" aria-label="${t.done ? 'Volver a dejar pendiente' : 'Marcar como hecha'}: ${esc(t.text)}">${ic(t.done ? 'check' : 'square')}</button>
    <button class="what" data-act="task" data-id="${t.id}">${esc(t.text)}${info ? `<div class="small muted">${info}</div>` : ''}</button></div>`;
}
function tasksHTML(w) {
  const all = w.tasks || [], left = todo(w), done = all.filter(t => t.done);
  return `<div class="panel" id="tasks">
    <h2>Tareas${left.length ? ` (${left.length})` : ''}</h2>
    ${left.map(taskRow).join('') || `<div class="small muted">${all.length ? 'No queda nada pendiente.' : 'Apunta lo que le falta: cambiar el cristal, limpiar, regular…'}</div>`}
    ${all.length && !left.length && ['comprado', 'en_reparacion'].includes(w.status) ? '<button class="btn primary block" style="margin-top:10px" data-act="fixed">Pasarlo a «Arreglado»</button>' : ''}
    ${done.length ? `<details class="tbl"><summary>Hechas (${done.length})</summary>${done.map(taskRow).join('')}</details>` : ''}
    <button class="btn block" style="margin-top:10px" data-act="task">${ic('plus')} Añadir tarea</button>
  </div>`;
}
// Guarda y repinta sin perder el sitio por donde ibas
async function saveTasks(w) {
  await saveWatch(w);
  const d = $('#detail'), top = d.scrollTop;
  if (openWatchId) { await openWatch(openWatchId); d.scrollTop = top; } else render();
}
// Si la tarea cuesta dinero y no está apuntado, ofrece el gasto ya relleno. Cancelar no apunta nada
function offerCost(w, t) {
  if (taskPaid(t) || !(t.part || num(t.cost))) return;
  costForm(w, null, { concept: t.text, amount: num(t.cost) || '' }, async e => { t.entryId = e.id; await saveWatch(w); });
}
async function toggleTask(w, id) {
  const t = (w.tasks || []).find(x => x.id === id);
  if (!t) return;
  t.done = !t.done; t.doneDate = t.done ? today() : null;
  if (t.done && t.part) t.bought = true;
  await saveTasks(w);
  if (t.done) offerCost(w, t);
}
function taskForm(w, task) {
  const t = task ? { ...task } : { id: uid(), done: false };
  sheet(`
    <h2>${task ? 'Editar tarea' : 'Nueva tarea'} · ${esc(watchName(w))}</h2>
    <form class="form">
      ${input('text', 'Qué hay que hacer', t.text, 'placeholder="Cambiar el cristal, limpiar, regular…" required', true)}
      ${money('cost', 'Coste previsto (€, opcional)', t.cost, true)}
      <label class="check full"><input type="checkbox" name="part" ${t.part ? 'checked' : ''}> Hay que comprar una pieza</label>
      ${task ? `<label class="check full"><input type="checkbox" name="bought" ${t.bought ? 'checked' : ''}> Ya tengo la pieza</label>` : ''}
      <div class="hint">El coste previsto no entra en las cuentas. Al terminar la tarea te propongo apuntarlo como gasto.</div>
      <div class="full">${buttons(task ? 'Guardar' : 'Añadir')}</div>
      ${task ? delBtn : ''}
    </form>`,
    async d => {
      if (!d.text.trim()) { toast('Escribe qué hay que hacer'); return false; }
      Object.assign(t, { text: d.text.trim(), cost: num(d.cost) || '', part: d.part, bought: d.part && !!d.bought });
      w.tasks = task ? w.tasks.map(x => x.id === t.id ? t : x) : [...(w.tasks || []), t];
      await saveTasks(w);
    },
    (panel, close) => {
      const f = $('form', panel);
      if (f.bought) { const ui = () => { f.bought.closest('label').hidden = !f.part.checked; }; f.part.addEventListener('change', ui); ui(); }
      const b = $('[data-del]', panel);
      if (b) b.onclick = async () => { if (confirm('¿Borrar esta tarea? El gasto que hayas apuntado se queda.')) { w.tasks = w.tasks.filter(x => x.id !== t.id); close(); await saveTasks(w); } };
    });
}
// Lo pendiente de todos los relojes: primero lo que hay que comprar, luego el trabajo
function renderTasks() {
  const ws = withTodo().sort((a, b) => (b.status === 'en_reparacion') - (a.status === 'en_reparacion') || watchName(a).localeCompare(watchName(b)));
  const parts = ws.flatMap(w => todo(w).filter(needsPart).map(t => ({ w, t })));
  const cost = parts.reduce((a, x) => a + (taskPaid(x.t) ? 0 : num(x.t.cost)), 0);
  $('#view').innerHTML = `${backupBanner()}${listSeg()}
    ${parts.length ? `<div class="panel"><h2>Piezas por comprar (${parts.length})${cost ? ` · unos ${eur(cost)}` : ''}</h2>${parts.map(({ w, t }) => `<div class="task">
      <button class="tick" data-buy="${t.id}" data-w="${w.id}" aria-label="Ya la he comprado: ${esc(t.text)}">${ic('square')}</button>
      <button class="what" data-open="${w.id}">${esc(t.text)}<div class="small muted">${esc(watchName(w))}${num(t.cost) ? ` · previsto ${eur(num(t.cost))}` : ''}</div></button></div>`).join('')}</div>` : ''}
    ${ws.map(w => `<div class="panel" data-w="${w.id}">
      <div class="item" data-open="${w.id}" style="cursor:pointer;display:flex;align-items:center;gap:10px"><div class="thumb" ${w.photos?.length ? `data-photo="${w.coverId || w.photos[0]}"` : ''}>${ic('watch')}</div>
        <div><b>${esc(watchName(w))}</b><div><span class="badge st-${w.status}">${STATUSES[w.status].label}</span></div></div></div>
      ${todo(w).map(taskRow).join('')}</div>`).join('')
      || `<div class="empty"><div class="big">${ic('check')}</div>No tienes nada pendiente.<br>Añade tareas desde la ficha de cada reloj.</div>`}`;
  fillPhotos($('#view')); wireSeg();
  const find = el => S.watches.find(w => w.id === el.closest('[data-w]').dataset.w);
  $$('#view [data-task]').forEach(b => b.onclick = () => toggleTask(find(b), b.dataset.task));
  $$('#view [data-act=task]').forEach(b => b.onclick = () => { const w = find(b); taskForm(w, w.tasks.find(t => t.id === b.dataset.id)); });
  $$('#view [data-buy]').forEach(b => b.onclick = async () => {
    const w = find(b), t = w.tasks.find(x => x.id === b.dataset.buy);
    t.bought = true;
    await saveTasks(w); offerCost(w, t);
  });
}

// ───────────────────────── Calculadora de compra ─────────────────────────
function calcForm() {
  sheet(`
    <h2>¿Cuánto puedo pagar?</h2>
    <form class="form" autocomplete="off">
      ${money('sale', 'Lo venderé por (€)', '')}
      ${money('gain', 'Quiero ganar (€)', '')}
      ${money('fees', 'Comisión y envíos (€)', '')}
      ${money('repairs', 'Arreglos (€)', '')}
      <div class="full result" id="calcOut" aria-live="polite"></div>
      ${money('ask', 'Piden por él (€, opcional)', '', true)}
      <div class="full small" id="calcAsk" aria-live="polite"></div>
      <div class="full"><div class="btnrow"><button type="button" class="btn" data-close>Cerrar</button><button class="btn primary">Lo he comprado</button></div></div>
    </form>`,
    async d => {
      const v = calcValues(d);
      if (!v.sale) { toast('Pon por cuánto crees que lo venderás'); return false; }
      const w = { id: uid(), createdAt: Date.now(), status: 'comprado', purchaseDate: today(), photos: [], history: [], targetPrice: v.sale,
        purchasePrice: v.ask || '', tasks: v.repairs ? [{ id: uid(), text: 'Arreglos previstos', cost: v.repairs, done: false }] : [] };
      setTimeout(() => watchForm(null, { isNew: true, w, photos: [], cover: null, newIds: [] }), 50);
    },
    panel => {
      const f = $('form', panel);
      const show = () => {
        const v = calcValues(Object.fromEntries(new FormData(f)));
        $('#calcOut', panel).innerHTML = !v.sale ? '<span class="muted">Pon por cuánto crees que lo venderás.</span>'
          : v.max > 0 ? `Paga como mucho<b class="num">${eur(v.max)}</b>` : '<b class="neg" style="font-size:18px">No compensa con estos números</b>';
        const p = v.sale - v.fees - v.repairs - v.ask;
        $('#calcAsk', panel).innerHTML = v.sale && v.ask ? `Pagando ${eur(v.ask)}, el beneficio sería <b class="${cls(p)}">${eurSigned(p)}</b>${v.ask > v.max + 0.005 ? `. Son ${eur(v.ask - Math.max(0, v.max))} más de tu máximo.` : '. Entra en tu máximo.'}` : '';
      };
      f.addEventListener('input', show); show();
    });
}
function calcValues(d) {
  const v = Object.fromEntries(['sale', 'gain', 'fees', 'repairs', 'ask'].map(k => [k, num(d[k])]));
  return { ...v, max: v.sale - v.gain - v.fees - v.repairs };
}

// ───────────────────────── Texto del anuncio ─────────────────────────
// Solo usa datos de la ficha que se pueden enseñar: nunca lo pagado, el número de serie, el vendedor ni las notas
function adWorks(w) {
  const seen = new Set(), out = [];
  const add = (text, on) => { const k = text.trim().toLowerCase(); if (k && !seen.has(k)) { seen.add(k); out.push({ text: text.trim(), on }); } };
  S.entries.filter(e => e.watchId === w.id && e.kind === 'cost' && !['envio', 'comision', 'otro'].includes(e.type)).forEach(e => add(e.concept || COST_TYPES[e.type]?.label || '', true));
  // Una tarea puede ser «hacer fotos»: se ofrece, pero no se incluye sola
  (w.tasks || []).filter(t => t.done && !taskPaid(t)).forEach(t => add(t.text, false));
  return out;
}
function adTitle(w) {
  const mv = ['Automático', 'Manual', 'Cuarzo'].includes(w.movement) ? w.movement.toLowerCase() : '';
  return [[w.brand, w.model, mv].filter(Boolean).join(' ') || 'Reloj', w.year, w.size].filter(Boolean).join(', ');
}
function adBody(w, works) {
  const line = (l, v) => v ? `- ${l}: ${v}` : '';
  const mv = [w.movement === 'Otro' ? '' : w.movement, w.caliber && `calibre ${w.caliber}`].filter(Boolean).join(', ');
  const specs = [line('Referencia', w.reference), line('Año', w.year), line('Movimiento', mv), line('Diámetro', w.size), line('Material', w.material), line('Estado', w.condition),
    `- ${w.box && w.papers ? 'Con caja y papeles' : w.box ? 'Con caja, sin papeles' : w.papers ? 'Con papeles, sin caja' : 'Sin caja ni papeles'}`].filter(Boolean);
  const done = works.filter(x => x.on);
  return [`Vendo ${[w.brand, w.model].filter(Boolean).join(' ') || 'reloj'}.`, specs.join('\n'), done.length ? 'Trabajo hecho:\n' + done.map(x => '- ' + x.text).join('\n') : ''].filter(Boolean).join('\n\n');
}
async function copyText(text, field) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* sin permiso: se intenta a la antigua */ }
  field.focus(); field.select();
  return document.execCommand('copy');
}
async function adPhotos(w) {
  const name = (watchName(w).normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/\s+/g, '-') || 'reloj').toLowerCase();
  const ids = [w.coverId, ...(w.photos || []).filter(p => p !== w.coverId)].filter(Boolean);
  const files = [];
  for (const [i, id] of ids.entries()) { const p = await dbGet('photos', id); if (p) files.push(new File([p.blob], `${name}-${i + 1}.jpg`, { type: p.blob.type || 'image/jpeg' })); }
  return files;
}
async function adForm(w) {
  const works = adWorks(w), files = await adPhotos(w);
  const canShare = files.length && navigator.canShare?.({ files });
  sheet(`
    <h2>Anuncio · ${esc(watchName(w))}</h2>
    <form class="form" autocomplete="off">
      ${input('title', 'Título', w.ad?.title ?? adTitle(w), 'id="adTitle"', true)}
      ${works.length ? `<div class="full"><div class="small muted" style="margin-bottom:6px">Trabajos que se mencionan (toca para poner o quitar)</div>
        <div class="chips wrap">${works.map((x, i) => `<button type="button" class="chip ${x.on ? 'on' : ''}" aria-pressed="${x.on}" data-work="${i}">${esc(x.text)}</button>`).join('')}</div></div>` : ''}
      <label class="full">Texto<textarea name="text" id="adText">${esc(w.ad?.text ?? adBody(w, works))}</textarea></label>
      <div class="hint">Sale de los datos de la ficha. No incluye lo que pagaste, el número de serie, el vendedor ni tus notas.</div>
      <div class="full btnrow" style="margin-top:0">
        <button type="button" class="btn" data-copy="adTitle">Copiar título</button>
        <button type="button" class="btn primary" data-copy="adText">Copiar texto</button></div>
      ${files.length ? `<div class="full btnrow" style="margin-top:0">
        <button type="button" class="btn" data-dl>${ic('download')} Guardar fotos (${files.length})</button>
        ${canShare ? `<button type="button" class="btn" data-sharepics>${ic('share')} Compartir fotos</button>` : ''}</div>` : ''}
      ${w.ad ? '<button type="button" class="btn full" data-redo>Volver a escribirlo con los datos de la ficha</button>' : ''}
      <div class="full"><div class="btnrow"><button type="button" class="btn" data-close>Cancelar</button><button class="btn ${w.status === 'a_la_venta' ? 'dark' : ''}">Guardar</button></div></div>
      ${w.status === 'a_la_venta' ? '' : '<button type="button" class="btn dark full" data-publish>Ya está publicado: pasarlo a «A la venta»</button>'}
    </form>`,
    async d => { w.ad = { title: d.title, text: d.text }; await saveWatch(w); toast('Anuncio guardado'); refresh(); },
    (panel, close) => {
      const f = $('form', panel), text = $('#adText', panel);
      let written = adBody(w, works);   // lo escrito por la app: si el texto es otro, lo has cambiado tú
      const keep = async () => { w.ad = { title: f.title.value, text: f.text.value }; await saveWatch(w); };
      const rewrite = () => {
        const next = adBody(w, works);
        if (text.value !== written && !confirm('Has cambiado el texto a mano. ¿Escribirlo de nuevo?')) return false;
        text.value = written = next; f.dispatchEvent(new Event('input')); return true;
      };
      $$('[data-work]', panel).forEach(b => b.onclick = () => {
        const x = works[+b.dataset.work];
        x.on = !x.on;
        if (!rewrite()) { x.on = !x.on; return; }
        b.classList.toggle('on', x.on); b.setAttribute('aria-pressed', x.on);
      });
      const redo = $('[data-redo]', panel);
      if (redo) redo.onclick = () => { if (rewrite()) $('#adTitle', panel).value = adTitle(w); };
      $$('[data-copy]', panel).forEach(b => b.onclick = async () => {
        const el = $('#' + b.dataset.copy, panel), ok = await copyText(el.value, el);
        await keep(); toast(ok ? 'Copiado' : 'No se ha podido copiar. Mantén pulsado el texto para copiarlo.');
      });
      const dl = $('[data-dl]', panel), sh = $('[data-sharepics]', panel);
      if (dl) dl.onclick = () => {
        files.forEach((file, i) => setTimeout(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }, i * 400));
        toast('Fotos guardadas en Descargas');
      };
      if (sh) sh.onclick = async () => { try { await navigator.share({ files }); } catch (e) { if (e.name !== 'AbortError') toast('No se han podido compartir. Prueba a guardarlas.'); } };
      const pub = $('[data-publish]', panel);
      if (pub) pub.onclick = async () => { await keep(); close(); statusForm(w, 'a_la_venta'); };
    });
}


// ───────────────────────── Precio de mercado (Chrono24) ─────────────────────────
// Chrono24 no tiene API de consulta: la app solo abre su buscador con los datos del reloj,
// y tú apuntas lo que ves o compartes el anuncio con FeWatches. Los precios van dentro del propio reloj (w.prices), así que entran en la copia.
const C24_URL = 'https://www.chrono24.es/search/index.htm';
const C24_CONDITION = { 'Nuevo': 101, 'Como nuevo': 1301, 'Muy bueno': 1302, 'Bueno': 1306, 'Aceptable': 1303, 'No funciona': 1305 };
const C24_MOVEMENT = { 'Automático': 1, 'Manual': 2, 'Cuarzo': 3 };
// Partes de la búsqueda que salen de la ficha. Cada una se puede quitar (w.c24Off) si salen pocos anuncios.
function c24Parts(w) {
  const parts = [];
  const add = (key, label, params) => parts.push({ key, label, params, on: !(w.c24Off || []).includes(key) });
  const ref = String(w.reference || '').trim();
  if (ref) add('ref', 'Ref. ' + ref, []);
  if (w.box || w.papers) add('extras', w.box && w.papers ? 'Con caja y papeles' : w.box ? 'Con caja' : 'Con papeles', [['specials', w.box && w.papers ? 102 : w.box ? 103 : 104]]);
  if (C24_CONDITION[w.condition]) add('condition', w.condition === 'No funciona' ? 'Incompleto o no funciona' : w.condition, [['condition', C24_CONDITION[w.condition]]]);
  const year = +(String(w.year || '').match(/\b(?:18|19|20)\d\d\b/) || [])[0];
  if (year) {
    // El año suele ser aproximado: se buscan también los dos de antes y los dos de después
    const from = year - 2, to = Math.max(year, Math.min(year + 2, new Date().getFullYear()));
    add('year', `Año ${from}–${to}`, Array.from({ length: to - from + 1 }, (_, i) => ['year', from + i]));
  }
  if (C24_MOVEMENT[w.movement]) add('movement', w.movement, [['movementTypes', C24_MOVEMENT[w.movement]]]);
  return parts;
}
// Con referencia se busca marca + referencia, que es lo más exacto; sin ella, marca + modelo
function c24Url(w) {
  const parts = c24Parts(w).filter(p => p.on);
  const query = [w.brand, parts.some(p => p.key === 'ref') ? w.reference : w.model].map(s => String(s || '').trim()).filter(Boolean).join(' ');
  if (!query) return null;
  return C24_URL + '?' + new URLSearchParams([['dosearch', 'true'], ['query', query], ...parts.flatMap(p => p.params)]);
}
const c24Link = (w, url, cl = '') => `<a class="btn ${cl}" href="${esc(url)}" data-c24="${w.id}" target="_blank" rel="noopener noreferrer">Buscar en Chrono24</a>`;
const adsMean = ads => ads.length ? Math.round(ads.reduce((a, x) => a + x, 0) / ads.length * 100) / 100 : 0;
const pricesOf = w => (w.prices || []).slice().sort((a, b) => a.date.localeCompare(b.date));
// Apunta un precio; si ya había uno de ese día, lo sustituye
function putPrice(w, date, v, ads) {
  w.prices = (w.prices || []).filter(p => p.date !== date);
  w.prices.push({ id: uid(), date, v, ...(ads ? { ads } : {}) });
}
// El valor real es siempre el último precio apuntado
function syncValue(w) { w.realValue = pricesOf(w).pop()?.v ?? ''; }
// Si cambias el valor real desde la ficha o el estado, también queda en la evolución
function logValue(w) {
  if (!STATUSES[w.status]?.owned || !num(w.realValue)) return;
  if (pricesOf(w).pop()?.v !== num(w.realValue)) putPrice(w, today(), num(w.realValue));
}

function marketHTML(w) {
  const ps = pricesOf(w), last = ps[ps.length - 1], first = ps[0], url = c24Url(w), parts = c24Parts(w);
  const diff = last ? last.v - first.v : 0;
  return `<div class="panel" id="market">
    <h2>Precio de mercado</h2>
    ${last ? `<div class="mkt num">${eur(last.v)}</div>
      <div class="small muted">Apuntado el ${fmtDate(last.date)}${ps.length > 1 ? ` · <b class="${cls(diff)}">${eurSigned(diff)}${first.v ? ` (${pct(diff / first.v).replace('-', '−')})` : ''}</b> desde el ${fmtDate(first.date)}` : ''}</div>`
      : '<div class="small muted">Todavía no has apuntado ningún precio.</div>'}
    <div id="priceChart"></div>
    ${parts.length && url ? `<div class="small muted" style="margin:12px 0 6px">Se busca con estos datos de la ficha. Si salen pocos anuncios, toca alguno para quitarlo.</div>
      <div class="chips wrap">${parts.map(p => `<button class="chip ${p.on ? 'on' : ''}" aria-pressed="${p.on}" data-act="c24part" data-part="${p.key}">${esc(p.label)}</button>`).join('')}</div>` : ''}
    <div class="btnrow" style="margin-top:12px">
      ${url ? c24Link(w, url) : ''}
      <button class="btn primary" data-act="price">Apuntar precio</button>
    </div>
    ${url ? '<div class="small muted" style="margin-top:8px">Cuando veas un anuncio parecido, dale a Compartir y elige FeWatches: el precio llega solo a este reloj.</div>' : ''}
    ${url ? '' : '<div class="small muted" style="margin-top:8px">Pon la marca y el modelo en la ficha para poder buscarlo en Chrono24.</div>'}
    ${ps.length ? `<details class="tbl"><summary>Ver precios apuntados (${ps.length})</summary><table><tr><th>Fecha</th><th class="r">Precio</th><th class="r">Cambio</th><th></th></tr>
      ${ps.map((p, i) => { const ch = i ? p.v - ps[i - 1].v : null; return `<tr><td>${fmtDate(p.date)}</td><td class="r">${eur(p.v)}</td><td class="r ${cls(ch ?? 0)}">${ch == null ? '—' : eurSigned(ch)}</td><td class="r"><button class="del" data-act="price" data-price="${esc(p.id)}" aria-label="Editar el precio del ${fmtDate(p.date)}">${ic('edit')}</button></td></tr>`; }).reverse().join('')}</table></details>` : ''}
  </div>`;
}
function drawPrices(el, w) {
  const pts = pricesOf(w).map(p => ({ ...p, t: new Date(p.date + 'T12:00:00').getTime() }));
  if (!el || pts.length < 2) return;
  const W = 360, H = 170, P = { l: 58, r: 14, t: 12, b: 26 };
  const vs = pts.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs);
  const step = niceStep((hi - lo || hi * 0.1 || 1) / 3);
  const ymin = Math.max(0, Math.floor(lo / step - 0.25) * step), ymax = Math.ceil(hi / step + 0.25) * step;
  const t0 = pts[0].t, t1 = pts[pts.length - 1].t;
  const X = t => P.l + (t - t0) / (t1 - t0) * (W - P.l - P.r);
  const Y = v => P.t + (ymax - v) / (ymax - ymin) * (H - P.t - P.b);
  const ticks = []; for (let v = ymin; v <= ymax + step / 1e6; v += step) ticks.push(v);
  // La zona táctil de cada punto llega hasta la mitad del hueco con los vecinos
  const edge = i => i <= 0 ? P.l - 8 : i >= pts.length ? W : (X(pts[i - 1].t) + X(pts[i].t)) / 2;
  el.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución del precio de mercado">
    ${ticks.map(v => `<line class="grid-line" x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${P.l - 8}" y="${Y(v) + 4}" text-anchor="end">${eur(v)}</text>`).join('')}
    <text x="${P.l}" y="${H - 6}">${fmtDate(pts[0].date)}</text><text x="${W - P.r}" y="${H - 6}" text-anchor="end">${fmtDate(pts[pts.length - 1].date)}</text>
    <path class="line" d="M${pts.map(p => `${X(p.t)},${Y(p.v)}`).join(' L')}"/>
    ${pts.map((p, i) => `<circle class="dot" cx="${X(p.t)}" cy="${Y(p.v)}" r="4"/><rect class="hit" data-i="${i}" x="${edge(i)}" y="0" width="${edge(i + 1) - edge(i)}" height="${H - P.b}"/>`).join('')}
  </svg>`;
  attachTips(el, $$('.hit', el), i => `${fmtDate(pts[i].date)}: ${eur(pts[i].v)}`);
}
// Lo que estás apuntando se guarda aparte, porque al ir a Chrono24 Android puede cerrar la app
const PRICE_DRAFT_KEY = 'fewatches-price-draft';
const getPriceDraft = () => { try { return JSON.parse(localStorage.getItem(PRICE_DRAFT_KEY)); } catch { return null; } };
const clearPriceDraft = () => localStorage.removeItem(PRICE_DRAFT_KEY);
function priceForm(w, entry) {
  const draft = entry ? null : getPriceDraft();
  const d0 = draft?.watchId === w.id ? draft : null;
  const ads = d0?.ads || entry?.ads || (entry ? [entry.v] : []);
  const url = c24Url(w);
  // Tres huecos, o uno más de los que ya haya si has compartido más anuncios ese día
  const slots = Array.from({ length: Math.max(3, ads.length + 1) }, (_, i) => i + 1);
  const mean = form => {
    const v = slots.map(i => num(form['p' + i].value)).filter(x => x > 0);
    return { ads: v, v: adsMean(v) };
  };
  sheet(`
    <h2>${entry ? 'Editar precio' : 'Apuntar precio'} · ${esc(watchName(w))}</h2>
    <form class="form" autocomplete="off">
      <div class="hint">Pon el precio de uno o varios anuncios parecidos al tuyo. Se guarda la media.</div>
      ${slots.map(i => money('p' + i, `Anuncio ${i} (€)`, ads[i - 1])).join('')}
      ${input('date', 'Fecha', d0?.date || entry?.date || today(), `type="date" required max="${today()}"`)}
      <div class="full" aria-live="polite">Precio medio: <b class="num" id="meanOut"></b></div>
      ${url ? c24Link(w, url, 'full') : ''}
      <div class="full">${buttons()}</div>
      ${entry ? delBtn : ''}
    </form>`,
    async (d, form) => {
      const m = mean(form);
      if (!m.v) { toast('Pon al menos un precio'); return false; }
      if ((w.prices || []).some(p => p.date === d.date && p.id !== entry?.id)
        && !confirm(`Ya hay un precio del ${fmtDate(d.date)}. ¿Lo sustituyo?`)) return false;
      if (entry) w.prices = w.prices.filter(p => p.id !== entry.id);
      putPrice(w, d.date, m.v, m.ads);
      syncValue(w);
      await saveWatch(w);
      if (!entry) clearPriceDraft();
      toast('Precio guardado'); refresh();
    },
    (panel, close) => {
      const form = $('form', panel);
      const show = () => { const m = mean(form); $('#meanOut', panel).textContent = m.v ? eur(m.v) : '—'; };
      form.addEventListener('input', () => {
        show();
        if (!entry) localStorage.setItem(PRICE_DRAFT_KEY, JSON.stringify({ watchId: w.id, ads: slots.map(i => form['p' + i].value), date: form.date.value, at: Date.now() }));
      });
      show();
      const b = $('[data-del]', panel);
      if (b) b.onclick = async () => {
        if (!confirm('¿Borrar este precio?')) return;
        w.prices = w.prices.filter(p => p.id !== entry.id);
        syncValue(w);
        await saveWatch(w); close(); toast('Precio borrado'); refresh();
      };
    }, { onCancel: () => { if (!entry) clearPriceDraft(); } });
}

// ───────────────────────── Anuncios compartidos con la app ─────────────────────────
// Android abre la app con ?share_text=… (share_target del manifest). Chrono24 comparte tres líneas: nombre, precio y enlace.
const SHARE_KEY = 'fewatches-share', C24_FROM_KEY = 'fewatches-c24-from';
const readLocal = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
function parseAd(text) {
  const clean = String(text || '').replace(/https?:\/\/\S+/g, '').trim();
  const n = '\\d+(?:[.,\\u00a0\\u202f]\\d+)*', gap = '[^\\S\\n]*';
  const found = [...clean.matchAll(new RegExp(`(?:€|EUR)${gap}(${n})|(${n})${gap}(?:€|EUR)`, 'gi'))];
  const hit = found[found.length - 1];   // el nombre va delante y también puede llevar números
  let raw = hit ? hit[1] || hit[2] : '';
  if (/^\d{1,3}(,\d{3})+$/.test(raw)) raw = raw.replace(/,/g, '');   // 1,249 con formato inglés
  const title = (hit ? clean.slice(0, hit.index) : clean).split('\n').map(x => x.trim()).filter(Boolean)[0] || '';
  return { title, price: num(raw) };
}
// Recoge lo compartido y limpia la dirección, para que recargar no lo reciba dos veces
function takeShare() {
  const q = new URLSearchParams(location.search);
  const text = ['share_title', 'share_text', 'share_url'].map(k => q.get(k)).filter(Boolean).join('\n');
  if (!text) return;
  localStorage.setItem(SHARE_KEY, JSON.stringify({ text, at: Date.now() }));
  history.replaceState(null, '', location.pathname);
}
function shareForm(share, done) {
  const ad = parseAd(share.text);
  const clear = () => localStorage.removeItem(SHARE_KEY);
  const owned = S.watches.filter(w => STATUSES[w.status]?.owned).sort((a, b) => watchName(a).localeCompare(watchName(b)));
  if (!owned.length) { clear(); toast('No tienes relojes en propiedad donde guardar el precio'); return done(); }
  // El reloj desde el que abriste Chrono24 en las últimas 24 horas
  const from = readLocal(C24_FROM_KEY);
  const target = from && Date.now() - from.at < 86400000 && owned.find(w => w.id === from.id);
  const pick = target || (owned.length === 1 ? owned[0] : null);
  const name = w => watchName(w) + (w.reference ? ' · ' + w.reference : '');
  // Los anuncios del mismo día se suman a la media, también los que estabas apuntando a mano
  const adsToday = id => {
    const w = owned.find(x => x.id === id), d = getPriceDraft();
    const drafted = d && d.watchId === id && d.date === today() ? d.ads.map(num).filter(x => x > 0) : [];
    return [...((w?.prices || []).find(p => p.date === today())?.ads || []), ...drafted];
  };
  sheet(`
    <h2>Anuncio recibido</h2>
    <form class="form" autocomplete="off">
      ${ad.title ? `<div class="full">${esc(ad.title)}</div>` : ''}
      ${ad.price ? '' : '<div class="hint">No he encontrado un precio en euros en el anuncio. Escríbelo tú.</div>'}
      ${money('price', 'Precio del anuncio (€)', ad.price || '', true)}
      <label class="full">Guardar en<select name="watch" required>${pick ? '' : '<option value="">Elige el reloj…</option>'}
        ${owned.map(w => `<option value="${w.id}" ${w === pick ? 'selected' : ''}>${esc(name(w))}</option>`).join('')}</select></label>
      <div class="hint" id="shareInfo" aria-live="polite"></div>
      <div class="full">${buttons('Guardar precio')}</div>
    </form>`,
    async d => {
      const w = owned.find(x => x.id === d.watch), v = num(d.price);
      if (!w) { toast('Elige el reloj'); return false; }
      if (!(v > 0)) { toast('Pon el precio del anuncio'); return false; }
      const ads = [...adsToday(w.id), v];
      putPrice(w, today(), adsMean(ads), ads);
      syncValue(w);
      await saveWatch(w);
      clear(); if (getPriceDraft()?.watchId === w.id) clearPriceDraft();
      await openWatch(w.id);
      $('#market').scrollIntoView();
      toast(ads.length > 1 ? `Guardado. Media de hoy: ${eur(adsMean(ads))}` : 'Precio guardado');
      setTimeout(done, 50);
    },
    panel => {
      const form = $('form', panel);
      const show = () => {
        const w = owned.find(x => x.id === form.watch.value), v = num(form.price.value), prev = adsToday(w?.id);
        const old = (w?.prices || []).find(p => p.date === today());
        $('#shareInfo', panel).textContent = !w || !(v > 0) ? ''
          : prev.length ? `Hoy ya tienes ${prev.length === 1 ? '1 anuncio' : prev.length + ' anuncios'} (${prev.map(eur).join(', ')}). Con este, la media queda en ${eur(adsMean([...prev, v]))}.`
          : old ? `Sustituye los ${eur(old.v)} que pusiste hoy a mano.`
          : `Será el precio de mercado de hoy.`;
      };
      form.addEventListener('input', show); show();
    }, { guard: () => confirm('¿Descartar este anuncio?'), onCancel: () => { clear(); done(); } });
}

// ───────────────────────── Formularios ─────────────────────────
let currentSheet = null;
// Cierra la hoja abierta (botón atrás, tocar fuera, Cancelar). Si tiene «guard», pregunta antes.
function requestCloseSheet() {
  if (!currentSheet) return true;
  if (currentSheet.guard && !currentSheet.guard()) return false;
  currentSheet.close(true);
  return true;
}
function sheet(html, onSubmit, onReady, opts = {}) {
  const sh = $('#sheet');
  const panel = $('.sheet-panel', sh);
  panel.innerHTML = html;
  sh.hidden = false;
  const close = (cancelled) => { sh.hidden = true; panel.innerHTML = ''; currentSheet = null; if (cancelled && opts.onCancel) opts.onCancel(); };
  // Si has escrito algo, no se cierra sin preguntar
  let touched = false;
  currentSheet = { close, guard: opts.guard || (() => !touched || confirm('¿Salir sin guardar? Se perderá lo que has escrito.')) };
  $('.sheet-backdrop', sh).onclick = requestCloseSheet;
  $$('[data-close]', panel).forEach(b => b.onclick = requestCloseSheet);
  wirePickers(panel);
  const form = $('form', panel);
  if (form) form.addEventListener('input', () => { touched = true; });
  if (form) form.onsubmit = async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    $$('input[type=checkbox]', form).forEach(cb => data[cb.name] = cb.checked);
    const r = await onSubmit(data, form);
    if (r !== false) close(false);
  };
  onReady && onReady(panel, close);
  return close;
}
// Desplegables con la opción de añadir uno nuevo (las listas se guardan en Ajustes)
function platformOptions() {
  const used = S.watches.flatMap(w => [w.purchasePlatform, w.salePlatform, w.listedPlatform]).concat(S.lots.map(l => l.platform));
  return [...new Set([...S.settings.platforms, ...used.filter(Boolean)])];
}
function platformSel(name, label, value, full) {
  const opts = platformOptions();
  if (value && !opts.includes(value)) opts.push(value);
  return `<label class="${full ? 'full' : ''}">${label}<select name="${name}" data-list="platforms">
    <option value="">—</option>${opts.map(o => `<option ${o === value ? 'selected' : ''}>${esc(o)}</option>`).join('')}
    <option value="__new">+ Añadir otro…</option></select></label>`;
}
// Un valor antiguo fuera de la lista se conserva hasta que elijas otro, pero no se ofrece como opción
const conditionSel = value => `<label>Estado físico<select name="condition"><option value="">—</option>
  ${value && !CONDITIONS.includes(value) ? `<option value="${esc(value)}" selected hidden>${esc(value)}</option>` : ''}
  ${CONDITIONS.map(o => `<option ${o === value ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
function wirePickers(root) {
  root.addEventListener('focusin', e => { if (e.target.matches && e.target.matches('select[data-list]')) e.target.dataset.prev = e.target.value; });
  root.addEventListener('change', async e => {
    const sel = e.target;
    if (!sel.matches || !sel.matches('select[data-list]') || sel.value !== '__new') return;
    const list = sel.dataset.list;
    const v = (prompt('Nombre del sitio (p. ej. Wallapop):') || '').trim();
    if (!v) { sel.value = sel.dataset.prev || ''; return; }
    if (!S.settings[list].includes(v)) { S.settings[list].push(v); await saveSettings(); }
    let opt = [...sel.options].find(o => o.value === v);
    if (!opt) { opt = new Option(v, v); sel.insertBefore(opt, sel.querySelector('option[value="__new"]')); }
    sel.value = v;
    sel.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
const input = (name, label, v, attrs = '', full = false) =>
  `<label class="${full ? 'full' : ''}">${label}<input name="${name}" value="${esc(v ?? '')}" ${attrs}></label>`;
const money = (name, label, v, full) => input(name, label, typeof v === 'number' ? String(v).replace('.', ',') : v, 'inputmode="decimal" placeholder="0"', full);
const buttons = (ok = 'Guardar') => `<div class="btnrow"><button type="button" class="btn" data-close>Cancelar</button><button class="btn primary">${ok}</button></div>`;

// Borrador del formulario: se guarda mientras escribes, para no perder nada si Android
// cierra la app al abrir la cámara o al cambiar de aplicación.
const DRAFT_KEY = 'fewatches-draft';
const getDraft = () => { try { return JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch { return null; } };
const clearDraft = () => localStorage.removeItem(DRAFT_KEY);
function readForm(form) {
  const data = Object.fromEntries(new FormData(form));
  $$('input[type=checkbox]', form).forEach(cb => data[cb.name] = cb.checked);
  for (const k in data) if (data[k] === '__new') data[k] = '';
  return data;
}

function watchForm(w, draft, status = 'comprado') {
  const isNew = draft ? draft.isNew : !w;
  if (draft) w = draft.w;
  else w = w ? structuredClone(w) : { id: uid(), createdAt: Date.now(), status, purchaseDate: today(), photos: [], history: [] };
  let photos = draft ? [...draft.photos] : [...(w.photos || [])];
  let cover = draft ? draft.cover : (w.coverId || photos[0] || null);
  const newIds = draft ? [...draft.newIds] : [];   // fotos añadidas en esta edición (ya guardadas en el móvil)
  let dirty = !!draft;
  const lotOpts = S.lots.map(l => `<option value="${l.id}" ${w.lotId === l.id ? 'selected' : ''}>${esc(l.name)} (${eur(lotCost(l))})</option>`).join('');
  let formEl;
  const saveDraft = () => {
    dirty = true;
    const data = formEl ? readForm(formEl) : {};
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ isNew, w: { ...w, ...data }, photos, cover, newIds, at: Date.now() }));
  };
  sheet(`
    <h2>${isNew ? 'Nuevo reloj' : 'Editar reloj'}</h2>
    <form class="form" autocomplete="off">
      <div class="full"><div class="small muted">Fotos (la marcada es la portada; toca una para elegirla)</div><div class="photos-edit" id="pe"></div>
        <div class="btnrow" style="margin-top:8px">
          <label class="btn" style="text-align:center">${ic('camera')} Hacer foto<input type="file" accept="image/*" capture="environment" data-cam hidden></label>
          <label class="btn" style="text-align:center">${ic('image')} Galería<input type="file" accept="image/*" multiple data-gal hidden></label>
        </div></div>
      ${input('brand', 'Marca', w.brand, 'list="brands" placeholder="Seiko, Omega…"')}
      ${input('model', 'Modelo', w.model, 'placeholder="Seamaster, 5…"')}
      ${money('purchasePrice', 'Precio de compra (€)', w.purchasePrice)}
      ${money('purchaseShipping', 'Envío de la compra (€)', w.purchaseShipping)}
      <div class="hint" id="lotHint">El precio sale del lote, a partes iguales.</div>
      ${platformSel('purchasePlatform', 'Dónde lo compré', w.purchasePlatform)}
      ${input('purchaseDate', 'Fecha de compra', w.purchaseDate, 'type="date"')}
      ${money('targetPrice', 'Precio objetivo (€)', w.targetPrice)}
      <label>Estado<select name="status">${Object.entries(STATUSES).map(([k, v]) => `<option value="${k}" ${w.status === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></label>
      ${w.status === 'a_la_venta' && !isNew ? money('listedPrice', 'Precio publicado (€)', w.listedPrice, true) : ''}
      ${money('realValue', 'Valor real, lo que vale hoy (€)', w.realValue, true)}
      <details class="more full" ${isNew && !draft ? '' : 'open'}><summary>Más detalles</summary><div class="form">
        ${conditionSel(w.condition)}
        <label>Movimiento<select name="movement">${['', 'Automático', 'Manual', 'Cuarzo', 'Mecacuarzo', 'Otro'].map(m => `<option ${w.movement === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
        ${input('reference', 'Referencia', w.reference)}
        ${input('serial', 'Nº de serie', w.serial)}
        ${input('year', 'Año', w.year, 'inputmode="numeric" placeholder="aprox."')}
        ${input('caliber', 'Calibre', w.caliber)}
        ${input('size', 'Diámetro', w.size, 'placeholder="38 mm"')}
        ${input('material', 'Material', w.material, 'placeholder="Acero, chapado…"')}
        <label class="check"><input type="checkbox" name="box" ${w.box ? 'checked' : ''}> Trae caja</label>
        <label class="check"><input type="checkbox" name="papers" ${w.papers ? 'checked' : ''}> Trae papeles</label>
        <label class="full">Lote<select name="lotId"><option value="">— Compra individual —</option>${lotOpts}</select></label>
        ${input('seller', 'Vendedor (opcional)', w.seller, '', true)}
        <label class="full">Notas<textarea name="notes" placeholder="Qué le pasa, qué le he hecho, ideas…">${esc(w.notes || '')}</textarea></label>
      </div></details>
      <datalist id="brands">${[...new Set(S.watches.map(x => x.brand).filter(Boolean))].map(b => `<option value="${esc(b)}">`).join('')}</datalist>
      <div class="full">${buttons(isNew ? 'Añadir reloj' : 'Guardar')}</div>
    </form>`,
    async () => {
      const data = readForm(formEl);
      const before = S.watches.find(x => x.id === w.id);
      const prevStatus = before ? before.status : 'comprado';
      const lotId = data.lotId || null;
      if (lotId && lotId !== (before?.lotId || null) && watchesInLot(lotId).some(x => !STATUSES[x.status]?.open)
        && !confirm('Este lote ya tiene relojes vendidos o cerrados. Su beneficio no cambia, pero el resto del coste se repartirá también con este reloj. ¿Seguir?')) return false;
      // Vender, publicar, devolver o deshacer una venta necesita más datos: se guarda la ficha y se pide después
      const wanted = data.status;
      const ask = wanted !== prevStatus && (prevStatus === 'vendido' || ['vendido', 'a_la_venta', 'devuelto'].includes(wanted));
      if (ask) data.status = prevStatus;
      if (lotId !== (before?.lotId || null)) w.lotShare = null;
      Object.assign(w, data, { lotId });
      for (const old of (before?.photos || [])) if (!photos.includes(old)) { await dbDel('photos', old); photoURL.delete(old); }
      for (const id of newIds) if (!photos.includes(id)) { await dbDel('photos', id); photoURL.delete(id); }
      w.photos = photos; w.coverId = photos.includes(cover) ? cover : photos[0] || null;
      if (w.status === 'en_propiedad' && prevStatus !== w.status) w.ownedDate = isNew ? w.purchaseDate || today() : today();
      if (!isNew && prevStatus !== w.status) (w.history ||= []).push({ date: today(), status: w.status });
      await saveWatch(w);
      clearDraft();
      toast(isNew ? 'Reloj añadido' : 'Guardado');
      if (isNew) { render(); openWatch(w.id); } else refresh();
      if (ask) setTimeout(() => wanted === 'vendido' ? sellForm(w) : statusForm(w, wanted), 50);
    },
    panel => {
      formEl = $('form', panel);
      formEl.addEventListener('input', saveDraft);
      formEl.addEventListener('change', saveDraft);
      const lotUI = () => {
        const inLot = !!formEl.lotId.value;
        for (const n of ['purchasePrice', 'purchaseShipping']) formEl[n].closest('label').hidden = inLot;
        $('#lotHint', panel).hidden = !inLot;
      };
      formEl.lotId.addEventListener('change', lotUI); lotUI();
      const ownedUI = () => { formEl.realValue.closest('label').hidden = formEl.status.value !== 'en_propiedad'; };
      formEl.status.addEventListener('change', ownedUI); ownedUI();
      const pe = $('#pe', panel);
      const addFiles = async files => {
        for (const f of files) {
          const blob = await compressImage(f);
          const p = { id: uid(), watchId: w.id, blob };
          await dbPut('photos', p);            // se guarda ya, por si Android recarga la app
          newIds.push(p.id); photos.push(p.id);
          if (!cover) cover = p.id;
        }
        saveDraft(); drawPhotos();
      };
      $('[data-cam]', panel).onchange = ev => { addFiles([...ev.target.files]); ev.target.value = ''; };
      $('[data-gal]', panel).onchange = ev => { addFiles([...ev.target.files]); ev.target.value = ''; };
      const drawPhotos = async () => {
        pe.innerHTML = photos.map(p => `<div class="p ${p === cover ? 'cover' : ''}" data-photo="${p}" data-pick="${p}"><button type="button" data-rm="${p}">✕</button></div>`).join('');
        await fillPhotos(pe);
        $$('[data-rm]', pe).forEach(b => b.onclick = ev => { ev.stopPropagation(); photos = photos.filter(x => x !== b.dataset.rm); if (cover === b.dataset.rm) cover = photos[0] || null; saveDraft(); drawPhotos(); });
        $$('[data-pick]', pe).forEach(b => b.onclick = () => { cover = b.dataset.pick; saveDraft(); drawPhotos(); });
      };
      drawPhotos();
    },
    {
      guard: () => !dirty || confirm('¿Salir sin guardar? Se perderán los cambios de este reloj.'),
      onCancel: async () => {
        clearDraft();
        for (const id of newIds) { await dbDel('photos', id); photoURL.delete(id); }
      },
    });
}

const delBtn = '<button type="button" class="btn danger full" data-del>Borrar</button>';
const wireEntryDelete = entry => (panel, close) => {
  const b = $('[data-del]', panel);
  if (b) b.onclick = async () => { if (confirm('¿Borrar este movimiento?')) { await remove('entries', entry.id); close(); refresh(); } };
};
// preset: datos ya rellenos (de una tarea); after recibe el gasto guardado
function costForm(w, entry, preset, after) {
  const e = entry ? { ...entry } : { id: uid(), watchId: w.id, kind: 'cost', date: today(), type: 'reparacion', ...preset };
  const types = Object.entries(COST_TYPES).filter(([k]) => k !== 'comision' || e.type === k);
  sheet(`
    <h2>${entry ? 'Editar' : 'Añadir'} gasto · ${esc(watchName(w))}</h2>
    <form class="form">
      <label class="full">Tipo<select name="type">${types.map(([k, v]) => `<option value="${k}" ${e.type === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></label>
      ${input('concept', 'Concepto', e.concept, 'placeholder="Cristal mineral 30 mm, corona…"', true)}
      ${money('amount', 'Importe (€)', e.amount)}
      ${input('date', 'Fecha', e.date, 'type="date"')}
      ${input('note', 'Nota (opcional)', e.note, 'placeholder="Proveedor, relojero…"', true)}
      <div class="hint">La comisión y el envío de la venta se ponen al vender, no aquí.</div>
      <div class="hint">Las piezas sacadas de un reloj donante no hace falta apuntarlas aquí: el donante pasa a «Para piezas» y su coste cuenta como pérdida.</div>
      <div class="full">${buttons(entry ? 'Guardar' : 'Añadir')}</div>
      ${entry ? delBtn : ''}
    </form>`,
    async d => {
      if (!num(d.amount)) { toast('Pon un importe'); return false; }
      Object.assign(e, d, { amount: num(d.amount) });
      await save('entries', e);
      if (after) await after(e);
      toast(entry ? 'Gasto guardado' : 'Gasto añadido'); refresh();
    }, wireEntryDelete(entry));
}

function timeForm(w, entry) {
  const mins = entry ? Math.round(num(entry.minutes)) : 0;
  sheet(`
    <h2>${entry ? 'Editar horas' : 'Apuntar horas a mano'}</h2>
    <form class="form">
      ${input('h', 'Horas', entry ? Math.floor(mins / 60) : '', 'inputmode="numeric" placeholder="0"')}
      ${input('m', 'Minutos', entry ? mins % 60 : '', 'inputmode="numeric" placeholder="0"')}
      ${input('date', 'Fecha', entry ? entry.date : today(), 'type="date"', true)}
      ${input('note', 'Qué hiciste (opcional)', entry?.note, 'placeholder="Desmontar, limpiar, ajustar…"', true)}
      <div class="full">${buttons(entry ? 'Guardar' : 'Añadir')}</div>
      ${entry ? delBtn : ''}
    </form>`,
    async d => {
      const minutes = num(d.h) * 60 + num(d.m);
      if (!minutes) { toast('Pon algo de tiempo'); return false; }
      await save('entries', { ...(entry || { id: uid(), watchId: w.id, kind: 'time' }), minutes, date: d.date, note: d.note });
      toast(entry ? 'Horas guardadas' : 'Horas añadidas'); refresh();
    }, wireEntryDelete(entry));
}

function timerSheet(w) {
  if (S.timer && S.timer.watchId === w.id) return stopTimer();
  sheet(`
    <h2>Tiempo de trabajo</h2>
    <p class="muted">${esc(watchName(w))}</p>
    ${S.timer ? `<p class="banner">Ya hay un cronómetro en marcha con otro reloj. Si empiezas aquí, se parará y guardará el otro.</p>` : ''}
    <div class="btnrow">
      <button class="btn primary" data-start>${ic('timer')} Empezar cronómetro</button>
      <button class="btn" data-manual>${ic('edit')} Apuntar a mano</button>
    </div>
    <div class="btnrow"><button class="btn" data-close>Cancelar</button></div>`,
    null,
    (panel, close) => {
      $('[data-start]', panel).onclick = async () => {
        if (S.timer) await stopTimer(true);
        S.timer = { watchId: w.id, start: Date.now() };
        await saveTimer(); close(); toast('Cronómetro en marcha. Sigue contando aunque cierres la app.'); refresh();
      };
      $('[data-manual]', panel).onclick = () => { close(); timeForm(w); };
    });
}
async function stopTimer(silent) {
  if (!S.timer) return;
  const minutes = Math.max(1, Math.round((Date.now() - S.timer.start) / 60000));
  const w = S.watches.find(x => x.id === S.timer.watchId);
  if (w) await save('entries', { id: uid(), watchId: w.id, kind: 'time', minutes, date: today(), note: 'Cronómetro' });
  S.timer = null; await saveTimer();
  if (!silent) { toast(`Guardado: ${fmtHours(minutes / 60)}`); refresh(); }
}
let timerTick;
function renderTimerBar() {
  clearInterval(timerTick);
  const bars = [$('#timerBar'), $('#dtimer')].filter(Boolean);
  if (!S.timer) { bars.forEach(b => { b.hidden = true; b.className = b.id === 'timerBar' ? 'timer-bar' : ''; b.innerHTML = ''; }); return; }
  const w = S.watches.find(x => x.id === S.timer.watchId);
  const draw = () => bars.forEach(b => {
    b.hidden = false; b.className = 'timer-bar';
    b.innerHTML = `${ic('timer')}<span class="grow">${esc(w ? watchName(w) : 'Reloj')}</span><b>${fmtClock(Date.now() - S.timer.start)}</b><button data-stop>Parar</button>`;
    $('[data-stop]', b).onclick = () => stopTimer();
  });
  draw();
  timerTick = setInterval(() => bars.forEach(b => { const x = $('b', b); if (x) x.textContent = fmtClock(Date.now() - S.timer.start); }), 1000);
}

// Deshace una venta: quita sus datos y lo deja apuntado en el historial
function annulSale(w, date, why) {
  (w.history ||= []).push({ date, status: w.status, note: [why, num(w.salePrice) ? `venta de ${eur(num(w.salePrice))} anulada` : 'venta anulada'].filter(Boolean).join(' · ') });
  for (const k of ['salePrice', 'saleDate', 'salePlatform', 'buyer', 'saleCommission', 'saleShipping', 'salePending', 'paidDate']) delete w[k];
}
function statusForm(w, preset) {
  const sold = w.status === 'vendido';
  const label = k => sold && k === 'devuelto' ? 'Devuelto por el comprador' : STATUSES[k].label;
  sheet(`
    <h2>Cambiar estado</h2>
    <form class="form">
      <label class="full">Nuevo estado<select name="status" id="stSel">${Object.keys(STATUSES).map(k => `<option value="${k}" ${(preset || w.status) === k ? 'selected' : ''}>${label(k)}</option>`).join('')}</select></label>
      <div class="full" id="stExtra"></div>
      ${input('date', 'Fecha', today(), 'type="date"')}
      ${input('note', 'Nota (opcional)', '')}
      <div class="full">${buttons()}</div>
    </form>`,
    async d => {
      if (d.status === 'vendido') { setTimeout(() => sellForm(w), 50); return; }
      if (sold && d.status === 'devuelto') {
        w.status = 'comprado';
        annulSale(w, d.date, ['Devuelto por el comprador', d.note].filter(Boolean).join(' · '));
        if (num(d.lost)) await save('entries', { id: uid(), watchId: w.id, kind: 'cost', type: 'otro', concept: 'Gastos de la devolución', amount: num(d.lost), date: d.date });
        await saveWatch(w); toast('Venta anulada: vuelve a estar en stock'); refresh();
        return;
      }
      const prev = w.status;
      w.status = d.status;
      if (d.status === 'a_la_venta') {
        // Cambiar el precio de uno ya publicado no reinicia los días a la venta
        if (prev !== d.status) w.listedDate = d.date;
        Object.assign(w, { listedPrice: d.listedPrice, listedPlatform: d.listedPlatform });
        logListing(w, d.date);
      }
      if (d.status === 'devuelto') Object.assign(w, { refundAmount: d.refundAmount, refundDate: d.date });
      if (d.status === 'en_propiedad') {
        Object.assign(w, { realValue: d.realValue, ownedDate: d.date });
        // Si solo corriges la fecha, el historial se corrige con ella
        const h = prev === d.status && (w.history || []).findLast(x => x.status === d.status);
        if (h) h.date = d.date;
      }
      if (sold) annulSale(w, d.date, d.note);
      else if (prev !== d.status || d.note) (w.history ||= []).push({ date: d.date, status: d.status, note: d.note });
      await saveWatch(w); toast('Estado actualizado'); refresh();
    },
    panel => {
      const sel = $('#stSel', panel), ex = $('#stExtra', panel);
      const date = $('[name=date]', panel);
      let dateTouched = false;
      date.oninput = () => { dateTouched = true; };
      const draw = () => {
        const v = sel.value;
        if (!dateTouched) date.value = v === 'en_propiedad' && w.status === v ? closeDate(w) : today();
        const undo = sold && v !== 'vendido' ? `<div class="hint">Se anula la venta${num(w.salePrice) ? ` de ${eur(num(w.salePrice))}` : ''}${v === 'devuelto' ? ' y el reloj vuelve al stock como «Comprado»' : ''}.</div>` : '';
        const body = sold && v === 'devuelto' ? money('lost', 'Lo que pierdo con la devolución, p. ej. envíos (€, opcional)', '', true)
          : v === 'a_la_venta' ? money('listedPrice', 'Precio publicado (€)', w.listedPrice || w.targetPrice) + platformSel('listedPlatform', 'Plataforma', w.listedPlatform)
          : v === 'devuelto' ? money('refundAmount', 'Dinero que me devolvieron (€)', w.refundAmount, true) + '<div class="hint">Para cuando devuelves un reloj a quien te lo vendió.</div>'
          : v === 'en_propiedad' ? money('realValue', 'Valor real, lo que vale hoy (€)', w.realValue || w.targetPrice, true) + '<div class="hint">Te lo quedas: sale del stock y lo que te ha costado pasa a contar como gasto. Si más adelante lo vendes, cambia el estado y vuelve a contar como los demás.</div>'
          : v === 'para_piezas' ? '<div class="hint">Se da por cerrado y su coste cuenta como pérdida (lo usas de donante).</div>'
          : v === 'vendido' ? '<div class="hint">Al guardar se abre el formulario de venta.</div>' : '';
        ex.innerHTML = undo || body ? `<div class="form">${body}${undo}</div>` : '';
      };
      sel.onchange = draw; draw();
    });
}

function sellForm(w) {
  const c = calc(w);
  // La fecha de cobro solo se pide si la venta estuvo pendiente; si no, es la de la venta
  const hadCollect = isPending(w) || !!w.paidDate;
  const dup = c.costs.filter(e => e.type === 'comision' || e.type === 'envio');
  sheet(`
    <h2>Venta · ${esc(watchName(w))}</h2>
    <form class="form">
      ${money('salePrice', 'Precio de venta (€)', w.salePrice || w.listedPrice || '')}
      ${input('saleDate', 'Fecha de venta', w.saleDate || today(), 'type="date"')}
      ${platformSel('salePlatform', 'Dónde lo vendí', w.salePlatform || w.listedPlatform)}
      ${input('buyer', 'Comprador (opcional)', w.buyer)}
      ${money('saleCommission', 'Comisión de la plataforma (€)', w.saleCommission)}
      ${money('saleShipping', 'Envío que pagué yo (€)', w.saleShipping)}
      <label class="full">¿Has cobrado ya?<select name="paid"><option value="si">Sí, ya tengo el dinero</option><option value="no">No, pendiente de cobro</option></select></label>
      ${input('paidDate', 'Fecha en que lo cobraste', w.paidDate || today(), `type="date" max="${today()}"`, true)}
      ${dup.length ? `<div class="hint">Ya hay ${eur(dup.reduce((a, e) => a + num(e.amount), 0))} en gastos de envío o comisión en su ficha. Si son de esta venta, no los repitas aquí.</div>` : ''}
      <div class="full panel" style="margin:4px 0 0" id="preview"></div>
      <div class="full">${buttons('Guardar venta')}</div>
    </form>`,
    async d => {
      if (!num(d.salePrice)) { toast('Pon el precio de venta'); return false; }
      if (w.status !== 'vendido') (w.history ||= []).push({ date: d.saleDate, status: 'vendido' });
      const { paid, paidDate, ...sale } = d, pending = paid === 'no';
      if (pending) delete w.paidDate; else if (hadCollect) w.paidDate = paidDate;
      Object.assign(w, sale, { status: 'vendido', salePending: pending });
      if (d.salePlatform) { S.settings.payPending = { ...S.settings.payPending, [d.salePlatform]: pending }; await saveSettings(); }
      await saveWatch(w); toast(pending ? 'Venta guardada, pendiente de cobro' : '¡Venta guardada!'); refresh();
    },
    panel => {
      const f = $('form', panel), pv = $('#preview', panel);
      const upd = () => {
        const net = num(f.salePrice.value) - num(f.saleCommission.value) - num(f.saleShipping.value);
        const p = net - c.total;
        pv.innerHTML = `<div class="rows"><div class="row"><span>Invertido</span><span class="num">${tint(-c.total)}</span></div>
          <div class="row"><span>Cobras neto</span><span class="num">${tint(net)}</span></div>
          <div class="row total"><span>Beneficio</span><span class="num ${cls(p)}">${eurSigned(p)}</span></div></div>`;
      };
      f.addEventListener('input', upd); upd();
      // Una venta nueva propone lo último que elegiste en esa plataforma
      let chosen = w.status === 'vendido';
      const payUI = () => {
        if (!chosen) f.paid.value = S.settings.payPending?.[f.salePlatform.value] ? 'no' : 'si';
        f.paidDate.closest('label').hidden = !hadCollect || f.paid.value === 'no';
      };
      f.paid.value = isPending(w) ? 'no' : 'si';
      f.paid.addEventListener('change', () => { chosen = true; payUI(); });
      f.salePlatform.addEventListener('change', payUI); payUI();
    });
}

// ───────────────────────── Lotes ─────────────────────────
function renderLots() {
  $('#view').innerHTML = S.lots.length ? S.lots.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(l => {
    const ws = watchesInLot(l.id);
    const cs = ws.map(calc);
    const closed = cs.filter(c => c.closed);
    const res = closed.reduce((a, c) => a + c.profit, 0);
    return `<div class="panel">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:start">
        <div><h2 style="margin:0">${esc(l.name)}</h2><div class="small muted">${fmtDate(l.date)}${l.platform ? ' · ' + esc(l.platform) : ''}</div></div>
        <button class="icon-btn" data-edit-lot="${l.id}" aria-label="Editar">${ic('edit')}</button>
      </div>
      <div class="rows" style="margin-top:8px">
        <div class="row"><span>Coste del lote</span><span class="num">${tint(-lotCost(l))}</span></div>
        <div class="row"><span>Relojes</span><span class="num">${ws.length}</span></div>
        <div class="row"><span>Resultado de los cerrados (${closed.length}/${ws.length})</span><span class="num ${cls(res)}">${closed.length ? eurSigned(res) : '—'}</span></div>
      </div>
      <div class="list">${ws.map(w => { const c = calc(w); return `<div class="item" data-open="${w.id}" style="cursor:pointer">
        <div class="thumb" ${w.photos?.length ? `data-photo="${w.coverId || w.photos[0]}"` : ''}>${ic('watch')}</div>
        <div class="grow"><div class="t">${esc(watchName(w))}</div><span class="badge st-${w.status}">${STATUSES[w.status].label}</span></div>
        <div class="num ${c.closed ? cls(c.profit) : ''}">${c.closed ? eurSigned(c.profit) : eur(c.total)}</div></div>`; }).join('') || '<div class="muted small" style="padding-top:8px">Sin relojes. Añade relojes y elige este lote en su ficha.</div>'}</div>
    </div>`;
  }).join('') : `<div class="empty"><div class="big">${ic('box')}</div>Un lote es una carpeta: pones lo que te costó y los relojes que venían dentro, y el coste se reparte a partes iguales.<br><br>Pulsa <b>+</b> para crear uno.</div>`;
  fillPhotos($('#view'));
  $$('[data-edit-lot]').forEach(b => b.onclick = () => lotForm(S.lots.find(l => l.id === b.dataset.editLot)));
}
function lotForm(lot) {
  const isNew = !lot;
  lot = lot ? { ...lot } : { id: uid(), date: today(), createdAt: Date.now() };
  sheet(`
    <h2>${isNew ? 'Nuevo lote' : 'Editar lote'}</h2>
    <form class="form">
      ${input('name', 'Nombre', lot.name, 'placeholder="Lote Seiko + Orient" required', true)}
      ${money('price', 'Precio del lote (€)', lot.price)}
      ${money('shipping', 'Envío (€)', lot.shipping)}
      ${input('date', 'Fecha', lot.date, 'type="date"')}
      ${platformSel('platform', 'Dónde lo compré', lot.platform)}
      ${isNew ? `${input('count', 'Crear ya relojes vacíos (nº)', '2', 'inputmode="numeric"', true)}<div class="hint">Se crean fichas en blanco dentro del lote para que luego les pongas marca, fotos, etc.</div>` : ''}
      <div class="full">${buttons()}</div>
      ${isNew ? '' : '<button type="button" class="btn danger full" data-dellot>Borrar lote (los relojes se quedan como compra individual)</button>'}
    </form>`,
    async d => {
      const count = Math.min(20, Math.max(0, Math.round(num(d.count))));
      delete d.count;
      const before = lotCost(lot);
      Object.assign(lot, d);
      await save('lots', lot);
      // Si corriges el precio del lote, las partes ya fijadas se corrigen en proporción
      const ws = watchesInLot(lot.id), after = lotCost(lot);
      if (!isNew && Math.abs(after - before) > 0.005) for (const w of ws) if (w.lotShare != null) {
        w.lotShare = before ? w.lotShare * after / before : after / ws.length;
        await save('watches', w);
      }
      if (isNew) for (let i = 0; i < count; i++)
        await save('watches', { id: uid(), createdAt: Date.now() + i, status: 'comprado', lotId: lot.id, brand: '', model: `Reloj ${i + 1} de ${lot.name}`, purchaseDate: lot.date, purchasePlatform: lot.platform, photos: [], history: [] });
      toast('Lote guardado'); render();
    },
    (panel, close) => {
      const del = $('[data-dellot]', panel);
      if (del) del.onclick = async () => {
        const ws = watchesInLot(lot.id), saved = S.lots.find(l => l.id === lot.id);
        if (!confirm(ws.length ? '¿Borrar el lote? Cada reloj se queda como compra individual, con su parte del coste.' : '¿Borrar el lote? No tiene relojes, así que su coste desaparece de las cuentas.')) return;
        // Reparto en céntimos exactos: el último se lleva el pico
        let left = Math.round(lotCost(saved) * 100);
        const parts = ws.map((w, i) => { const p = i === ws.length - 1 ? left : Math.round(lotShare(saved, w) * 100); left -= p; return p / 100; });
        for (const [i, w] of ws.entries()) {
          Object.assign(w, { lotId: null, lotShare: null, purchasePrice: parts[i], purchaseShipping: '',
            purchaseDate: w.purchaseDate || saved.date, purchasePlatform: w.purchasePlatform || saved.platform });
          await save('watches', w);
        }
        await remove('lots', lot.id); close(); render();
      };
    });
}

// ───────────────────────── En propiedad ─────────────────────────
function renderOwned() {
  const T = totals();
  const list = T.owned.slice().sort((a, b) => b.c.value - a.c.value || b.c.total - a.c.total);
  $('#view').innerHTML = list.length ? `
    <div class="kpis">
      <div class="kpi hero"><div class="l">Diferencia entre lo que valen y lo que te han costado</div>
        <div class="v num ${cls(T.ownedGain)}">${T.unvalued === list.length ? '—' : eurSigned(T.ownedGain)}</div>
        <div class="s">${T.unvalued ? `${T.unvalued === 1 ? 'Falta 1 reloj' : `Faltan ${T.unvalued} relojes`} por valorar, no ${T.unvalued === 1 ? 'cuenta' : 'cuentan'} en la diferencia.` : `${list.length} ${list.length === 1 ? 'reloj' : 'relojes'} en propiedad`}</div></div>
      <div class="kpi"><div class="l">Gastado en ellos</div><div class="v num">${tint(-T.ownedCost)}</div><div class="s">Compra, arreglos y piezas</div></div>
      <div class="kpi"><div class="l">Valor real</div><div class="v num">${tint(T.ownedValue)}</div><div class="s">Lo que valen hoy, según tú</div></div>
    </div>
    <div class="panel"><h2>Mis relojes (${list.length})</h2><div class="list">${list.map(({ w, c }) => `<div class="item" data-open="${w.id}" style="cursor:pointer">
      <div class="thumb" ${w.photos?.length ? `data-photo="${w.coverId || w.photos[0]}"` : ''}>${ic('watch')}</div>
      <div class="grow"><div class="t">${esc(watchName(w))}</div>
        <div class="small muted">Gastado ${tint(-c.total)} · ${c.value ? `Vale ${tint(c.value)}${pricesOf(w).length ? ` (${fmtDate(pricesOf(w).pop().date)})` : ''}` : 'Sin valor real'}</div>
        <div class="small muted">Desde el ${fmtDate(closeDate(w))}</div></div>
      <div class="num ${cls(c.gain ?? 0)}">${c.gain == null ? '—' : eurSigned(c.gain)}</div></div>`).join('')}</div></div>
    <p class="small muted">Estos relojes no están en stock: lo gastado en ellos resta en Finanzas como gasto. El valor real es solo informativo y no suma en las cuentas.</p>`
    : `<div class="empty"><div class="big">${ic('heart')}</div>Aquí verás los relojes que te quedas, cuánto te has gastado en ellos y cuánto valen.<br><br>Abre un reloj y cambia su estado a <b>En propiedad</b>, o pulsa <b>+</b> para añadir uno nuevo.</div>`;
  fillPhotos($('#view'));
}

// ───────────────────────── Finanzas ─────────────────────────
const accRow = (label, v, cl = '') => `<div class="row ${cl}"><span>${label}</span><span class="num ${cls(v)}">${eur2(v)}</span></div>`;
function resultsHTML(A) {
  return `<div class="rows acc">
    ${accRow('Ventas (cifra de negocios)', A.get('venta'), 'head')}
    ${accRow('Coste de lo vendido (aprovisionamientos)', A.supplies, 'head')}
    ${accRow('Compras de relojes', A.get('compra'), 'sub')}
    ${A.get('reembolso') ? accRow('Devoluciones de compras', A.get('reembolso'), 'sub') : ''}
    ${accRow('Arreglos y piezas', A.get('arreglo'), 'sub')}
    ${accRow('Trabajos de otros relojeros', A.get('taller'), 'sub')}
    ${accRow('Variación de existencias', A.stock - A.stockStart, 'sub')}
    ${A.owned ? accRow('Pasado a relojes en propiedad', -A.owned, 'sub') : ''}
    ${A.owned ? accRow('Relojes que me quedo (en propiedad)', A.owned, 'head') : ''}
    ${accRow('Otros gastos de explotación', A.otherCosts, 'head')}
    ${accRow('Comisiones y envíos de venta', A.get('gastoVenta'), 'sub')}
    ${accRow('Gastos generales', A.get('general'), 'sub')}
    ${accRow('Resultado antes de impuestos', A.result, 'total')}
  </div>
  <p class="small muted">Lo que has comprado y sigue en stock no resta aquí: la variación de existencias lo compensa hasta que lo vendes.</p>`;
}
function cashHTML(A) {
  return `<div class="rows acc">
    ${accRow('Cobros', A.collected, 'head')}
    ${accRow('Ventas cobradas', A.getCash('venta'), 'sub')}
    ${A.getCash('reembolso') ? accRow('Reembolsos por devoluciones', A.getCash('reembolso'), 'sub') : ''}
    ${accRow('Pagos', A.paid, 'head')}
    ${accRow('Compras de relojes', A.getCash('compra'), 'sub')}
    ${accRow('Arreglos, piezas y relojeros', A.getCash('arreglo') + A.getCash('taller'), 'sub')}
    ${accRow('Comisiones y envíos de venta', A.getCash('gastoVenta'), 'sub')}
    ${accRow('Gastos generales', A.getCash('general'), 'sub')}
    ${accRow('Balance (cobros − pagos)', A.balance, 'total')}
  </div>`;
}
function sheetHTML(A, year) {
  const now = !year || year >= new Date().getFullYear();
  return `<p class="small muted" style="margin-top:0">${now ? 'A día de hoy' : `A 31 de diciembre de ${year}`}</p>
  <div class="rows acc">
    ${accRow('Activo', A.equity, 'head')}
    ${accRow('Existencias (stock a coste)', A.stock, 'sub')}
    ${Math.abs(A.owed) > 0.005 ? accRow('Clientes (ventas sin cobrar)', A.owed, 'sub') : ''}
    ${accRow('Tesorería (caja estimada)', A.cash, 'sub')}
    ${accRow('Patrimonio neto', A.equity, 'head')}
    ${accRow('Puesto de tu bolsillo, menos lo sacado', A.capital, 'sub')}
    ${year ? accRow('Resultados de años anteriores', A.previous, 'sub') : ''}
    ${accRow(year ? 'Resultado del ejercicio' : 'Resultado acumulado', A.result, 'sub')}
  </div>
  ${A.cash < -0.005 ? '<p class="small muted">La caja sale en negativo porque falta apuntar dinero que has puesto tú.</p>' : ''}`;
}
function renderFinance() {
  const T = totals();
  const potential = T.stockTarget - T.stockCost;
  const years = activeYears();
  if (!years.includes(ui.finYear)) ui.finYear = null;
  const A = accounts(ui.finYear);
  const closedHours = T.closed.reduce((a, x) => a + x.c.hours, 0);
  const perHour = closedHours > 0.01 ? T.realized / closedHours : null;
  const fold = (id, title, body) => `<details class="panel fold" data-fold="${id}" ${ui.open.has(id) ? 'open' : ''}><summary>${title}</summary>${body}</details>`;
  $('#view').innerHTML = `
    <div class="btnrow" style="margin-bottom:12px">
      <button class="btn dark" data-add-cap>${ic('wallet')} Meter / sacar dinero</button>
      <button class="btn" data-add-exp>${ic('tools')} Gasto general</button>
    </div>
    <div class="kpis">
      <div class="kpi hero"><div class="l">Balance total</div><div class="v num ${cls(T.balance)}">${eurSigned(T.balance)}</div>
        <div class="s">Cobrado ${tint(T.collected)} · Gastado ${tint(-T.spent)}</div><div class="s">El dinero que pones de tu bolsillo no cuenta como ganancia.</div></div>
      <div class="kpi"><div class="l">Resultado (beneficio)</div><div class="v num ${cls(T.net)}">${eurSigned(T.net)}</div><div class="s">${T.closed.length} cerrados · ${T.winners} con ganancia · ${T.losers} con pérdida</div></div>
      <div class="kpi"><div class="l">En stock, a coste</div><div class="v num">${tint(T.stockCost)}</div><div class="s">${T.open.length} ${T.open.length === 1 ? 'reloj' : 'relojes'} · a precio objetivo ${tint(T.stockTarget)} (<span class="${cls(potential)}">${eurSigned(potential)}</span>)</div>${T.stale.length ? `<div class="s warn">${eur(T.staleCost)} en ${plural(T.stale.length, 'reloj parado', 'relojes parados')}</div>` : ''}</div>
      <div class="kpi" data-add-cap style="cursor:pointer"><div class="l">Puesto de mi bolsillo ${ic('edit')}</div><div class="v num">${tint(T.capitalIn)}</div><div class="s">${T.capitalAuto > 0.005 ? `${tint(T.capitalManual)} a mano · ${tint(T.capitalAuto)} automático` : T.capitalIn ? 'Toca para añadir más' : 'Toca para apuntar tu capital'}</div></div>
      <div class="kpi"><div class="l">Caja estimada</div><div class="v num">${tint(T.cash)}</div><div class="s">${T.cash < -0.005 ? 'Falta apuntar aportaciones' : 'Dinero libre para reinvertir'}</div></div>
      ${T.owned.length ? `<div class="kpi wide" data-go-owned style="cursor:pointer"><div class="l">Relojes en propiedad (${T.owned.length})</div><div class="v num">${tint(-T.ownedCost)}</div>
        <div class="s">Gasto ya restado del resultado · ${T.ownedValue ? `valen ${tint(T.ownedValue)}` : 'sin valor real puesto'} · toca para verlos</div></div>` : ''}
      <div class="kpi wide"><div class="s" style="margin:0">Balance total = resultado (<span class="${cls(T.net)}">${eurSigned(T.net)}</span>) − lo que tienes en stock (${tint(T.stockCost)})${T.pending.length ? ` − lo que te falta por cobrar (${tint(T.owed)})` : ''}</div></div>
    </div>
    ${T.pending.length ? `<div class="panel"><h2>Pendiente de cobro: <span class="num">${eur(T.owed)}</span></h2><div class="list">${T.pending.map(({ w }) => `
      <div class="item"><div class="grow" data-open="${w.id}" style="cursor:pointer"><div class="t">${esc(watchName(w))}</div><div class="small muted">${[w.salePlatform && esc(w.salePlatform), 'vendido el ' + fmtDate(closeDate(w))].filter(Boolean).join(' · ')}</div></div>
      <div class="num">${eur(receivable(w))}</div><button class="icon-btn" data-collect="${w.id}">Cobrado</button></div>`).join('')}</div>
      <p class="small muted" style="margin-bottom:0">Ya cuenta en el beneficio, pero no en la caja ni en el balance total hasta que lo cobres.</p></div>` : ''}

    <h2 class="sect">Cuentas</h2>
    <div class="chips" role="group" aria-label="Ejercicio">${[null, ...years].map(y => `<button class="chip ${ui.finYear === y ? 'on' : ''}" aria-pressed="${ui.finYear === y}" data-year="${y ?? ''}">${y ?? 'Todo'}</button>`).join('')}</div>
    ${fold('resultados', 'Cuenta de resultados', resultsHTML(A))}
    ${fold('cobros', 'Cobros y pagos', cashHTML(A))}
    ${fold('situacion', 'Balance de situación', sheetHTML(A, ui.finYear))}

    <h2 class="sect">Análisis</h2>
    <div class="panel"><h2>Tu tiempo</h2><div class="rows">
      <div class="row"><span>Horas trabajadas</span><span class="num">${fmtHours(T.hours)}</span></div>
      ${perHour != null ? `<div class="row"><span>Ganado por hora (relojes cerrados)</span><span class="num ${cls(perHour)}">${eur(perHour)}/h</span></div>` : ''}
    </div></div>
    <div class="panel"><h2>Evolución del resultado acumulado</h2><div id="cumChart"></div></div>

    <div class="panel"><h2>Por plataforma</h2>
      <div class="seg">${[['venta', 'Dónde vendo'], ['compra', 'Dónde compro']].map(([k, l]) => `<button class="${ui.finTab === k ? 'on' : ''}" data-fin="${k}">${l}</button>`).join('')}</div>
      <div id="platChart"></div></div>

    ${fold('rank', 'Mejores y peores', '<div class="list" id="rank"></div>')}

    ${fold('capital', 'Movimientos de capital', `
      <div class="hint small muted" style="margin-bottom:6px">${S.settings.autoCapital
        ? 'Si compras o pagas algo y no hay saldo en la caja, lo que falta se apunta solo como dinero de tu bolsillo (marcado como «automático»). Aquí solo tienes que apuntar a mano lo que metas o saques por tu cuenta.'
        : 'Apunta aquí el dinero que pones de tu bolsillo (o el que sacas, en negativo).'}</div>
      <div class="list">${[...S.capital.map(x => ({ ...x, manual: true })), ...T.auto.map(x => ({ ...x, manual: false }))]
        .sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(x => x.manual ? `
        <div class="item"><div class="grow"><div class="t">${esc(x.concept || (num(x.amount) >= 0 ? 'Aportación' : 'Retirada'))}</div><div class="small muted">${fmtDate(x.date)} · a mano</div></div>
        <div class="num ${cls(num(x.amount))}">${eurSigned(num(x.amount))}</div><button class="icon-btn" data-edit-cap="${x.id}" aria-label="Editar">${ic('edit')}</button></div>` : `
        <div class="item"><div class="grow"><div class="t">${ic('auto')} ${esc(x.label)}</div><div class="small muted">${fmtDate(x.date)} · automático, no había saldo</div></div>
        <div class="num pos">${eurSigned(x.amount)}</div></div>`).join('') || '<div class="muted small">Sin movimientos.</div>'}</div>
      <button class="btn dark block" style="margin-top:10px" data-add-cap>${ic('wallet')} Meter / sacar dinero</button>
    `)}

    ${fold('gastos', 'Gastos generales', `
      <div class="hint small muted" style="margin-bottom:6px">Herramientas, consumibles, suscripciones… No se reparten entre relojes: se restan del balance.</div>
      <div class="list">${S.expenses.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(x => `
        <div class="item"><div class="grow"><div class="t">${esc(x.concept || x.category)}</div><div class="small muted">${esc(x.category || '')} · ${fmtDate(x.date)}</div></div>
        <div class="num neg">${neg0(num(x.amount))}</div><button class="icon-btn" data-edit-exp="${x.id}" aria-label="Editar">${ic('edit')}</button></div>`).join('') || '<div class="muted small">Sin gastos generales.</div>'}</div>
      <button class="btn dark block" style="margin-top:10px" data-add-exp>+ Añadir gasto general</button>
    `)}`;

  $$('[data-fold]').forEach(d => d.ontoggle = () => ui.open[d.open ? 'add' : 'delete'](d.dataset.fold));
  drawCumulative($('#cumChart'), T);
  drawPlatforms($('#platChart'), T);
  const ranked = T.closed.slice().sort((a, b) => b.c.profit - a.c.profit);
  const show = ranked.length > 8 ? [...ranked.slice(0, 4), null, ...ranked.slice(-4)] : ranked;
  $('#rank').innerHTML = show.map(x => x ? `<div class="item" data-open="${x.w.id}" style="cursor:pointer">
      <div class="thumb" ${x.w.photos?.length ? `data-photo="${x.w.coverId || x.w.photos[0]}"` : ''}>${ic('watch')}</div>
      <div class="grow"><div class="t">${esc(watchName(x.w))}</div><div class="small muted">Invertido ${eur(x.c.total)} · ${pct(x.c.roi)}</div></div>
      <div class="num ${cls(x.c.profit)}">${eurSigned(x.c.profit)}</div></div>` : '<div class="item muted small">…</div>').join('') || '<div class="muted small">Cuando vendas relojes aparecerán aquí.</div>';
  fillPhotos($('#view'));
  $$('[data-year]').forEach(b => b.onclick = () => { ui.finYear = b.dataset.year ? +b.dataset.year : null; renderFinance(); });
  $$('[data-fin]').forEach(b => b.onclick = () => { ui.finTab = b.dataset.fin; renderFinance(); });
  $$('[data-collect]').forEach(b => b.onclick = () => collectForm(S.watches.find(w => w.id === b.dataset.collect)));
  const go = $('[data-go-owned]'); if (go) go.onclick = () => setTab('owned');
  $$('[data-add-cap]').forEach(b => b.onclick = () => capitalForm());
  $$('[data-edit-cap]').forEach(b => b.onclick = () => capitalForm(S.capital.find(x => x.id === b.dataset.editCap)));
  $$('[data-add-exp]').forEach(b => b.onclick = () => expenseForm());
  $$('[data-edit-exp]').forEach(b => b.onclick = () => expenseForm(S.expenses.find(x => x.id === b.dataset.editExp)));
}

// Gráfico de línea: resultado acumulado (ventas cerradas − relojes que te quedas − gastos generales) en el tiempo
function drawCumulative(el, T) {
  const ev = [];
  T.closed.forEach(x => ev.push({ date: closeDate(x.w), v: x.c.profit, label: watchName(x.w) }));
  ownedSpend().forEach(x => ev.push({ ...x, v: -x.v }));
  S.expenses.forEach(x => ev.push({ date: x.date || today(), v: -num(x.amount), label: x.concept || 'Gasto general' }));
  if (ev.length < 2) { el.innerHTML = '<div class="muted small">Necesito al menos dos ventas o gastos para dibujar la evolución.</div>'; return; }
  ev.sort((a, b) => a.date.localeCompare(b.date));
  let acc = 0;
  const pts = ev.map(e => ({ ...e, t: new Date(e.date + 'T12:00:00').getTime(), y: (acc += e.v) }));
  const W = 360, H = 200, P = { l: 52, r: 12, t: 10, b: 26 };
  const t0 = pts[0].t, t1 = Math.max(pts[pts.length - 1].t, t0 + 86400000);
  const ymin = Math.min(0, ...pts.map(p => p.y)), ymax = Math.max(0, ...pts.map(p => p.y));
  const span = (ymax - ymin) || 1;
  const X = t => P.l + (t - t0) / (t1 - t0) * (W - P.l - P.r);
  const Y = y => P.t + (ymax - y) / span * (H - P.t - P.b);
  const step = niceStep(span / 4);
  const ticks = []; for (let v = Math.ceil(ymin / step) * step; v <= ymax + 1e-9; v += step) ticks.push(v);
  // Línea escalonada: el acumulado cambia de golpe en cada venta
  let d = `M${X(pts[0].t)},${Y(0)}`;
  pts.forEach(p => { d += ` H${X(p.t)} V${Y(p.y)}`; });
  const last = pts[pts.length - 1];
  const area = d + ` H${X(t1)} V${Y(0)} Z`;
  el.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Resultado acumulado">
    ${ticks.map(v => `<line class="${Math.abs(v) < 1e-9 ? 'zero' : 'grid-line'}" x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${P.l - 6}" y="${Y(v) + 4}" text-anchor="end">${eur(v)}</text>`).join('')}
    <text x="${P.l}" y="${H - 6}">${fmtDate(pts[0].date)}</text><text x="${W - P.r}" y="${H - 6}" text-anchor="end">${fmtDate(last.date)}</text>
    <path class="area" d="${area}"/><path class="line" d="${d} H${X(t1)}"/>
    ${pts.map((p, i) => `<circle class="dot" cx="${X(p.t)}" cy="${Y(p.y)}" r="4"/><rect class="hit" data-i="${i}" x="${X(p.t) - 12}" y="${P.t}" width="24" height="${H - P.t - P.b}"/>`).join('')}
  </svg>
  <div class="small muted">Ahora: <b class="${cls(last.y)}">${eurSigned(last.y)}</b>. Cada escalón es una venta cerrada, un reloj que te quedas o un gasto general.</div>
  <details class="tbl"><summary>Ver tabla</summary><table><tr><th>Fecha</th><th>Movimiento</th><th class="r">Importe</th><th class="r">Acumulado</th></tr>
    ${pts.map(p => `<tr><td>${fmtDate(p.date)}</td><td>${esc(p.label)}</td><td class="r ${cls(p.v)}">${eurSigned(p.v)}</td><td class="r ${cls(p.y)}">${eur(p.y)}</td></tr>`).join('')}</table></details>`;
  attachTips(el, $$('.hit', el), i => { const p = pts[i]; return `${fmtDate(p.date)} · ${p.label}: ${eurSigned(p.v)} → ${eur(p.y)}`; });
}
function niceStep(x) { const p = Math.pow(10, Math.floor(Math.log10(x || 1))); const n = x / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
function attachTips(root, targets, text) {
  let tip = $('.tip'); if (!tip) { tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; document.body.appendChild(tip); }
  const show = (e, i) => { tip.textContent = text(i); tip.hidden = false; const x = Math.min(e.clientX, innerWidth - tip.offsetWidth - 8); tip.style.left = Math.max(8, x - 20) + 'px'; tip.style.top = (e.clientY - 44) + 'px'; };
  targets.forEach(t => { const i = +t.dataset.i; t.addEventListener('pointerenter', e => show(e, i)); t.addEventListener('pointermove', e => show(e, i)); t.addEventListener('pointerdown', e => show(e, i)); t.addEventListener('pointerleave', () => tip.hidden = true); });
  root.addEventListener('pointerleave', () => tip.hidden = true);
}
// Barras horizontales: beneficio por plataforma de venta / gasto por plataforma de compra
function drawPlatforms(el, T) {
  const g = {};
  if (ui.finTab === 'venta') {
    T.all.filter(x => x.w.status === 'vendido').forEach(x => {
      const k = x.w.salePlatform || 'Sin indicar'; g[k] ||= { n: 0, v: 0, rev: 0, days: [] };
      g[k].n++; g[k].v += x.c.profit; g[k].rev += num(x.w.salePrice); if (x.c.days != null) g[k].days.push(x.c.days);
    });
  } else {
    T.all.forEach(x => {
      const k = (x.c.lot ? x.c.lot.platform : x.w.purchasePlatform) || 'Sin indicar'; g[k] ||= { n: 0, v: 0, spent: 0, closed: 0 };
      g[k].n++; g[k].spent += x.c.buy; if (x.c.closed) { g[k].closed++; g[k].v += x.c.profit; }
    });
  }
  const rows = Object.entries(g).sort((a, b) => b[1].v - a[1].v);
  if (!rows.length) { el.innerHTML = `<div class="muted small">${ui.finTab === 'venta' ? 'Aún no hay ventas.' : 'Aún no hay compras.'}</div>`; return; }
  const maxAbs = Math.max(...rows.map(([, r]) => Math.abs(r.v)), 1);
  const hasNeg = rows.some(([, r]) => r.v < 0);
  const negMax = Math.max(0, -Math.min(...rows.map(([, r]) => r.v)));
  const total = hasNeg ? (Math.max(0, Math.max(...rows.map(([, r]) => r.v))) + negMax) : maxAbs;
  const z = hasNeg ? negMax / total * 100 : 0;
  el.innerHTML = `<div class="small muted" style="margin-bottom:4px">${ui.finTab === 'venta' ? 'Beneficio total de lo vendido en cada sitio' : 'Beneficio de lo ya cerrado, según dónde lo compré'}</div>
    <div class="hbars">${rows.map(([k, r], i) => {
      const w = Math.abs(r.v) / total * 100;
      const left = r.v >= 0 ? z : z - w;
      return `<div class="hb" data-i="${i}"><span class="lbl">${esc(k)}</span><div class="track"><div class="axis0" style="left:${z}%"></div><div class="bar ${r.v < 0 ? 'neg' : ''}" style="left:${left}%;width:${Math.max(w, 0.5)}%"></div></div><span class="val num ${cls(r.v)}">${eurSigned(r.v)}</span></div>`;
    }).join('')}</div>
    <table style="margin-top:10px">${ui.finTab === 'venta'
      ? `<tr><th>Plataforma</th><th class="r">Ventas</th><th class="r">Facturado</th><th class="r">Media/reloj</th><th class="r">Días</th></tr>${rows.map(([k, r]) => `<tr><td>${esc(k)}</td><td class="r">${r.n}</td><td class="r">${tint(r.rev)}</td><td class="r ${cls(r.v)}">${eurSigned(r.v / r.n)}</td><td class="r">${r.days.length ? Math.round(r.days.reduce((a, b) => a + b, 0) / r.days.length) : '—'}</td></tr>`).join('')}`
      : `<tr><th>Plataforma</th><th class="r">Relojes</th><th class="r">Gastado</th><th class="r">Cerrados</th></tr>${rows.map(([k, r]) => `<tr><td>${esc(k)}</td><td class="r">${r.n}</td><td class="r">${tint(-r.spent)}</td><td class="r">${r.closed}</td></tr>`).join('')}`}</table>`;
  attachTips(el, $$('.hb', el), i => { const [k, r] = rows[i]; return `${k}: ${r.n} reloj${r.n === 1 ? '' : 'es'} · ${eurSigned(r.v)}`; });
}

function capitalForm(x) {
  const isNew = !x;
  x = x ? { ...x } : { id: uid(), date: today() };
  sheet(`
    <h2>${isNew ? 'Meter / sacar dinero' : 'Editar movimiento'}</h2>
    <form class="form">
      <label class="full">Tipo<select name="dir"><option value="in" ${num(x.amount) >= 0 ? 'selected' : ''}>Meto dinero de mi bolsillo</option><option value="out" ${num(x.amount) < 0 ? 'selected' : ''}>Saco dinero para mí</option></select></label>
      ${money('amount', 'Importe (€)', x.amount ? Math.abs(num(x.amount)) : '')}
      ${input('date', 'Fecha', x.date, 'type="date"')}
      ${input('concept', 'Concepto', x.concept, 'placeholder="Capital inicial, adelanto…"', true)}
      <div class="full">${buttons()}</div>
      ${isNew ? '' : '<button type="button" class="btn danger full" data-del>Borrar</button>'}
    </form>`,
    async d => {
      const a = Math.abs(num(d.amount)); if (!a) { toast('Pon un importe'); return false; }
      Object.assign(x, { amount: d.dir === 'out' ? -a : a, date: d.date, concept: d.concept });
      await save('capital', x); render();
    },
    (panel, close) => { const b = $('[data-del]', panel); if (b) b.onclick = async () => { if (confirm('¿Borrar?')) { await remove('capital', x.id); close(); render(); } }; });
}
function expenseForm(x) {
  const isNew = !x;
  x = x ? { ...x } : { id: uid(), date: today(), category: 'Herramientas' };
  sheet(`
    <h2>${isNew ? 'Gasto general' : 'Editar gasto'}</h2>
    <form class="form">
      <label>Categoría<select name="category">${EXPENSE_TYPES.map(t => `<option ${x.category === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      ${money('amount', 'Importe (€)', x.amount)}
      ${input('concept', 'Concepto', x.concept, 'placeholder="Abridor de tapas, aceite…"', true)}
      ${input('date', 'Fecha', x.date, 'type="date"', true)}
      <div class="full">${buttons()}</div>
      ${isNew ? '' : '<button type="button" class="btn danger full" data-del>Borrar</button>'}
    </form>`,
    async d => {
      if (!num(d.amount)) { toast('Pon un importe'); return false; }
      Object.assign(x, d, { amount: num(d.amount) });
      await save('expenses', x); render();
    },
    (panel, close) => { const b = $('[data-del]', panel); if (b) b.onclick = async () => { if (confirm('¿Borrar?')) { await remove('expenses', x.id); close(); render(); } }; });
}

// ───────────────────────── Ajustes y copias ─────────────────────────
function renderSettings() {
  const last = S.settings.lastExport;
  $('#view').innerHTML = `
    <div class="panel"><h2>Copia de seguridad</h2>
      <p class="small muted">Tus datos viven solo en este móvil. Guarda una copia (un archivo .json con todo, fotos incluidas) y súbela a Drive o pásala al ordenador. Con ese archivo puedes restaurarlo todo en otro dispositivo.</p>
      <p class="small">Última copia: <b>${last ? new Date(last).toLocaleString('es-ES') : 'nunca'}</b></p>
      <div class="btnrow"><button class="btn primary" data-act="export">Guardar copia</button><label class="btn" style="text-align:center">Restaurar copia<input type="file" id="imp" accept=".json,.txt,application/json,text/plain" hidden></label></div>
      <p class="small muted" id="storageInfo"></p>
    </div>
    <div class="panel"><h2>Aspecto</h2>
      <div class="seg" style="margin:0">${[['dark', 'Oscuro'], ['light', 'Claro'], ['auto', 'Como el móvil']].map(([k, l]) => `<button class="${S.settings.theme === k ? 'on' : ''}" data-theme-set="${k}">${l}</button>`).join('')}</div>
    </div>
    <div class="panel"><h2>Dinero de tu bolsillo</h2>
      <form class="form"><label class="check full"><input type="checkbox" id="autoCap" ${S.settings.autoCapital ? 'checked' : ''}> Aportar automáticamente lo que falte cuando no hay saldo</label></form>
      <p class="small muted">Si un reloj, un arreglo o un gasto cuesta más de lo que hay en la caja, la diferencia cuenta como dinero puesto de tu bolsillo, sin tener que apuntarlo. Si lo desactivas, tienes que apuntar tú las aportaciones y la caja puede quedar en negativo.</p>
    </div>
    <div class="panel"><h2>Valor de tu hora</h2>
      <form class="form" id="rateForm">${money('rate', 'Euros por hora', S.settings.hourlyRate)}<div style="display:flex;align-items:end"><button class="btn dark block">Guardar</button></div></form>
      <p class="small muted">Solo sirve para ver el «beneficio contando horas». No cambia el beneficio normal.</p>
    </div>
    <div class="panel"><h2>Aviso de relojes parados</h2>
      <form class="form" id="staleForm">${input('days', 'Avisar a los (días a la venta)', S.settings.staleDays, 'inputmode="numeric" placeholder="0"')}<div style="display:flex;align-items:end"><button class="btn dark block">Guardar</button></div></form>
      <p class="small muted">Vale para todos los que no tengan un plazo propio. Para poner otro a un reloj, usa «Cambiar precio o plazo» en su ficha. Con 0 no avisa.</p>
    </div>
    <div class="panel"><h2>Plataformas</h2>
      <p class="small muted">Las opciones del desplegable «Dónde lo compré / vendí». Una por línea. También puedes añadir una nueva desde el propio desplegable.</p>
      <form class="form" id="platForm"><label class="full"><textarea name="p" rows="6">${esc(S.settings.platforms.join('\n'))}</textarea></label><div class="full"><button class="btn dark block">Guardar</button></div></form>
    </div>
    <div class="panel"><h2>Cómo se calcula</h2><div class="small" style="line-height:1.55">
      <p><b>Invertido en un reloj</b> = compra + envío de compra (o su parte del lote) + todos sus gastos. La parte del lote queda fijada al cerrar el reloj.</p>
      <p><b>Beneficio de un reloj vendido</b> = precio de venta − comisión − envío que pagaste − invertido.</p>
      <p><b>Pendiente de cobro</b>: el beneficio cuenta desde el día de la venta, pero el dinero y la comisión no entran en la caja ni en el balance total hasta que marcas «Cobrado».</p>
      <p><b>Tareas</b>: su coste previsto es solo una estimación. No entra en las cuentas hasta que lo apuntas como gasto.</p>
      <p><b>Para piezas</b>: se da por cerrado y lo invertido cuenta como pérdida. <b>Devuelto</b>: el resultado es lo que te reembolsaron − lo invertido. Si te lo devuelve un comprador, se anula la venta y vuelve al stock.</p>
      <p><b>En propiedad</b>: te lo quedas, así que sale del stock y lo gastado resta del resultado desde ese día. Su valor real es el último precio de mercado que hayas apuntado y es solo informativo. Si lo vuelves a poner en stock o lo vendes, deja de contar como gasto y las cuentas se recalculan.</p>
      <p><b>Balance total</b> = todo lo cobrado − todo lo gastado, incluido lo que sigue en stock. Lo que pones de tu bolsillo no suma.</p>
      <p><b>Resultado</b> = suma de beneficios de los cerrados − relojes en propiedad − gastos generales. Es el de la cuenta de resultados: un reloj solo cuenta cuando sale del stock.</p>
      <p><b>Colores</b>: verde lo que suma y rojo lo que resta. Lo invertido en un reloj que sigue en stock sale sin color en el catálogo, porque aún no es ni ganancia ni pérdida.</p>
      <p><b>Cuentas</b>: siguen el esquema del Plan General de Contabilidad de pymes, por años naturales y a precio de coste. Son orientativas: no incluyen IVA, IRPF ni amortizaciones, y no sustituyen a los libros oficiales.</p>
      <p><b>Dinero aportado</b> = lo que apuntas a mano + lo que se aporta solo cuando un gasto deja la caja por debajo de cero (solo la parte que falta).</p>
      <p><b>Caja estimada</b> = dinero aportado + lo cobrado − todo lo gastado. <b>Patrimonio neto</b> = caja + stock a coste + ventas sin cobrar.</p>
    </div></div>
    <div class="panel"><h2>Zona peligrosa</h2><button class="btn danger block" data-act="wipe">Borrar todos los datos de este móvil</button></div>
    <p class="small muted" style="text-align:center">FeWatches · funciona sin internet</p>`;
  $('#rateForm').onsubmit = async e => { e.preventDefault(); S.settings.hourlyRate = num(e.target.rate.value); await saveSettings(); toast('Guardado'); };
  $('#staleForm').onsubmit = async e => { e.preventDefault(); S.settings.staleDays = Math.max(0, Math.round(num(e.target.days.value))); await saveSettings(); toast('Guardado'); renderSettings(); };
  $('#platForm').onsubmit = async e => { e.preventDefault(); S.settings.platforms = e.target.p.value.split('\n').map(s => s.trim()).filter(Boolean); await saveSettings(); toast('Guardado'); };
  $('#autoCap').onchange = async e => { S.settings.autoCapital = e.target.checked; await saveSettings(); toast(e.target.checked ? 'Aportación automática activada' : 'Aportación automática desactivada'); };
  $$('[data-theme-set]').forEach(b => b.onclick = async () => { S.settings.theme = b.dataset.themeSet; applyTheme(); await saveSettings(); renderSettings(); });
  $('#imp').onchange = e => e.target.files[0] && importData(e.target.files[0]);
  if (navigator.storage?.estimate) navigator.storage.estimate().then(s => { $('#storageInfo').textContent = `Espacio usado: ${(s.usage / 1048576).toFixed(1)} MB`; });
}
const blobToDataURL = b => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
async function exportData() {
  toast('Preparando copia…');
  const photos = await dbAll('photos');
  const out = { app: 'fewatches', version: 1, exportedAt: new Date().toISOString(),
    data: { watches: S.watches, entries: S.entries, lots: S.lots, expenses: S.expenses, capital: S.capital, settings: S.settings, timer: S.timer },
    photos: await Promise.all(photos.map(async p => ({ id: p.id, watchId: p.watchId, data: await blobToDataURL(p.blob) }))) };
  const json = JSON.stringify(out), name = `fewatches-copia-${today()}`;
  const asJson = new File([json], name + '.json', { type: 'application/json' });
  // Chrome no deja compartir .json, así que para enviarla va el mismo contenido como .txt
  const shareable = [asJson, new File([json], name + '.txt', { type: 'text/plain' })].find(f => navigator.canShare?.({ files: [f] }));
  const done = async () => { S.settings.lastExport = Date.now(); S.settings.dirtySince = null; await saveSettings(); toast('Copia guardada'); render(); };
  sheet(`
    <h2>Copia preparada</h2>
    <p class="muted">${S.watches.length} relojes y ${photos.length} fotos · ${(asJson.size / 1048576).toFixed(1).replace('.', ',')} MB</p>
    ${shareable ? `<button class="btn primary block" data-share>${ic('share')} Enviar a Drive, WhatsApp, correo…</button>` : ''}
    <button class="btn ${shareable ? '' : 'primary'} block" style="margin-top:8px" data-save>${ic('download')} Guardar en Descargas</button>
    <button class="btn block" style="margin-top:8px" data-close>Cancelar</button>`,
    null,
    (panel, close) => {
      if (shareable) $('[data-share]', panel).onclick = async () => {
        try { await navigator.share({ files: [shareable], title: name }); } catch (e) { if (e.name !== 'AbortError') toast('No se ha podido enviar. Prueba a guardarla en Descargas.'); return; }
        close(); await done();
      };
      $('[data-save]', panel).onclick = async () => {
        const a = document.createElement('a'); a.href = URL.createObjectURL(asJson); a.download = asJson.name;
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        close(); await done();
      };
    });
}
async function importData(file) {
  let j;
  try { j = JSON.parse(await file.text()); } catch { return toast('Ese archivo no es una copia válida'); }
  if (j.app !== 'fewatches' || !j.data) return toast('Ese archivo no es una copia de FeWatches');
  if (!confirm(`Copia del ${new Date(j.exportedAt).toLocaleString('es-ES')} con ${j.data.watches?.length || 0} relojes.\n\nSe sustituirán TODOS los datos de este móvil. ¿Seguir?`)) return;
  // Se comprueba y prepara todo antes de tocar los datos, y se escribe de una vez: o entra entero o no cambia nada
  try {
    const rows = {};
    for (const s of ['watches', 'entries', 'lots', 'expenses', 'capital']) {
      rows[s] = j.data[s] || [];
      if (!Array.isArray(rows[s]) || rows[s].some(o => !o || typeof o.id !== 'string')) throw new Error('Datos dañados en ' + s);
    }
    rows.photos = [];
    for (const p of j.photos || []) {
      if (typeof p?.id !== 'string' || !/^data:/.test(p.data)) throw new Error('Foto dañada');
      rows.photos.push({ id: p.id, watchId: p.watchId, blob: await (await fetch(p.data)).blob() });
    }
    rows.kv = [{ key: 'settings', value: { ...DEFAULT_SETTINGS, ...(j.data.settings || {}), lastExport: Date.now(), dirtySince: null } }];
    if (j.data.timer) rows.kv.push({ key: 'timer', value: j.data.timer });
    await new Promise((res, rej) => {
      const t = db.transaction(STORES, 'readwrite');
      t.oncomplete = res; t.onerror = t.onabort = () => rej(t.error);
      for (const s of STORES) { const st = t.objectStore(s); st.clear(); rows[s].forEach(o => st.put(o)); }
    });
  } catch (e) {
    console.error(e);
    return toast('La copia está dañada o no cabe. Tus datos siguen como estaban.');
  }
  clearDraft(); clearPriceDraft();
  photoURL.clear();
  await loadAll(); toast('Copia restaurada'); setTab('watches');
}
async function wipe() {
  if (!confirm('¿Borrar TODO? Haz antes una copia si la quieres conservar.')) return;
  if (prompt('Escribe BORRAR para confirmar') !== 'BORRAR') return;
  for (const s of STORES) await dbClear(s);
  clearDraft(); clearPriceDraft(); localStorage.removeItem(SHARE_KEY); photoURL.clear(); await loadAll(); toast('Datos borrados'); setTab('watches');
}

// ───────────────────────── Arranque ─────────────────────────
document.addEventListener('click', e => {
  const c24 = e.target.closest('[data-c24]');
  if (c24) localStorage.setItem(C24_FROM_KEY, JSON.stringify({ id: c24.dataset.c24, at: Date.now() }));
  const o = e.target.closest('[data-open]'); if (o && !e.target.closest('#detail')) return openWatch(o.dataset.open);
  const a = e.target.closest('[data-act]'); if (!a || e.target.closest('#detail') || e.target.closest('#sheet')) return;
  if (a.dataset.act === 'export') exportData();
  if (a.dataset.act === 'wipe') wipe();
  if (a.dataset.act === 'calc') calcForm();
});
$$('.tabs button').forEach(b => b.onclick = () => { if (openWatchId) { openWatchId = null; $('#detail').hidden = true; document.body.style.overflow = ''; } setTab(b.dataset.tab); });
$('#fab').onclick = () => tab === 'lots' ? lotForm() : watchForm(null, null, tab === 'owned' ? 'en_propiedad' : 'comprado');
// Botón «atrás» de Android cierra la ficha en lugar de salir de la app
window.addEventListener('popstate', () => { if (!$('#sheet').hidden) { requestCloseSheet(); history.pushState(null, ''); } else if (openWatchId) { closeWatch(); history.pushState(null, ''); } });

$$('.tabs button').forEach(b => { $('span', b).innerHTML = ic({ watches: 'watch', lots: 'box', owned: 'heart', finance: 'chart', settings: 'settings' }[b.dataset.tab]); });

// Reabre lo que se quedó a medias si Android cerró la app
async function resumeDrafts() {
  const draft = getDraft();
  if (draft && Date.now() - draft.at < 7 * 86400000) { watchForm(null, draft); toast('He recuperado el reloj que estabas editando'); return; }
  if (draft) clearDraft();
  const pd = getPriceDraft(), pw = pd && S.watches.find(w => w.id === pd.watchId);
  if (pw && Date.now() - pd.at < 7 * 86400000) { await openWatch(pw.id); priceForm(pw); toast('He recuperado el precio que estabas apuntando'); }
  else if (pd) clearPriceDraft();
}

(async function init() {
  db = await openDB();
  await loadAll();
  if (navigator.storage?.persist) navigator.storage.persist();
  takeShare();
  history.pushState(null, '');
  render();
  const share = readLocal(SHARE_KEY);
  if (share) shareForm(share, resumeDrafts); else await resumeDrafts();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

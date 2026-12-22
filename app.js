'use strict';
/* FeWatches: gestión de compra, arreglo y venta de relojes.
   Todo se guarda en el propio móvil (IndexedDB). Copia de seguridad en un archivo .json. */

// ───────────────────────── Constantes ─────────────────────────
const STATUSES = {
  comprado:       { label: 'Comprado',       open: true },
  en_reparacion:  { label: 'En reparación',  open: true },
  a_la_venta:     { label: 'A la venta',     open: true },
  vendido:        { label: 'Vendido',        open: false },
  devuelto:       { label: 'Devuelto',       open: false },
  para_piezas:    { label: 'Para piezas',    open: false },
};
const COST_TYPES = {
  reparacion: { label: 'Reparación / repuesto', ico: '🔧' },
  cristal:    { label: 'Cristal',               ico: '🔍' },
  relojero:   { label: 'Servicio de relojero',  ico: '👨‍🔧' },
  pila:       { label: 'Pila / junta',          ico: '🔋' },
  correa:     { label: 'Correa / armis',        ico: '⛓️' },
  pulido:     { label: 'Pulido / limpieza',     ico: '✨' },
  envio:      { label: 'Envío',                 ico: '📮' },
  comision:   { label: 'Comisión plataforma',   ico: '🏷️' },
  otro:       { label: 'Otro',                  ico: '➕' },
};
const EXPENSE_TYPES = ['Herramientas', 'Consumibles', 'Suscripciones', 'Material de envío', 'Otro'];
const DEFAULT_SETTINGS = {
  hourlyRate: 10,
  platforms: ['Wallapop', 'Vinted', 'eBay', 'Chrono24', 'Todocoleccion', 'Milanuncios', 'Mercadillo', 'Particular', 'Tienda', 'Otro'],
  conditions: ['Nuevo', 'Como nuevo', 'Muy bueno', 'Bueno', 'Aceptable', 'Para revisar', 'No funciona', 'Para piezas'],
  autoCapital: true,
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
    t.onerror = () => rej(t.error);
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
}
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
async function saveSettings() { await dbPut('kv', { key: 'settings', value: S.settings }); }
async function saveTimer() { S.timer ? await dbPut('kv', { key: 'timer', value: S.timer }) : await dbDel('kv', 'timer'); }
function markDirty() { if (!S.settings.dirtySince) { S.settings.dirtySince = Date.now(); saveSettings(); } }

// ───────────────────────── Utilidades ─────────────────────────
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
const numOrNull = v => (v === '' || v == null) ? null : num(v);
const fmtEUR = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 2 });
const eur = v => fmtEUR.format(Math.round((v || 0) * 100) / 100);
const neg0 = v => (v > 0.005 ? '−' : '') + eur(v);
const eurSigned = v => (v > 0 ? '+' : '') + eur(v);
const cls = v => v > 0.005 ? 'pos' : v < -0.005 ? 'neg' : '';
const today = () => new Date().toISOString().slice(0, 10);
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
function calc(w) {
  let buy;
  const lot = w.lotId && S.lots.find(l => l.id === w.lotId);
  if (lot) buy = lotCost(lot) / Math.max(1, watchesInLot(lot.id).length);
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
  const closed = !STATUSES[w.status]?.open;
  const profit = income - total;
  const labor = hours * num(S.settings.hourlyRate);
  const days = (w.status === 'vendido' && w.purchaseDate && w.saleDate)
    ? Math.round((new Date(w.saleDate) - new Date(w.purchaseDate)) / 86400000) : null;
  const target = num(w.targetPrice);
  return { buy, extra, total, hours, saleCosts, income, closed, profit, labor, profitLabor: profit - labor,
           roi: total > 0 ? profit / total : NaN, days, target, potential: target ? target - total : null, lot, costs, times };
}
// Recorre todos los movimientos de dinero por fecha. Cuando un gasto deja la caja en negativo,
// lo que falta se cuenta como aportado de tu bolsillo (solo la diferencia, nunca el precio entero).
function dayOf(d, ts) { return d || (ts ? new Date(ts).toISOString().slice(0, 10) : '0000-00-00'); }
function autoCapital() {
  if (!S.settings.autoCapital) return [];
  const ev = [];
  S.capital.forEach(x => ev.push({ date: dayOf(x.date), o: 0, v: num(x.amount) }));
  S.watches.forEach(w => {
    const name = watchName(w);
    if (!w.lotId) ev.push({ date: dayOf(w.purchaseDate, w.createdAt), o: 2, v: -(num(w.purchasePrice) + num(w.purchaseShipping)), label: 'Compra de ' + name });
    if (w.status === 'vendido') ev.push({ date: dayOf(w.saleDate, w.updatedAt), o: 1, v: num(w.salePrice) - num(w.saleCommission) - num(w.saleShipping) });
    if (w.status === 'devuelto') ev.push({ date: dayOf(w.refundDate, w.updatedAt), o: 1, v: num(w.refundAmount) });
  });
  S.lots.forEach(l => ev.push({ date: dayOf(l.date, l.createdAt), o: 2, v: -lotCost(l), label: 'Compra del lote ' + (l.name || '') }));
  S.entries.filter(e => e.kind === 'cost').forEach(e => {
    const w = S.watches.find(x => x.id === e.watchId);
    ev.push({ date: dayOf(e.date, e.updatedAt), o: 2, v: -num(e.amount), label: (e.concept || COST_TYPES[e.type]?.label || 'Gasto') + (w ? ' · ' + watchName(w) : '') });
  });
  S.expenses.forEach(x => ev.push({ date: dayOf(x.date, x.updatedAt), o: 2, v: -num(x.amount), label: 'Gasto general: ' + (x.concept || x.category || '') }));
  // Mismo día: primero aportaciones, luego cobros, luego gastos
  ev.sort((a, b) => a.date.localeCompare(b.date) || a.o - b.o);
  let bal = 0;
  const auto = [];
  for (const e of ev) {
    bal += e.v;
    if (bal < -0.005) { auto.push({ date: e.date, amount: -bal, label: e.label || 'Retirada' }); bal = 0; }
  }
  return auto;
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
  const open = all.filter(x => !x.c.closed);
  const realized = closed.reduce((a, x) => a + x.c.profit, 0);
  const stockCost = open.reduce((a, x) => a + x.c.total, 0);
  const stockTarget = open.reduce((a, x) => a + (x.c.target || x.c.total), 0);
  const emptyLots = S.lots.filter(l => !watchesInLot(l.id).length).reduce((a, l) => a + lotCost(l), 0);
  const cash = capitalIn + income - purchases - extras - general;
  const net = realized - general;
  const hours = all.reduce((a, x) => a + x.c.hours, 0);
  return { all, capitalIn, capitalManual, capitalAuto, auto, general, purchases, extras, income, grossSales, saleCosts, realized, net, stockCost: stockCost + emptyLots,
           stockTarget: stockTarget + emptyLots, cash, hours, closed, open,
           winners: closed.filter(x => x.c.profit > 0.005).length, losers: closed.filter(x => x.c.profit < -0.005).length };
}

// ───────────────────────── Navegación ─────────────────────────
let tab = 'watches';
const ui = { filter: 'activos', q: '', finTab: 'venta', sort: 'reciente' };
function setTab(t) {
  tab = t;
  $$('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
  render();
  window.scrollTo(0, 0);
}
function render() {
  const titles = { watches: 'Mis relojes', lots: 'Lotes', finance: 'Finanzas', settings: 'Ajustes' };
  $('#title').textContent = titles[tab];
  $('#fab').hidden = !(tab === 'watches' || tab === 'lots');
  $('#topActions').innerHTML = '';
  ({ watches: renderWatches, lots: renderLots, finance: renderFinance, settings: renderSettings })[tab]();
  renderTimerBar();
}

// ───────────────────────── Catálogo ─────────────────────────
function backupBanner() {
  const last = S.settings.lastExport, dirty = S.settings.dirtySince;
  if (!S.watches.length || !dirty) return '';
  const days = last ? Math.floor((Date.now() - last) / 86400000) : null;
  if (last && days < 7) return '';
  return `<div class="banner">💾 ${last ? `Tu última copia es de hace ${days} días.` : 'Aún no has hecho ninguna copia de seguridad.'}<button data-act="export">Copiar ahora</button></div>`;
}
function renderWatches() {
  const counts = {};
  S.watches.forEach(w => counts[w.status] = (counts[w.status] || 0) + 1);
  const openCount = S.watches.filter(w => STATUSES[w.status]?.open).length;
  const filters = [['activos', `En stock (${openCount})`], ['todos', `Todos (${S.watches.length})`],
    ...Object.entries(STATUSES).map(([k, v]) => [k, `${v.label} (${counts[k] || 0})`])];
  const q = ui.q.trim().toLowerCase();
  let list = S.watches.filter(w => ui.filter === 'todos' ? true : ui.filter === 'activos' ? STATUSES[w.status]?.open : w.status === ui.filter);
  if (q) list = list.filter(w => [w.brand, w.model, w.reference, w.serial, w.caliber, w.notes, w.purchasePlatform, w.salePlatform].join(' ').toLowerCase().includes(q));
  const sorters = {
    reciente: (a, b) => (b.purchaseDate || '').localeCompare(a.purchaseDate || '') || b.createdAt - a.createdAt,
    marca: (a, b) => watchName(a).localeCompare(watchName(b)),
    beneficio: (a, b) => calc(b).profit - calc(a).profit,
    coste: (a, b) => calc(b).total - calc(a).total,
  };
  list.sort(sorters[ui.sort]);
  $('#view').innerHTML = `
    ${backupBanner()}
    <div class="search">
      <input id="q" type="search" placeholder="Buscar marca, modelo, referencia…" value="${esc(ui.q)}">
      <select id="sort" class="chip" style="padding:8px">
        ${[['reciente', 'Recientes'], ['marca', 'Marca'], ['beneficio', 'Beneficio'], ['coste', 'Coste']].map(([k, l]) => `<option value="${k}" ${ui.sort === k ? 'selected' : ''}>${l}</option>`).join('')}
      </select>
    </div>
    <div class="chips">${filters.map(([k, l]) => `<button class="chip ${ui.filter === k ? 'on' : ''}" data-filter="${k}">${l}</button>`).join('')}</div>
    ${list.length ? `<div class="grid">${list.map(cardHTML).join('')}</div>`
      : `<div class="empty"><div class="big">⌚</div>${S.watches.length ? 'No hay relojes con este filtro.' : 'Aún no tienes relojes.<br>Pulsa <b>+</b> para añadir el primero.'}</div>`}`;
  fillPhotos($('#view'));
  const qi = $('#q');
  qi.oninput = () => { ui.q = qi.value; const pos = qi.selectionStart; renderWatches(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); };
  $('#sort').onchange = e => { ui.sort = e.target.value; renderWatches(); };
  $$('[data-filter]').forEach(b => b.onclick = () => { ui.filter = b.dataset.filter; renderWatches(); });
}
function cardHTML(w) {
  const c = calc(w);
  let price, sub;
  if (w.status === 'vendido') { price = `<span class="${cls(c.profit)}">${eurSigned(c.profit)}</span>`; sub = `Vendido en ${eur(num(w.salePrice))}`; }
  else if (!c.closed) { price = eur(c.total); sub = c.target ? `Objetivo ${eur(c.target)}` : 'Coste total'; }
  else { price = `<span class="${cls(c.profit)}">${eurSigned(c.profit)}</span>`; sub = STATUSES[w.status].label; }
  return `<div class="card" data-open="${w.id}">
    <div class="ph" ${w.photos?.length ? `data-photo="${w.coverId || w.photos[0]}"` : ''}>⌚</div>
    <span class="badge st-${w.status}">${STATUSES[w.status]?.label || w.status}</span>
    ${c.lot ? `<span class="lotflag" title="Lote">📦</span>` : ''}
    <div class="body">
      <div class="price num">${price}</div>
      <div class="name">${esc(watchName(w))}</div>
      <div class="meta"><span>${esc(sub)}</span>${c.hours > 0.01 ? `<span>⏱ ${c.hours.toFixed(1)} h</span>` : ''}</div>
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
  if (w.purchaseDate || c.buy) events.push({ date: w.purchaseDate || '', ico: '🛒', t: c.lot ? `Compra en lote «${esc(c.lot.name)}»` : 'Compra', s: [w.purchasePlatform, w.seller].filter(Boolean).map(esc).join(' · '), v: -c.buy });
  c.costs.forEach(e => events.push({ id: e.id, date: e.date || '', ico: COST_TYPES[e.type]?.ico || '➕', t: esc(e.concept || COST_TYPES[e.type]?.label || 'Gasto'), s: COST_TYPES[e.type]?.label + (e.note ? ' · ' + esc(e.note) : ''), v: -num(e.amount) }));
  c.times.forEach(e => events.push({ id: e.id, date: e.date || '', ico: '⏱', t: fmtHours(num(e.minutes) / 60) + ' de trabajo', s: esc(e.note || ''), v: null }));
  (w.history || []).forEach(h => events.push({ date: h.date, ico: '🔁', t: `Estado: ${STATUSES[h.status]?.label || h.status}`, s: esc(h.note || ''), v: null }));
  if (w.status === 'vendido') events.push({ date: w.saleDate || '', ico: '💶', t: 'Venta', s: [w.salePlatform, w.buyer].filter(Boolean).map(esc).join(' · '), v: num(w.salePrice) - c.saleCosts });
  if (w.status === 'devuelto' && w.refundAmount) events.push({ date: w.refundDate || '', ico: '↩️', t: 'Reembolso', s: '', v: num(w.refundAmount) });
  events.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const spec = (l, v) => v ? `<div><small>${l}</small>${esc(v)}</div>` : '';
  const headPrice = c.closed
    ? `<span class="${cls(c.profit)}">${eurSigned(c.profit)}</span>`
    : `${eur(c.total)} <span class="muted small" style="font-weight:400">invertido</span>`;
  d.innerHTML = `
    <div class="dtop"><button data-act="close">← Volver</button><button data-act="edit">✏️ Editar</button></div>
    <div id="dtimer"></div>
    <div class="gallery">${w.photos?.length ? w.photos.map(p => `<img data-img="${p}" alt="">`).join('') : `<div class="noimg">⌚<small>Sin fotos · pulsa Editar para añadir</small></div>`}</div>
    <div class="dhead">
      <span class="badge st-${w.status}">${STATUSES[w.status]?.label}</span>
      ${c.lot ? `<span class="badge">📦 ${esc(c.lot.name)}</span>` : ''}
      <div class="bigprice num" style="margin-top:6px">${headPrice}</div>
      <div class="title">${esc(watchName(w))}${w.reference ? ` <span class="muted">· ${esc(w.reference)}</span>` : ''}</div>
    </div>
    <div class="dbody">
      <div class="actions">
        <button data-act="cost"><span>➕</span>Gasto</button>
        <button data-act="timer"><span>⏱</span>${S.timer?.watchId === w.id ? 'Parar' : 'Cronómetro'}</button>
        <button data-act="status"><span>🔁</span>Estado</button>
        <button data-act="sell"><span>💶</span>${w.status === 'vendido' ? 'Venta' : 'Vender'}</button>
      </div>
      <div class="panel">
        <h2>Números</h2>
        <div class="rows">
          <div class="row"><span>${c.lot ? `Compra (parte del lote: ${eur(lotCost(c.lot))} ÷ ${watchesInLot(c.lot.id).length})` : 'Compra' + (num(w.purchaseShipping) ? ' + envío' : '')}</span><span class="num">${eur(c.buy)}</span></div>
          <div class="row"><span>Gastos y arreglos (${c.costs.length})</span><span class="num">${eur(c.extra)}</span></div>
          <div class="row total"><span>Total invertido</span><span class="num">${eur(c.total)}</span></div>
          ${w.status === 'vendido' ? `
            <div class="row"><span>Precio de venta</span><span class="num">${eur(num(w.salePrice))}</span></div>
            ${c.saleCosts ? `<div class="row"><span>Comisión y envío de la venta</span><span class="num">${neg0(c.saleCosts)}</span></div>` : ''}
            <div class="row total"><span>Beneficio</span><span class="num ${cls(c.profit)}">${eurSigned(c.profit)} · ${pct(c.roi)}</span></div>`
          : w.status === 'devuelto' ? `
            <div class="row"><span>Reembolso recibido</span><span class="num">${eur(c.income)}</span></div>
            <div class="row total"><span>Resultado</span><span class="num ${cls(c.profit)}">${eurSigned(c.profit)}</span></div>`
          : w.status === 'para_piezas' ? `
            <div class="row total"><span>Pérdida (usado como donante)</span><span class="num neg">${eurSigned(c.profit)}</span></div>`
          : `
            ${w.listedPrice ? `<div class="row"><span>Publicado en ${esc(w.listedPlatform || '')}</span><span class="num">${eur(num(w.listedPrice))}</span></div>` : ''}
            ${c.target ? `<div class="row"><span>Precio objetivo</span><span class="num">${eur(c.target)}</span></div>
            <div class="row"><span>Beneficio si se vende al objetivo</span><span class="num ${cls(c.potential)}">${eurSigned(c.potential)}</span></div>` : ''}`}
          <div class="row"><span>Horas de trabajo</span><span class="num">${fmtHours(c.hours)}</span></div>
          ${c.hours > 0.01 ? `<div class="row"><span>Horas valoradas a ${eur(num(S.settings.hourlyRate))}/h</span><span class="num">${eur(c.labor)}</span></div>
            ${c.closed ? `<div class="row"><span>Beneficio contando horas</span><span class="num ${cls(c.profitLabor)}">${eurSigned(c.profitLabor)}</span></div>
            <div class="row"><span>Ganado por hora</span><span class="num">${eur(c.profit / c.hours)}/h</span></div>` : ''}` : ''}
          ${c.days != null ? `<div class="row"><span>Días hasta vender</span><span class="num">${c.days}</span></div>` : ''}
        </div>
      </div>
      <div class="panel">
        <h2>Ficha</h2>
        <div class="specs">
          ${spec('Marca', w.brand)}${spec('Modelo', w.model)}${spec('Referencia', w.reference)}${spec('Nº de serie', w.serial)}
          ${spec('Año', w.year)}${spec('Calibre', w.caliber)}${spec('Movimiento', w.movement)}${spec('Estado físico', w.condition)}
          ${spec('Diámetro', w.size)}${spec('Material', w.material)}
          <div><small>Caja / papeles</small>${w.box ? '✅ Caja' : '— Sin caja'} · ${w.papers ? '✅ Papeles' : '— Sin papeles'}</div>
          ${spec('Comprado en', w.purchasePlatform)}${spec('Fecha de compra', fmtDate(w.purchaseDate))}
          ${spec('Vendedor', w.seller)}${w.status === 'vendido' ? spec('Vendido en', w.salePlatform) + spec('Fecha de venta', fmtDate(w.saleDate)) + spec('Comprador', w.buyer) : ''}
        </div>
        ${w.notes ? `<h3>Notas</h3><div style="white-space:pre-wrap">${esc(w.notes)}</div>` : ''}
      </div>
      <div class="panel">
        <h2>Historial</h2>
        <div class="timeline">${events.length ? events.map(e => `
          <div class="ev"><div class="ico">${e.ico}</div>
            <div class="grow"><div>${e.t}</div><div class="small muted">${fmtDate(e.date)}${e.s ? ' · ' + e.s : ''}</div></div>
            ${e.v != null ? `<div class="num ${cls(e.v)}">${eurSigned(e.v)}</div>` : ''}
            ${e.id ? `<button class="del" data-del-entry="${e.id}" aria-label="Borrar">✕</button>` : ''}
          </div>`).join('') : '<div class="muted">Sin movimientos todavía.</div>'}
        </div>
      </div>
      <button class="btn danger block" data-act="delete">Borrar este reloj</button>
    </div>`;
  for (const img of $$('[data-img]', d)) { const u = await getPhotoURL(img.dataset.img); if (u) img.src = u; }
  renderTimerBar();
  d.onclick = async e => {
    const b = e.target.closest('[data-act],[data-del-entry]');
    if (!b) return;
    if (b.dataset.delEntry) {
      if (confirm('¿Borrar este movimiento?')) { await remove('entries', b.dataset.delEntry); openWatch(id); }
      return;
    }
    const act = b.dataset.act;
    if (act === 'close') closeWatch();
    if (act === 'edit') watchForm(w);
    if (act === 'cost') costForm(w);
    if (act === 'timer') timerSheet(w);
    if (act === 'status') statusForm(w);
    if (act === 'sell') sellForm(w);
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
  currentSheet = { close, guard: opts.guard };
  $('.sheet-backdrop', sh).onclick = requestCloseSheet;
  $$('[data-close]', panel).forEach(b => b.onclick = requestCloseSheet);
  wirePickers(panel);
  const form = $('form', panel);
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
const platformList = () => '';
// Desplegables con la opción de añadir uno nuevo (las listas se guardan en Ajustes)
function pickerOptions(list) {
  if (list === 'platforms') {
    const used = S.watches.flatMap(w => [w.purchasePlatform, w.salePlatform, w.listedPlatform]).concat(S.lots.map(l => l.platform));
    return [...new Set([...S.settings.platforms, ...used.filter(Boolean)])];
  }
  return [...new Set([...S.settings.conditions, ...S.watches.map(w => w.condition).filter(Boolean)])];
}
function picker(name, label, value, list, full = false) {
  const opts = pickerOptions(list);
  if (value && !opts.includes(value)) opts.push(value);
  return `<label class="${full ? 'full' : ''}">${label}<select name="${name}" data-list="${list}">
    <option value="">—</option>${opts.map(o => `<option ${o === value ? 'selected' : ''}>${esc(o)}</option>`).join('')}
    <option value="__new">➕ Añadir otro…</option></select></label>`;
}
const platformSel = (name, label, value, full) => picker(name, label, value, 'platforms', full);
function wirePickers(root) {
  root.addEventListener('focusin', e => { if (e.target.matches && e.target.matches('select[data-list]')) e.target.dataset.prev = e.target.value; });
  root.addEventListener('change', async e => {
    const sel = e.target;
    if (!sel.matches || !sel.matches('select[data-list]') || sel.value !== '__new') return;
    const list = sel.dataset.list;
    const v = (prompt(list === 'platforms' ? 'Nombre del sitio (p. ej. Wallapop):' : 'Nuevo estado físico:') || '').trim();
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
const money = (name, label, v, full) => input(name, label, v, 'inputmode="decimal" placeholder="0"', full);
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

function watchForm(w, draft) {
  const isNew = draft ? draft.isNew : !w;
  if (draft) w = draft.w;
  else w = w ? structuredClone(w) : { id: uid(), createdAt: Date.now(), status: 'comprado', purchaseDate: today(), photos: [], history: [] };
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
          <label class="btn" style="text-align:center">📷 Hacer foto<input type="file" accept="image/*" capture="environment" data-cam hidden></label>
          <label class="btn" style="text-align:center">🖼️ Galería<input type="file" accept="image/*" multiple data-gal hidden></label>
        </div></div>
      ${input('brand', 'Marca', w.brand, 'list="brands" placeholder="Seiko, Omega…"')}
      ${input('model', 'Modelo', w.model, 'placeholder="Seamaster, 5…"')}
      ${input('reference', 'Referencia', w.reference)}
      ${input('serial', 'Nº de serie', w.serial)}
      ${input('year', 'Año', w.year, 'inputmode="numeric" placeholder="aprox."')}
      ${input('caliber', 'Calibre', w.caliber)}
      <label>Movimiento<select name="movement">${['', 'Automático', 'Manual', 'Cuarzo', 'Mecacuarzo', 'Otro'].map(m => `<option ${w.movement === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
      ${picker('condition', 'Estado físico', w.condition, 'conditions')}
      ${input('size', 'Diámetro', w.size, 'placeholder="38 mm"')}
      ${input('material', 'Material', w.material, 'placeholder="Acero, chapado…"')}
      <label class="check"><input type="checkbox" name="box" ${w.box ? 'checked' : ''}> Trae caja</label>
      <label class="check"><input type="checkbox" name="papers" ${w.papers ? 'checked' : ''}> Trae papeles</label>
      <div class="sep">Compra</div>
      <label class="full">Lote<select name="lotId"><option value="">— Compra individual —</option>${lotOpts}</select></label>
      <div class="hint">Si es de un lote, el coste del lote se reparte a partes iguales y el precio de compra de aquí se ignora.</div>
      ${money('purchasePrice', 'Precio de compra (€)', w.purchasePrice)}
      ${money('purchaseShipping', 'Envío de la compra (€)', w.purchaseShipping)}
      ${input('purchaseDate', 'Fecha de compra', w.purchaseDate, 'type="date"')}
      ${platformSel('purchasePlatform', 'Dónde lo compré', w.purchasePlatform)}
      ${input('seller', 'Vendedor (opcional)', w.seller, '', true)}
      <div class="sep">Venta</div>
      ${money('targetPrice', 'Precio objetivo (€)', w.targetPrice)}
      <label>Estado<select name="status">${Object.entries(STATUSES).map(([k, v]) => `<option value="${k}" ${w.status === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></label>
      <label class="full">Notas<textarea name="notes" placeholder="Qué le pasa, qué le he hecho, ideas…">${esc(w.notes || '')}</textarea></label>
      <datalist id="brands">${[...new Set(S.watches.map(x => x.brand).filter(Boolean))].map(b => `<option value="${esc(b)}">`).join('')}</datalist>
      <div class="full">${buttons(isNew ? 'Añadir reloj' : 'Guardar')}</div>
    </form>`,
    async () => {
      const data = readForm(formEl);
      const before = S.watches.find(x => x.id === w.id);
      const prevStatus = before ? before.status : w.status;
      Object.assign(w, data, { lotId: data.lotId || null });
      for (const old of (before?.photos || [])) if (!photos.includes(old)) { await dbDel('photos', old); photoURL.delete(old); }
      for (const id of newIds) if (!photos.includes(id)) { await dbDel('photos', id); photoURL.delete(id); }
      w.photos = photos; w.coverId = photos.includes(cover) ? cover : photos[0] || null;
      if (!isNew && prevStatus !== w.status) (w.history ||= []).push({ date: today(), status: w.status });
      await save('watches', w);
      clearDraft();
      toast(isNew ? 'Reloj añadido' : 'Guardado');
      if (isNew) { render(); openWatch(w.id); } else refresh();
    },
    panel => {
      formEl = $('form', panel);
      formEl.addEventListener('input', saveDraft);
      formEl.addEventListener('change', saveDraft);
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

function costForm(w, entry) {
  const e = entry || { id: uid(), watchId: w.id, kind: 'cost', date: today(), type: 'reparacion' };
  sheet(`
    <h2>Añadir gasto · ${esc(watchName(w))}</h2>
    <form class="form">
      <label class="full">Tipo<select name="type">${Object.entries(COST_TYPES).map(([k, v]) => `<option value="${k}" ${e.type === k ? 'selected' : ''}>${v.ico} ${v.label}</option>`).join('')}</select></label>
      ${input('concept', 'Concepto', e.concept, 'placeholder="Cristal mineral 30 mm, corona…"', true)}
      ${money('amount', 'Importe (€)', e.amount)}
      ${input('date', 'Fecha', e.date, 'type="date"')}
      ${input('note', 'Nota (opcional)', e.note, 'placeholder="Proveedor, relojero…"', true)}
      <div class="hint">Las piezas sacadas de un reloj donante no hace falta apuntarlas aquí: el donante pasa a «Para piezas» y su coste cuenta como pérdida.</div>
      <div class="full">${buttons('Añadir')}</div>
    </form>`,
    async d => {
      if (!num(d.amount)) { toast('Pon un importe'); return false; }
      Object.assign(e, d, { amount: num(d.amount) });
      await save('entries', e);
      toast('Gasto añadido'); refresh();
    });
}

function timeForm(w) {
  sheet(`
    <h2>Apuntar horas a mano</h2>
    <form class="form">
      ${input('h', 'Horas', '', 'inputmode="numeric" placeholder="0"')}
      ${input('m', 'Minutos', '', 'inputmode="numeric" placeholder="0"')}
      ${input('date', 'Fecha', today(), 'type="date"', true)}
      ${input('note', 'Qué hiciste (opcional)', '', 'placeholder="Desmontar, limpiar, ajustar…"', true)}
      <div class="full">${buttons('Añadir')}</div>
    </form>`,
    async d => {
      const minutes = num(d.h) * 60 + num(d.m);
      if (!minutes) { toast('Pon algo de tiempo'); return false; }
      await save('entries', { id: uid(), watchId: w.id, kind: 'time', minutes, date: d.date, note: d.note });
      toast('Horas añadidas'); refresh();
    });
}

function timerSheet(w) {
  if (S.timer && S.timer.watchId === w.id) return stopTimer();
  sheet(`
    <h2>⏱ Tiempo de trabajo</h2>
    <p class="muted">${esc(watchName(w))}</p>
    ${S.timer ? `<p class="banner">Ya hay un cronómetro en marcha con otro reloj. Si empiezas aquí, se parará y guardará el otro.</p>` : ''}
    <div class="btnrow">
      <button class="btn primary" data-start>▶ Empezar cronómetro</button>
      <button class="btn" data-manual>✍️ Apuntar a mano</button>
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
    b.innerHTML = `<span>⏱</span><span class="grow">${esc(w ? watchName(w) : 'Reloj')}</span><b>${fmtClock(Date.now() - S.timer.start)}</b><button data-stop>Parar</button>`;
    $('[data-stop]', b).onclick = () => stopTimer();
  });
  draw();
  timerTick = setInterval(() => bars.forEach(b => { const x = $('b', b); if (x) x.textContent = fmtClock(Date.now() - S.timer.start); }), 1000);
}

function statusForm(w) {
  sheet(`
    <h2>Cambiar estado</h2>
    <form class="form">
      <label class="full">Nuevo estado<select name="status" id="stSel">${Object.entries(STATUSES).map(([k, v]) => `<option value="${k}" ${w.status === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></label>
      <div class="full" id="stExtra"></div>
      ${input('date', 'Fecha', today(), 'type="date"')}
      ${input('note', 'Nota (opcional)', '')}
      ${platformList()}
      <div class="full">${buttons()}</div>
    </form>`,
    async d => {
      if (d.status === 'vendido') { setTimeout(() => sellForm(w), 50); return; }
      const prev = w.status;
      w.status = d.status;
      if (d.status === 'a_la_venta') Object.assign(w, { listedPrice: d.listedPrice, listedPlatform: d.listedPlatform, listedDate: d.date });
      if (d.status === 'devuelto') Object.assign(w, { refundAmount: d.refundAmount, refundDate: d.date });
      if (prev !== d.status || d.note) (w.history ||= []).push({ date: d.date, status: d.status, note: d.note });
      await save('watches', w); toast('Estado actualizado'); refresh();
    },
    panel => {
      const sel = $('#stSel', panel), ex = $('#stExtra', panel);
      const draw = () => {
        ex.innerHTML = sel.value === 'a_la_venta' ? `<div class="form">${money('listedPrice', 'Precio publicado (€)', w.listedPrice || w.targetPrice)}${platformSel('listedPlatform', 'Plataforma', w.listedPlatform)}</div>`
          : sel.value === 'devuelto' ? `<div class="form">${money('refundAmount', 'Dinero que me devolvieron (€)', w.refundAmount, true)}<div class="hint">Para cuando devuelves un reloj a quien te lo vendió.</div></div>`
          : sel.value === 'para_piezas' ? `<div class="hint">Se da por cerrado y su coste cuenta como pérdida (lo usas de donante).</div>`
          : sel.value === 'vendido' ? `<div class="hint">Al guardar se abre el formulario de venta.</div>` : '';
      };
      sel.onchange = draw; draw();
    });
}

function sellForm(w) {
  const c = calc(w);
  sheet(`
    <h2>💶 Venta · ${esc(watchName(w))}</h2>
    <form class="form">
      ${money('salePrice', 'Precio de venta (€)', w.salePrice || w.listedPrice || '')}
      ${input('saleDate', 'Fecha de venta', w.saleDate || today(), 'type="date"')}
      ${platformSel('salePlatform', 'Dónde lo vendí', w.salePlatform || w.listedPlatform)}
      ${input('buyer', 'Comprador (opcional)', w.buyer)}
      ${money('saleCommission', 'Comisión de la plataforma (€)', w.saleCommission)}
      ${money('saleShipping', 'Envío que pagué yo (€)', w.saleShipping)}
      <div class="full panel" style="margin:4px 0 0" id="preview"></div>
      ${platformList()}
      <div class="full">${buttons('Guardar venta')}</div>
    </form>`,
    async d => {
      if (!num(d.salePrice)) { toast('Pon el precio de venta'); return false; }
      if (w.status !== 'vendido') (w.history ||= []).push({ date: d.saleDate, status: 'vendido' });
      Object.assign(w, d, { status: 'vendido' });
      await save('watches', w); toast('¡Venta guardada!'); refresh();
    },
    panel => {
      const f = $('form', panel), pv = $('#preview', panel);
      const upd = () => {
        const net = num(f.salePrice.value) - num(f.saleCommission.value) - num(f.saleShipping.value);
        const p = net - c.total;
        pv.innerHTML = `<div class="rows"><div class="row"><span>Invertido</span><span class="num">${eur(c.total)}</span></div>
          <div class="row"><span>Cobras neto</span><span class="num">${eur(net)}</span></div>
          <div class="row total"><span>Beneficio</span><span class="num ${cls(p)}">${eurSigned(p)}</span></div></div>`;
      };
      f.oninput = upd; upd();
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
        <div><h2 style="margin:0">📦 ${esc(l.name)}</h2><div class="small muted">${fmtDate(l.date)}${l.platform ? ' · ' + esc(l.platform) : ''}</div></div>
        <button class="icon-btn" data-edit-lot="${l.id}">✏️</button>
      </div>
      <div class="rows" style="margin-top:8px">
        <div class="row"><span>Coste del lote</span><span class="num">${eur(lotCost(l))}</span></div>
        <div class="row"><span>Por reloj (${ws.length})</span><span class="num">${ws.length ? eur(lotCost(l) / ws.length) : '—'}</span></div>
        <div class="row"><span>Resultado de los cerrados (${closed.length}/${ws.length})</span><span class="num ${cls(res)}">${closed.length ? eurSigned(res) : '—'}</span></div>
      </div>
      <div class="list">${ws.map(w => { const c = calc(w); return `<div class="item" data-open="${w.id}" style="cursor:pointer">
        <div class="thumb" ${w.photos?.length ? `data-photo="${w.coverId || w.photos[0]}"` : ''}>⌚</div>
        <div class="grow"><div class="t">${esc(watchName(w))}</div><span class="badge st-${w.status}">${STATUSES[w.status].label}</span></div>
        <div class="num ${c.closed ? cls(c.profit) : ''}">${c.closed ? eurSigned(c.profit) : eur(c.total)}</div></div>`; }).join('') || '<div class="muted small" style="padding-top:8px">Sin relojes. Añade relojes y elige este lote en su ficha.</div>'}</div>
    </div>`;
  }).join('') : `<div class="empty"><div class="big">📦</div>Un lote es una carpeta: pones lo que te costó y los relojes que venían dentro, y el coste se reparte a partes iguales.<br><br>Pulsa <b>+</b> para crear uno.</div>`;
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
      ${platformList()}
      <div class="full">${buttons()}</div>
      ${isNew ? '' : '<button type="button" class="btn danger full" data-dellot>Borrar lote (los relojes se quedan como compra individual)</button>'}
    </form>`,
    async d => {
      const count = Math.min(20, Math.max(0, Math.round(num(d.count))));
      delete d.count;
      Object.assign(lot, d);
      await save('lots', lot);
      if (isNew) for (let i = 0; i < count; i++)
        await save('watches', { id: uid(), createdAt: Date.now() + i, status: 'comprado', lotId: lot.id, brand: '', model: `Reloj ${i + 1} de ${lot.name}`, purchaseDate: lot.date, purchasePlatform: lot.platform, photos: [], history: [] });
      toast('Lote guardado'); render();
    },
    (panel, close) => {
      const del = $('[data-dellot]', panel);
      if (del) del.onclick = async () => {
        if (!confirm('¿Borrar el lote? Los relojes se quedan pero sin coste de compra.')) return;
        for (const w of watchesInLot(lot.id)) { w.lotId = null; await save('watches', w); }
        await remove('lots', lot.id); close(); render();
      };
    });
}

// ───────────────────────── Finanzas ─────────────────────────
function renderFinance() {
  const T = totals();
  const potential = T.stockTarget - T.stockCost;
  const perHour = T.hours > 0.01 ? T.net / T.hours : null;
  $('#view').innerHTML = `
    <div class="btnrow" style="margin-bottom:12px">
      <button class="btn dark" data-add-cap>💶 Meter / sacar dinero</button>
      <button class="btn" data-add-exp>🧰 Gasto general</button>
    </div>
    <div class="kpis">
      <div class="kpi hero"><div class="l">Beneficio neto (ventas − gastos generales)</div><div class="v num">${eurSigned(T.net)}</div>
        <div class="s">${T.closed.length} relojes cerrados · ${T.winners} con ganancia · ${T.losers} con pérdida</div></div>
      <div class="kpi" data-add-cap style="cursor:pointer"><div class="l">Puesto de mi bolsillo ✏️</div><div class="v num">${eur(T.capitalIn)}</div><div class="s">${T.capitalAuto > 0.005 ? `${eur(T.capitalManual)} a mano · ${eur(T.capitalAuto)} automático` : T.capitalIn ? 'Toca para añadir más' : 'Toca para apuntar tu capital'}</div></div>
      <div class="kpi"><div class="l">Caja estimada</div><div class="v num ${T.cash < 0 ? 'neg' : ''}">${eur(T.cash)}</div><div class="s">${T.cash < 0 ? 'Falta apuntar aportaciones' : 'Dinero libre para reinvertir'}</div></div>
      <div class="kpi"><div class="l">En stock (materia prima)</div><div class="v num">${eur(T.stockCost)}</div><div class="s">${T.open.length} relojes, a coste</div></div>
      <div class="kpi"><div class="l">Stock a precio objetivo</div><div class="v num">${eur(T.stockTarget)}</div><div class="s ${cls(potential)}">${eurSigned(potential)} potencial</div></div>
      <div class="kpi"><div class="l">Patrimonio (caja + stock)</div><div class="v num">${eur(T.cash + T.stockCost)}</div><div class="s">Frente a ${eur(T.capitalIn)} aportados</div></div>
      <div class="kpi"><div class="l">Horas trabajadas</div><div class="v num">${T.hours.toFixed(1)} h</div><div class="s">${perHour != null ? `${eur(perHour)} por hora` : 'Sin horas apuntadas'}</div></div>
    </div>

    <div class="panel"><h2>Balance general</h2><div class="rows">
      <div class="row"><span>Capital aportado a mano</span><span class="num">${eur(T.capitalManual)}</span></div>
      ${S.settings.autoCapital ? `<div class="row"><span>Aportado automáticamente (cuando no había saldo)</span><span class="num">${eur(T.capitalAuto)}</span></div>` : ''}
      <div class="row"><span>Ventas (bruto)</span><span class="num">${eur(T.grossSales)}</span></div>
      <div class="row"><span>Comisiones y envíos de venta</span><span class="num">${neg0(T.saleCosts)}</span></div>
      ${T.income - (T.grossSales - T.saleCosts) > 0.005 ? `<div class="row"><span>Reembolsos por devoluciones</span><span class="num">${eur(T.income - (T.grossSales - T.saleCosts))}</span></div>` : ''}
      <div class="row"><span>Compras de relojes</span><span class="num">${neg0(T.purchases)}</span></div>
      <div class="row"><span>Arreglos, piezas y otros gastos</span><span class="num">${neg0(T.extras)}</span></div>
      <div class="row"><span>Gastos generales</span><span class="num">${neg0(T.general)}</span></div>
      <div class="row total"><span>Caja estimada</span><span class="num">${eur(T.cash)}</span></div>
      <div class="row"><span>+ Stock a coste</span><span class="num">${eur(T.stockCost)}</span></div>
      <div class="row total"><span>Patrimonio</span><span class="num">${eur(T.cash + T.stockCost)}</span></div>
      <div class="row"><span>Ganado sobre lo aportado</span><span class="num ${cls(T.cash + T.stockCost - T.capitalIn)}">${eurSigned(T.cash + T.stockCost - T.capitalIn)}</span></div>
    </div></div>

    <div class="panel"><h2>Evolución del beneficio acumulado</h2><div id="cumChart"></div></div>

    <div class="panel"><h2>Por plataforma</h2>
      <div class="seg">${[['venta', 'Dónde vendo'], ['compra', 'Dónde compro']].map(([k, l]) => `<button class="${ui.finTab === k ? 'on' : ''}" data-fin="${k}">${l}</button>`).join('')}</div>
      <div id="platChart"></div></div>

    <div class="panel"><h2>Mejores y peores</h2><div class="list" id="rank"></div></div>

    <div class="panel"><h2>Movimientos de capital</h2>
      <div class="hint small muted" style="margin-bottom:6px">${S.settings.autoCapital
        ? 'Si compras o pagas algo y no hay saldo en la caja, lo que falta se apunta solo como dinero de tu bolsillo (marcado con 🤖). Aquí solo tienes que apuntar a mano lo que metas o saques por tu cuenta.'
        : 'Apunta aquí el dinero que pones de tu bolsillo (o el que sacas, en negativo).'}</div>
      <div class="list">${[...S.capital.map(x => ({ ...x, manual: true })), ...T.auto.map(x => ({ ...x, manual: false }))]
        .sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(x => x.manual ? `
        <div class="item"><div class="grow"><div class="t">${esc(x.concept || (num(x.amount) >= 0 ? 'Aportación' : 'Retirada'))}</div><div class="small muted">${fmtDate(x.date)} · a mano</div></div>
        <div class="num ${cls(num(x.amount))}">${eurSigned(num(x.amount))}</div><button class="icon-btn" data-edit-cap="${x.id}">✏️</button></div>` : `
        <div class="item"><div class="grow"><div class="t">🤖 ${esc(x.label)}</div><div class="small muted">${fmtDate(x.date)} · automático, no había saldo</div></div>
        <div class="num pos">${eurSigned(x.amount)}</div></div>`).join('') || '<div class="muted small">Sin movimientos.</div>'}</div>
      <button class="btn dark block" style="margin-top:10px" data-add-cap>💶 Meter / sacar dinero</button>
    </div>

    <div class="panel"><h2>Gastos generales</h2>
      <div class="hint small muted" style="margin-bottom:6px">Herramientas, consumibles, suscripciones… No se reparten entre relojes: se restan del balance.</div>
      <div class="list">${S.expenses.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(x => `
        <div class="item"><div class="grow"><div class="t">${esc(x.concept || x.category)}</div><div class="small muted">${esc(x.category || '')} · ${fmtDate(x.date)}</div></div>
        <div class="num neg">${neg0(num(x.amount))}</div><button class="icon-btn" data-edit-exp="${x.id}">✏️</button></div>`).join('') || '<div class="muted small">Sin gastos generales.</div>'}</div>
      <button class="btn dark block" style="margin-top:10px" data-add-exp>+ Añadir gasto general</button>
    </div>`;

  drawCumulative($('#cumChart'), T);
  drawPlatforms($('#platChart'), T);
  const ranked = T.closed.slice().sort((a, b) => b.c.profit - a.c.profit);
  const show = ranked.length > 8 ? [...ranked.slice(0, 4), null, ...ranked.slice(-4)] : ranked;
  $('#rank').innerHTML = show.map(x => x ? `<div class="item" data-open="${x.w.id}" style="cursor:pointer">
      <div class="thumb" ${x.w.photos?.length ? `data-photo="${x.w.coverId || x.w.photos[0]}"` : ''}>⌚</div>
      <div class="grow"><div class="t">${esc(watchName(x.w))}</div><div class="small muted">Invertido ${eur(x.c.total)} · ${pct(x.c.roi)}</div></div>
      <div class="num ${cls(x.c.profit)}">${eurSigned(x.c.profit)}</div></div>` : '<div class="item muted small">…</div>').join('') || '<div class="muted small">Cuando vendas relojes aparecerán aquí.</div>';
  fillPhotos($('#view'));
  $$('[data-fin]').forEach(b => b.onclick = () => { ui.finTab = b.dataset.fin; renderFinance(); });
  $$('[data-add-cap]').forEach(b => b.onclick = () => capitalForm());
  $$('[data-edit-cap]').forEach(b => b.onclick = () => capitalForm(S.capital.find(x => x.id === b.dataset.editCap)));
  $$('[data-add-exp]').forEach(b => b.onclick = () => expenseForm());
  $$('[data-edit-exp]').forEach(b => b.onclick = () => expenseForm(S.expenses.find(x => x.id === b.dataset.editExp)));
}

// Gráfico de línea: beneficio neto acumulado (ventas cerradas − gastos generales) en el tiempo
function drawCumulative(el, T) {
  const ev = [];
  T.closed.forEach(x => ev.push({ date: (x.w.status === 'vendido' ? x.w.saleDate : x.w.refundDate) || x.w.purchaseDate || today(), v: x.c.profit, label: watchName(x.w) }));
  S.expenses.forEach(x => ev.push({ date: x.date || today(), v: -num(x.amount), label: x.concept || 'Gasto general' }));
  if (ev.length < 2) { el.innerHTML = '<div class="muted small">Necesito al menos dos ventas o gastos para dibujar la evolución.</div>'; return; }
  ev.sort((a, b) => a.date.localeCompare(b.date));
  let acc = 0;
  const pts = ev.map(e => ({ ...e, t: new Date(e.date + 'T12:00:00').getTime(), y: (acc += e.v) }));
  const W = 600, H = 220, P = { l: 52, r: 12, t: 10, b: 26 };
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
  el.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Beneficio acumulado">
    ${ticks.map(v => `<line class="${Math.abs(v) < 1e-9 ? 'zero' : 'grid-line'}" x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${P.l - 6}" y="${Y(v) + 4}" text-anchor="end">${eur(v)}</text>`).join('')}
    <text x="${P.l}" y="${H - 6}">${fmtDate(pts[0].date)}</text><text x="${W - P.r}" y="${H - 6}" text-anchor="end">${fmtDate(last.date)}</text>
    <path class="area" d="${area}"/><path class="line" d="${d} H${X(t1)}"/>
    ${pts.map((p, i) => `<circle class="dot" cx="${X(p.t)}" cy="${Y(p.y)}" r="4"/><rect class="hit" data-i="${i}" x="${X(p.t) - 12}" y="${P.t}" width="24" height="${H - P.t - P.b}"/>`).join('')}
  </svg>
  <div class="small muted">Ahora: <b class="${cls(last.y)}">${eurSigned(last.y)}</b>. Cada escalón es una venta cerrada o un gasto general.</div>
  <details class="tbl"><summary>Ver tabla</summary><table><tr><th>Fecha</th><th>Movimiento</th><th class="r">Importe</th><th class="r">Acumulado</th></tr>
    ${pts.map(p => `<tr><td>${fmtDate(p.date)}</td><td>${esc(p.label)}</td><td class="r ${cls(p.v)}">${eurSigned(p.v)}</td><td class="r">${eur(p.y)}</td></tr>`).join('')}</table></details>`;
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
      ? `<tr><th>Plataforma</th><th class="r">Ventas</th><th class="r">Facturado</th><th class="r">Media/reloj</th><th class="r">Días</th></tr>${rows.map(([k, r]) => `<tr><td>${esc(k)}</td><td class="r">${r.n}</td><td class="r">${eur(r.rev)}</td><td class="r ${cls(r.v)}">${eurSigned(r.v / r.n)}</td><td class="r">${r.days.length ? Math.round(r.days.reduce((a, b) => a + b, 0) / r.days.length) : '—'}</td></tr>`).join('')}`
      : `<tr><th>Plataforma</th><th class="r">Relojes</th><th class="r">Gastado</th><th class="r">Cerrados</th></tr>${rows.map(([k, r]) => `<tr><td>${esc(k)}</td><td class="r">${r.n}</td><td class="r">${eur(r.spent)}</td><td class="r">${r.closed}</td></tr>`).join('')}`}</table>`;
  attachTips(el, $$('.hb', el), i => { const [k, r] = rows[i]; return `${k}: ${r.n} reloj${r.n === 1 ? '' : 'es'} · ${eurSigned(r.v)}`; });
}

function capitalForm(x) {
  const isNew = !x;
  x = x ? { ...x } : { id: uid(), date: today() };
  sheet(`
    <h2>${isNew ? 'Meter / sacar dinero' : 'Editar movimiento'}</h2>
    <form class="form">
      <label class="full">Tipo<select name="dir"><option value="in" ${num(x.amount) >= 0 ? 'selected' : ''}>➕ Meto dinero de mi bolsillo</option><option value="out" ${num(x.amount) < 0 ? 'selected' : ''}>➖ Saco dinero para mí</option></select></label>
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
    <div class="panel"><h2>💾 Copia de seguridad</h2>
      <p class="small muted">Tus datos viven solo en este móvil. Guarda una copia (un archivo .json con todo, fotos incluidas) y súbela a Drive o pásala al ordenador. Con ese archivo puedes restaurarlo todo en otro dispositivo.</p>
      <p class="small">Última copia: <b>${last ? new Date(last).toLocaleString('es-ES') : 'nunca'}</b></p>
      <div class="btnrow"><button class="btn primary" data-act="export">Guardar copia</button><label class="btn" style="text-align:center">Restaurar copia<input type="file" id="imp" accept=".json,application/json" hidden></label></div>
      <p class="small muted" id="storageInfo"></p>
    </div>
    <div class="panel"><h2>Dinero de tu bolsillo</h2>
      <form class="form"><label class="check full"><input type="checkbox" id="autoCap" ${S.settings.autoCapital ? 'checked' : ''}> Aportar automáticamente lo que falte cuando no hay saldo</label></form>
      <p class="small muted">Si un reloj, un arreglo o un gasto cuesta más de lo que hay en la caja, la diferencia cuenta como dinero puesto de tu bolsillo, sin tener que apuntarlo. Si lo desactivas, tienes que apuntar tú las aportaciones y la caja puede quedar en negativo.</p>
    </div>
    <div class="panel"><h2>Valor de tu hora</h2>
      <form class="form" id="rateForm">${money('rate', 'Euros por hora', S.settings.hourlyRate)}<div style="display:flex;align-items:end"><button class="btn dark block">Guardar</button></div></form>
      <p class="small muted">Solo sirve para ver el «beneficio contando horas». No cambia el beneficio normal.</p>
    </div>
    <div class="panel"><h2>Plataformas</h2>
      <p class="small muted">Las opciones del desplegable «Dónde lo compré / vendí». Una por línea. También puedes añadir una nueva desde el propio desplegable.</p>
      <form class="form" id="platForm"><label class="full"><textarea name="p" rows="6">${esc(S.settings.platforms.join('\n'))}</textarea></label><div class="full"><button class="btn dark block">Guardar</button></div></form>
    </div>
    <div class="panel"><h2>Estados físicos</h2>
      <p class="small muted">Las opciones del desplegable «Estado físico». Una por línea.</p>
      <form class="form" id="condForm"><label class="full"><textarea name="p" rows="6">${esc(S.settings.conditions.join('\n'))}</textarea></label><div class="full"><button class="btn dark block">Guardar</button></div></form>
    </div>
    <div class="panel"><h2>Cómo se calcula</h2><div class="small" style="line-height:1.55">
      <p><b>Invertido en un reloj</b> = compra + envío de compra (o su parte del lote) + todos sus gastos.</p>
      <p><b>Beneficio de un reloj vendido</b> = precio de venta − comisión − envío que pagaste − invertido.</p>
      <p><b>Para piezas</b>: se da por cerrado y lo invertido cuenta como pérdida. <b>Devuelto</b>: el resultado es lo que te reembolsaron − lo invertido.</p>
      <p><b>Beneficio neto</b> = suma de beneficios de los cerrados − gastos generales.</p>
      <p><b>Dinero aportado</b> = lo que apuntas a mano + lo que se aporta solo cuando un gasto deja la caja por debajo de cero (solo la parte que falta).</p>
      <p><b>Caja estimada</b> = dinero aportado + lo cobrado − todo lo gastado. <b>Patrimonio</b> = caja + stock a coste.</p>
    </div></div>
    <div class="panel"><h2>Zona peligrosa</h2><button class="btn danger block" data-act="wipe">Borrar todos los datos de este móvil</button></div>
    <p class="small muted" style="text-align:center">FeWatches · funciona sin internet</p>`;
  $('#rateForm').onsubmit = async e => { e.preventDefault(); S.settings.hourlyRate = num(e.target.rate.value); await saveSettings(); toast('Guardado'); };
  $('#platForm').onsubmit = async e => { e.preventDefault(); S.settings.platforms = e.target.p.value.split('\n').map(s => s.trim()).filter(Boolean); await saveSettings(); toast('Guardado'); };
  $('#autoCap').onchange = async e => { S.settings.autoCapital = e.target.checked; await saveSettings(); toast(e.target.checked ? 'Aportación automática activada' : 'Aportación automática desactivada'); };
  $('#condForm').onsubmit = async e => { e.preventDefault(); S.settings.conditions = e.target.p.value.split('\n').map(s => s.trim()).filter(Boolean); await saveSettings(); toast('Guardado'); };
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
  const name = `fewatches-copia-${today()}.json`;
  const file = new File([JSON.stringify(out)], name, { type: 'application/json' });
  let done = false;
  if (navigator.canShare && navigator.canShare({ files: [file] }) && confirm('¿Quieres enviar la copia a Drive, WhatsApp, correo…?\n\nAceptar = compartir · Cancelar = guardar en Descargas')) {
    try { await navigator.share({ files: [file], title: name }); done = true; } catch (e) { if (e.name === 'AbortError') return; }
  }
  if (!done) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  S.settings.lastExport = Date.now(); S.settings.dirtySince = null; await saveSettings();
  toast('Copia guardada'); render();
}
async function importData(file) {
  let j;
  try { j = JSON.parse(await file.text()); } catch { return toast('Ese archivo no es una copia válida'); }
  if (j.app !== 'fewatches' || !j.data) return toast('Ese archivo no es una copia de FeWatches');
  if (!confirm(`Copia del ${new Date(j.exportedAt).toLocaleString('es-ES')} con ${j.data.watches?.length || 0} relojes.\n\nSe sustituirán TODOS los datos de este móvil. ¿Seguir?`)) return;
  for (const s of STORES) await dbClear(s);
  for (const s of ['watches', 'entries', 'lots', 'expenses', 'capital']) for (const o of j.data[s] || []) await dbPut(s, o);
  for (const p of j.photos || []) await dbPut('photos', { id: p.id, watchId: p.watchId, blob: await (await fetch(p.data)).blob() });
  await dbPut('kv', { key: 'settings', value: { ...DEFAULT_SETTINGS, ...(j.data.settings || {}), lastExport: Date.now(), dirtySince: null } });
  if (j.data.timer) await dbPut('kv', { key: 'timer', value: j.data.timer });
  photoURL.clear();
  await loadAll(); toast('Copia restaurada'); setTab('watches');
}
async function wipe() {
  if (!confirm('¿Borrar TODO? Haz antes una copia si la quieres conservar.')) return;
  if (prompt('Escribe BORRAR para confirmar') !== 'BORRAR') return;
  for (const s of STORES) await dbClear(s);
  photoURL.clear(); await loadAll(); toast('Datos borrados'); setTab('watches');
}

// ───────────────────────── Arranque ─────────────────────────
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o && !e.target.closest('#detail')) return openWatch(o.dataset.open);
  const a = e.target.closest('[data-act]'); if (!a || e.target.closest('#detail') || e.target.closest('#sheet')) return;
  if (a.dataset.act === 'export') exportData();
  if (a.dataset.act === 'wipe') wipe();
});
$$('.tabs button').forEach(b => b.onclick = () => { if (openWatchId) { openWatchId = null; $('#detail').hidden = true; document.body.style.overflow = ''; } setTab(b.dataset.tab); });
$('#fab').onclick = () => tab === 'lots' ? lotForm() : watchForm();
// Botón «atrás» de Android cierra la ficha en lugar de salir de la app
window.addEventListener('popstate', () => { if (!$('#sheet').hidden) { requestCloseSheet(); history.pushState(null, ''); } else if (openWatchId) { closeWatch(); history.pushState(null, ''); } });

(async function init() {
  db = await openDB();
  await loadAll();
  if (navigator.storage?.persist) navigator.storage.persist();
  history.pushState(null, '');
  render();
  const draft = getDraft();
  if (draft && Date.now() - draft.at < 7 * 86400000) { watchForm(null, draft); toast('He recuperado el reloj que estabas editando'); }
  else if (draft) clearDraft();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

const path = require('path');
const http = require('http');
const express = require('express');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const db = require('./db');
const C = require('./catalog');
const geo = require('./geo');
const seed = require('./seed');
const RX = require('./rx');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const SECRET = process.env.JWT_SECRET || 'serendi-demo-secret-change-me';
const DEMO_OTP = process.env.DEMO_OTP || '123456';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true } });
// Until the database is connected and ready, answer every request with a clear status instead of crashing.
let READY = false, STARTING = 'Connecting to the database', START_ERR = null, TRIES = 0;
const esc0 = x => String(x || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
app.use((req, res, next) => {
  if (READY) return next();
  const info = { ok: false, starting: true, step: STARTING, attempts: TRIES, error: START_ERR };
  if (req.path === '/healthz' || req.path.startsWith('/api/')) return res.status(503).json(info);
  res.status(503).type('html').send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="10"><title>Serendi is starting</title><body style="font-family:system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 20px;color:#1d1b3a"><h1 style="color:#4a3fc9">Serendi is starting</h1><p>${esc0(STARTING)}. This page refreshes by itself every 10 seconds.</p>${START_ERR ? `<p style="background:#fde8e8;padding:12px;border-radius:8px"><b>Database problem</b> (attempt ${TRIES}):<br>${esc0(START_ERR)}</p><p>Check that the database is running and that DATABASE_URL in your hosting settings is correct.</p>` : ''}</body>`);
});
app.use(express.json({ limit: '9mb' }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));
app.use('/vendor/leaflet', express.static(path.join(path.dirname(require.resolve('leaflet/package.json')), 'dist'), { maxAge: '7d' }));

// ---------- helpers ----------
const wrap = fn => (req, res) => fn(req, res).catch(e => { console.error(e); res.status(e.status || 500).json({ error: e.expose ? e.message : 'Something went wrong' }); });
const fail = (status, message) => { const e = new Error(message); e.status = status; e.expose = true; throw e; };
const num = v => Number(v) || 0;
const r2 = v => Math.round(v);
const slTime = iso => new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Colombo', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
const days = (a, b) => Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 864e5) || 1);
const dd = s => { const p = String(s || '').split('-'); const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return p.length === 3 ? Number(p[2]) + ' ' + M[Number(p[1]) - 1] : String(s || ''); };
const clean = (s, n = 120) => String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

let SETTINGS = {};
// ---------- markets ----------
// A market's prices: fixed amounts in Settings are written in LKR; k converts them to the market's currency (through USD) times its price level.
function market(cc) {
  const c = C.COUNTRIES[cc] ? cc : 'LK'; const M = C.COUNTRIES[c]; const fx = SETTINGS.fx || {};
  const scale = num((SETTINGS.market_scale || {})[c]) || 1; const per = num(fx[M.cur]) || 1, lkr = num(fx.LKR) || 1;
  return { ...M, k: c === 'LK' ? scale : per / lkr * scale, toLKR: lkr / per, open: !!num((SETTINGS.markets_on || {})[c] ?? 1) };
}
const roundU = (x, M) => Math.round(x / M.unit) * M.unit;
const money = (x, M) => `${M.sym} ${Math.round(x).toLocaleString('en-US')}`;
const localTime = (iso, M) => new Date(iso).toLocaleString('en-GB', { timeZone: (M && M.tz) || 'Asia/Colombo', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
// Convert an amount between currencies with the demo rates.
const convert = (x, from, to) => { const fx = SETTINGS.fx || {}; return x * (num(fx[to]) || 1) / (num(fx[from]) || 1); };
// Start of today in Sri Lanka time, used for hours and trips "today".
const DAY0 = "(date_trunc('day', now() AT TIME ZONE 'Asia/Colombo') AT TIME ZONE 'Asia/Colombo')";
const HOURS_SQL = `SELECT driver_id, SUM(EXTRACT(EPOCH FROM (COALESCE(ended_at, now()) - GREATEST(started_at, ${DAY0}))) / 3600.0) AS h FROM driver_shifts WHERE COALESCE(ended_at, now()) > ${DAY0} GROUP BY driver_id`;
async function hoursToday(id) { const r = await db.one(`SELECT h FROM (${HOURS_SQL}) x WHERE driver_id=$1`, [id]); return r ? +Number(r.h).toFixed(2) : 0; }
async function loadSettings() {
  const rows = await db.q('SELECT key, value FROM settings');
  SETTINGS = { ...C.DEFAULT_SETTINGS };
  for (const r of rows) SETTINGS[r.key] = (r.value && typeof r.value === 'object' && !Array.isArray(r.value)) ? { ...(C.DEFAULT_SETTINGS[r.key] || {}), ...r.value } : r.value;
}

function auth(...roles) {
  return async (req, res, next) => {
    try {
      const h = req.headers.authorization || '';
      const tok = h.startsWith('Bearer ') ? h.slice(7) : null;
      if (!tok) return res.status(401).json({ error: 'Please sign in' });
      const p = jwt.verify(tok, SECRET);
      const u = await db.one('SELECT * FROM users WHERE id=$1 AND active', [p.id]);
      if (!u) return res.status(401).json({ error: 'Please sign in' });
      if (roles.length && !roles.includes(u.role)) return res.status(403).json({ error: 'Not allowed for this account' });
      req.user = u; next();
    } catch (e) { res.status(401).json({ error: 'Please sign in again' }); }
  };
}
const pubUser = u => ({ id: u.id, phone: u.phone, name: u.name, role: u.role, lang: u.lang, country: u.country || 'LK', wallet: num(u.wallet), points: u.points, pass: u.pass, partner_id: u.partner_id, vehicle: u.vehicle, plate: u.plate, online: u.online, lat: u.lat, lng: u.lng, tier: u.points >= 5000 ? 'Platinum' : u.points >= 2000 ? 'Gold' : 'Blue' });

const ORDER_SQL = `SELECT o.*, p.name AS partner_name, p.type AS partner_type, p.area AS partner_area,
  c.name AS customer_name, c.phone AS customer_phone, d.name AS driver_name, d.phone AS driver_phone, d.vehicle AS driver_vehicle, d.plate AS driver_plate
  FROM orders o LEFT JOIN partners p ON p.id=o.partner_id JOIN users c ON c.id=o.customer_id LEFT JOIN users d ON d.id=o.driver_id`;
function shape(o, events) {
  if (!o) return null;
  const flow = C.FLOWS[o.service] || [];
  return { ...o, fx: num(o.fx) || 1, pay_amount: o.pay_amount == null ? null : num(o.pay_amount), amount: num(o.amount), commission: num(o.commission), driver_pay: num(o.driver_pay), profit: o.profit === null || o.profit === undefined ? num(o.commission) : num(o.profit), flow, status_label: C.STATUS_LABEL[o.status] || o.status,
    actions: (C.TRANS[o.service] || []).filter(t => t[0] === o.status).map(t => ({ to: t[1], by: t[2], label: t[3] })), events };
}
async function getOrder(id) {
  const o = await db.one(ORDER_SQL + ' WHERE o.id=$1', [id]);
  if (!o) return null;
  const ev = await db.q('SELECT status, note, actor, created_at FROM order_events WHERE order_id=$1 ORDER BY id', [id]);
  return shape(o, ev);
}
const inPool = o => !o.driver_id && ((o.service === 'rides' && o.status === 'requested') || (o.service === 'delivery' && o.status === 'placed') || (o.service === 'food' && ['accepted', 'preparing', 'ready'].includes(o.status)) || (o.service === 'pharmacy' && ['paid', 'packing', 'ready'].includes(o.status)));
// Airport rides booked with a flight follow the flight: cancelling the flight cancels and refunds rides not yet started.
async function cancelTransfers(t, o, actor) {
  if (o.service !== 'flights') return;
  const kids = await t.q("SELECT * FROM orders WHERE (details->>'transfer_for')::int=$1 AND status IN ('requested','accepted') FOR UPDATE", [o.id]);
  for (const k of kids) {
    await t.q("UPDATE orders SET status='cancelled', updated_at=now() WHERE id=$1", [k.id]);
    if (k.paid && k.pay_method !== 'cash' && k.country === 'LK') await walletMove(t, k.customer_id, num(k.amount), 'refund', 'Refund: ' + k.title, k.id);
    await event(t, k.id, 'cancelled', `Flight ${o.ref} was cancelled, so this ride was cancelled and refunded`, actor);
  }
}
async function emitTransfers(flightId) { for (const k of await db.q("SELECT id FROM orders WHERE (details->>'transfer_for')::int=$1", [flightId])) emitOrder(await getOrder(k.id), true); }
function emitOrder(o, poolChanged) {
  io.to('user:' + o.customer_id).emit('order', o);
  if (o.partner_id) io.to('partner:' + o.partner_id).emit('order', o);
  if (o.driver_id) io.to('user:' + o.driver_id).emit('order', o);
  io.to('admin').emit('order', o);
  if (poolChanged || inPool(o)) io.to('drivers').emit('jobs');
}
async function event(t, orderId, status, note, actor) { await t.q('INSERT INTO order_events(order_id,status,note,actor) VALUES($1,$2,$3,$4)', [orderId, status, note || null, actor || null]); }
async function walletMove(t, userId, amount, kind, note, orderId) {
  await t.q('UPDATE users SET wallet = wallet + $1 WHERE id=$2', [amount, userId]);
  await t.q('INSERT INTO wallet_tx(user_id,amount,kind,note,order_id) VALUES($1,$2,$3,$4,$5)', [userId, amount, kind, note, orderId || null]);
}

// ---------- pricing ----------
// Food and pharmacy delivery by distance, plus a small-order fee. Returns the customer lines and the rider's pay.
function shopFees(sub, pickup, drop, user, M = market('LK')) {
  const D = SETTINGS.delivery_pricing, S2 = SETTINGS.small_order; const L = x => x * M.k; const pass = user && user.pass && M.cc === 'LK';
  const k = Math.max(1, (C.km(pickup, drop) ?? 3) * D.road_factor);
  if (D.max_km && k > D.max_km) fail(400, `This shop delivers up to ${D.max_km} km. Your address is about ${Math.round(k)} km away.`);
  const gross = roundU(L(D.base) + L(D.per_km) * k, M);
  const fee = pass ? 0 : gross;
  const rider = Math.max(roundU(L(D.min_rider_pay), M), roundU(gross * D.rider_share, M));
  const small = sub < L(S2.threshold) ? roundU(L(S2.fee), M) : 0;
  const lines = [[`Delivery, ${k.toFixed(1)} km${pass ? ' (Serendi Pass)' : ''}`, fee]];
  if (small) lines.push([`Small order fee (under ${money(L(S2.threshold), M)})`, small]);
  return { lines, fee, small, rider, km: +k.toFixed(1) };
}
// Ride fare from road distance and time, per vehicle class.
function rideFare(cls, rt, M = market('LK')) {
  const P = SETTINGS.ride_pricing; const g = k => num(P[`${cls}_${k}`]) * M.k;
  const base = Math.round(g('base')), dist = Math.round(g('km') * rt.km), time = Math.round(g('min') * rt.min);
  const lines = [['Base fare', base], [`Distance, ${rt.km.toFixed(1)} km`, dist], [`Time, about ${rt.min} min`, time]];
  let sub = base + dist + time;
  const minf = Math.round(g('minfare')); if (sub < minf) { lines.push(['Minimum fare top-up', minf - sub]); sub = minf; }
  const surge = Math.min(num(P.surge) || 1, num(P.surge_cap) || 2);
  if (surge > 1.001) { const add = Math.round(sub * (surge - 1)); lines.push([`Busy-time price × ${surge}`, add]); sub += add; }
  const round = Math.ceil(sub / M.unit) * M.unit - sub; if (round) lines.push(['Rounding', round]);
  return { lines, fare: sub + round };
}
// What Serendi keeps on an order: commission and fees it collects, minus what it pays the rider.
function profitOf(service, commission, driverPay, d) {
  if (['rides', 'delivery'].includes(service)) return null; // set from amount at creation
  if (C.SHOP.includes(service)) return r2(num(commission) + num(d.fee_delivery) + num(d.fee_small) - num(driverPay));
  return r2(num(commission));
}
const SVC_NAME = { flights: 'Flights', hotels: 'Hotels', food: 'Food delivery', rides: 'Rides', catering: 'Catering', rentals: 'Vehicle rentals', delivery: 'Parcel delivery', pharmacy: 'Pharmacy' };
async function quote(service, b, user, strict) {
  const M = market(b.country);
  if (!M.open) fail(400, `Serendi is not open in ${M.n} yet`);
  if (!M.services.includes(service)) fail(400, `${SVC_NAME[service] || 'This service'} is not available in ${M.n} yet`);
  const qt = await quoteIn(service, b, user, strict, M); qt.market = M; return qt;
}
async function quoteIn(service, b, user, strict, M) {
  const com = SETTINGS.commission || {}; const fees = SETTINGS.fees || {};
  // L: a fixed LKR amount from Settings in this market's currency.
  const L = x => M.cc === 'LK' && M.k === 1 ? x : roundU(x * M.k, M);
  if (service === 'flights') {
    const from = b.from, to = b.to; if (!C.AP[from] || !C.AP[to] || from === to) fail(400, 'Pick two different airports');
    const a = C.AIR.find(x => x.c === b.airline); if (!a) fail(400, 'Pick a flight');
    const pax = Math.min(9, Math.max(1, parseInt(b.pax) || 1)); const AP = SETTINGS.airport;
    const ret = b.trip === 'return';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.date || ''))) fail(400, 'Pick a departure date');
    if (ret && (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.ret || '')) || b.ret < b.date)) fail(400, 'Pick a return date on or after the departure date');
    const other = to !== 'CMB' ? to : from; const cor = C.CORRIDORS[`${from}-${to}`] || C.CORRIDORS[`${to}-${from}`];
    const base = cor ? cor.p : (C.DEST[other] || { p: 60000 }).p * (to !== 'CMB' && from !== 'CMB' ? 1.4 : 1);
    const hrs = (cor ? cor.h : (C.DEST[other] || { h: 4 }).h) + (a.m < 0.95 ? 3 : 0);
    const fare = L(r2(base * a.m * pax * (ret ? AP.return_factor : 1)));
    const lines = [[`Fare${ret ? ', return' : ''} × ${pax}`, fare], [`Service fee × ${pax}`, L(fees.flight_service) * pax]];
    const legs = [{ from, to, date: b.date, dep: a.d }]; if (ret) legs.push({ from: to, to: from, date: b.ret, dep: a.r });
    // Airport rides: one per leg that leaves from or lands at an airport in this market, each a real driver job.
    const transfers = []; const addr = clean(b.address || M.home, 80);
    if (b.addons && b.addons.pickup) {
      const home = C.geocode(addr, M.cc); const veh = pax > 4 ? 'van' : 'car'; const routes = {};
      const ap = code => C.AIRPORT_PLACE[code] && C.AIRPORT_PLACE[code][0] === M.cc ? C.AIRPORT_PLACE[code][1] : null;
      for (const l of legs) {
        const depAt = new Date(`${l.date}T${l.dep}:00${C.AIRPORT_TZ[l.from] || '+05:30'}`);
        for (const [code, dir] of [[l.from, 'to_airport'], [l.to, 'from_airport']]) {
          const name = ap(code); if (!name) continue;
          const pt = C.geocode(name, M.cc); const rt = routes[code] || (routes[code] = await geo.route(home, pt)); const price = rideFare(veh, rt, M).fare;
          if (dir === 'to_airport') transfers.push({ dir, airport: name, at: new Date(depAt - AP.early_h * 36e5).toISOString(), from: addr, to: name, pickup: home, drop: pt, vehicle: veh, price, km: rt.km, min: rt.min, route: rt.coords, flight: `${a.c} ${l.from}→${l.to}` });
          else transfers.push({ dir, airport: name, at: new Date(+depAt + (hrs + 0.75) * 36e5).toISOString(), from: name + ', arrivals', to: addr, pickup: pt, drop: home, vehicle: veh, price, km: rt.km, min: rt.min, route: rt.coords.slice().reverse(), flight: `${a.c} ${l.from}→${l.to}` });
        }
      }
      for (const x of transfers) lines.push([`Airport ride, ${x.dir === 'to_airport' ? 'to ' + x.airport : 'from ' + x.airport}, ${localTime(x.at, M)}${veh === 'van' ? ' (van)' : ''}`, x.price]);
    }
    for (const [k, [label, price, per]] of Object.entries(C.FLIGHT_ADDONS)) if (k !== 'pickup' && b.addons && b.addons[k]) lines.push([label, per === 'pax' ? L(price) * pax : L(price)]);
    return { lines, title: `${from} ${ret ? '⇄' : '→'} ${to}, ${a.n}`, sub: ret ? `${dd(b.date)} to ${dd(b.ret)}, return · ${pax} traveller${pax > 1 ? 's' : ''}` : `${dd(b.date)}, ${a.d} · ${pax} traveller${pax > 1 ? 's' : ''}`, commission: L(fees.flight_service) * pax,
      details: { from, to, date: b.date, pax, airline: a.c, airline_name: a.n, dep: a.d, trip: ret ? 'return' : 'one_way', ret: ret ? b.ret : null, ret_dep: ret ? a.r : null, hours: hrs, address: addr, addons: b.addons || {}, transfers } };
  }
  if (service === 'hotels') {
    const room = await db.one("SELECT i.*, p.name AS pname, p.city, p.active, p.country, p.commission AS pcom FROM items i JOIN partners p ON p.id=i.partner_id WHERE i.id=$1 AND i.kind='room'", [b.item_id]);
    if (!room || !room.active || !room.available || (room.country || 'LK') !== M.cc) fail(400, 'This room is not available');
    const n = days(b.in, b.out); const amt = num(room.price) * n;
    return { partner_id: room.partner_id, lines: [[`${room.name} × ${n} night${n > 1 ? 's' : ''}`, amt], ['Taxes and service charge', 0]], title: `${room.pname}, ${room.city}`, sub: `${room.name} · ${dd(b.in)} to ${dd(b.out)} · ${n} night${n > 1 ? 's' : ''}`, commission: r2(amt * num(room.pcom ?? com.hotels)), details: { in: b.in, out: b.out, nights: n, guests: parseInt(b.guests) || 2, room: room.name, item_id: room.id } };
  }
  if (service === 'food') {
    const p = await db.one("SELECT * FROM partners WHERE id=$1 AND type='restaurant'", [b.partner_id]);
    if (!p || !p.active || p.country !== M.cc) fail(400, 'This restaurant is not available'); if (!p.open) fail(400, `${p.name} is closed right now`);
    const want = (b.items || []).filter(x => parseInt(x.qty) > 0); if (!want.length) fail(400, 'Your cart is empty');
    const menu = await db.q("SELECT * FROM items WHERE partner_id=$1 AND kind='menu'", [p.id]);
    const lines = []; let sub = 0; const picked = [];
    for (const w of want) { const m = menu.find(x => x.id === Number(w.item_id)); if (!m || !m.available) fail(400, 'An item in your cart is sold out'); const qn = Math.min(20, parseInt(w.qty)); lines.push([`${qn} × ${m.name}`, num(m.price) * qn]); sub += num(m.price) * qn; picked.push({ name: m.name, qty: qn, price: num(m.price) }); }
    const pk = C.geocode(p.area, M.cc), dp = C.geocode(b.address || M.home, M.cc); const sf = shopFees(sub, pk, dp, user, M);
    lines.push(...sf.lines, ['Service fee', L(fees.food_service)]);
    return { partner_id: p.id, lines, title: p.name, sub: picked.map(x => `${x.qty} × ${x.name}`).join(', '), commission: r2(sub * num(p.commission ?? com.food)) + L(fees.food_service), driver_pay: sf.rider, details: { items: picked, address: clean(b.address || M.home, 80), eta: p.meta && p.meta.t, pickup: pk, drop: dp, km: sf.km, fee_delivery: sf.fee, fee_small: sf.small } };
  }
  if (service === 'rides') {
    const r = C.RIDES[parseInt(b.type)]; if (!r) fail(400, 'Pick a vehicle');
    const pickup = C.geocode(b.from, M.cc), drop = C.geocode(b.to, M.cc); const rt = await geo.route(pickup, drop);
    const f = rideFare(r.k, rt, M);
    return { lines: f.lines, label: 'Locked fare', title: `${r.k === 'tuk' ? M.tuk : r.n} ride`, sub: `${clean(b.from, 60)} → ${clean(b.to, 60)} · ${rt.km.toFixed(1)} km`, commission: r2(f.fare * com.rides), driver_pay: r2(f.fare * (1 - com.rides)), details: { type: r.n, vehicle: r.vehicle, from: clean(b.from, 80), to: clean(b.to, 80), when: b.when === 'later' ? 'later' : 'now', pickup, drop, km: rt.km, min: rt.min, route: rt.coords, route_source: rt.source } };
  }
  if (service === 'catering') {
    const pk = await db.one("SELECT i.*, p.name AS pname, p.active, p.country, p.commission AS pcom FROM items i JOIN partners p ON p.id=i.partner_id WHERE i.partner_id=$1 AND i.kind='package' ORDER BY i.sort LIMIT 1", [b.partner_id]);
    if (!pk || !pk.active || pk.country !== M.cc) fail(400, 'This caterer is not available');
    const st = C.STYLES[parseInt(b.style)] || C.STYLES[0]; const g = Math.min(2000, Math.max(10, parseInt(b.guests) || 100));
    const pp = r2(num(pk.price) * st[1]); const total = pp * g; const dep = r2(total * 0.25);
    const occ = C.OCCASIONS.includes(b.occ) ? b.occ : 'Wedding';
    return { partner_id: pk.partner_id, lines: [[`Deposit, 25% of ${total.toLocaleString('en-US')}`, dep]], label: 'Deposit', title: `${pk.pname} · ${occ}`, sub: `${g} guests · ${st[0]} · ${dd(b.date)} · ${clean(b.venue, 40)}`, commission: r2(total * num(pk.pcom ?? com.catering)), details: { occ, guests: g, style: st[0], per_plate: pp, total, deposit: dep, balance: total - dep, date: b.date, venue: clean(b.venue, 60) } };
  }
  if (service === 'rentals') {
    const v = await db.one("SELECT i.*, p.name AS pname, p.active, p.country, p.commission AS pcom FROM items i JOIN partners p ON p.id=i.partner_id WHERE i.id=$1 AND i.kind='vehicle'", [b.item_id]);
    if (!v || !v.active || !v.available || (v.country || 'LK') !== M.cc) fail(400, 'This vehicle is not available');
    const drv = b.mode === 'driver'; if (drv && v.meta && v.meta.self) fail(400, 'This vehicle is self-drive only');
    const need = (C.COUNTRIES[M.cc].rentDocs || []).filter(([k]) => M.cc === 'LK' || k === 'licence');
    if (strict && !drv && !need.every(([k]) => b.docs && b.docs[k])) fail(400, M.cc === 'LK' ? 'Upload your licence, International Driving Permit and AA Ceylon permit, or book with a driver' : 'Upload your driving licence, or book with a driver');
    const n = days(b.from, b.to); const lines = [[`${v.name} × ${n} day${n > 1 ? 's' : ''}`, num(v.price) * n]];
    if (drv) lines.push([`Driver × ${n} day${n > 1 ? 's' : ''}`, L(C.DRIVER_DAY) * n]);
    if (!drv && b.cdw) lines.push(['Damage waiver', L(C.CDW_DAY) * n]);
    const amt = lines.reduce((s, l) => s + l[1], 0);
    return { partner_id: v.partner_id, lines, title: `${v.name} ${drv ? 'with driver' : 'self-drive'}`, sub: `${dd(b.from)} to ${dd(b.to)} · ${clean(b.loc, 50)}`, commission: r2(amt * num(v.pcom ?? com.rentals)), details: { mode: drv ? 'driver' : 'self', from: b.from, to: b.to, loc: clean(b.loc, 60), days: n, vehicle: v.name, item_id: v.id, deposit_hold: drv ? 0 : L(25000), docs: drv ? null : b.docs } };
  }
  if (service === 'delivery') {
    const sz = C.SIZES[parseInt(b.size)] || C.SIZES[1]; const sp = C.SPEEDS[parseInt(b.speed)] || C.SPEEDS[1];
    const lines = [['Delivery fee', L(sz[1] + sp[1])]]; if (b.cod) lines.push(['Cash-on-delivery service', L(fees.cod_fee)]);
    const amt = lines.reduce((s, l) => s + l[1], 0);
    return { lines, title: `Parcel to ${clean(b.to, 40)}`, sub: `${sz[0]} · ${sp[0]}`, commission: r2(amt * com.delivery), driver_pay: r2(amt * (1 - com.delivery)), details: { from: clean(b.from, 80), to: clean(b.to, 80), size: sz[0], speed: sp[0], cod: !!b.cod, cod_amount: b.cod ? Math.max(0, parseInt(b.cod_amount) || 0) : 0, pickup: C.geocode(b.from, M.cc), drop: C.geocode(b.to, M.cc) } };
  }
  if (service === 'pharmacy') {
    if (b.request_id) {
      const rq = await db.one(`SELECT r.*, p.name AS pname, p.area, p.country, p.commission AS pcom, x.customer_id, x.patient, x.id AS rx_id, x.verdict FROM rx_requests r JOIN partners p ON p.id=r.partner_id JOIN prescriptions x ON x.id=r.prescription_id WHERE r.id=$1`, [b.request_id]);
      if (!rq || !user || rq.customer_id !== user.id || rq.country !== M.cc) fail(404, 'Quote not found');
      if (rq.status !== 'quoted') fail(400, rq.status === 'accepted' ? 'You already accepted this quote' : 'This quote is no longer open');
      if (rq.verdict === 'rejected') fail(400, 'This prescription was not accepted');
      const items = (rq.quote.items || []).filter(i => i.available !== false && num(i.qty) > 0);
      if (!items.length) fail(400, 'The pharmacy has none of these medicines in stock');
      const lines = items.map(i => [`${i.qty} × ${i.name}`, num(i.price) * num(i.qty)]); const sub = lines.reduce((a, l) => a + l[1], 0);
      const addr = clean(b.address || M.home, 80);
      const pk = C.geocode(rq.area, M.cc), dp = C.geocode(addr, M.cc); const sf = shopFees(sub, pk, dp, user, M); lines.push(...sf.lines);
      return { partner_id: rq.partner_id, lines, title: rq.pname, sub: `Prescription for ${rq.patient || 'customer'} · ${items.length} item${items.length > 1 ? 's' : ''}`, commission: r2(sub * num(rq.pcom ?? com.pharmacy ?? 0.08)), driver_pay: sf.rider, details: { rx: true, rx_id: rq.rx_id, request_id: rq.id, patient: rq.patient, items: items.map(i => ({ name: i.name, qty: num(i.qty), price: num(i.price) })), address: addr, pickup: pk, drop: dp, km: sf.km, fee_delivery: sf.fee, fee_small: sf.small } };
    }
    const p = await db.one("SELECT * FROM partners WHERE id=$1 AND type='pharmacy'", [b.partner_id]);
    if (!p || !p.active || p.country !== M.cc) fail(400, 'This pharmacy is not available');
    const want = (b.items || []).filter(x => parseInt(x.qty) > 0); if (!want.length) fail(400, 'Your basket is empty');
    const prods = await db.q("SELECT * FROM items WHERE partner_id=$1 AND kind='product'", [p.id]);
    const lines = []; let sub = 0; const picked = [];
    for (const w of want) { const m = prods.find(x => x.id === Number(w.item_id)); if (!m || !m.available) fail(400, 'An item in your basket is out of stock'); const qn = Math.min(20, parseInt(w.qty)); lines.push([`${qn} × ${m.name}`, num(m.price) * qn]); sub += num(m.price) * qn; picked.push({ name: m.name, qty: qn, price: num(m.price), rx_required: !!(m.meta && m.meta.rx_required) }); }
    const addr = clean(b.address || M.home, 80);
    const pk = C.geocode(p.area, M.cc), dp = C.geocode(addr, M.cc); const sf = shopFees(sub, pk, dp, user, M); lines.push(...sf.lines);
    // Medicines the pharmacy marked as prescription-only need an attached prescription that lists them.
    const needs = picked.filter(x => x.rx_required).map(x => x.name);
    let rxInfo = null, problem = null;
    if (needs.length) {
      const x = b.prescription_id ? await db.one('SELECT id, patient, verdict, reading, created_at FROM prescriptions WHERE id=$1 AND customer_id=$2', [b.prescription_id, user ? user.id : 0]) : null;
      if (!x) problem = `Attach a prescription for: ${needs.join(', ')}`;
      else if (x.verdict === 'rejected') problem = 'That prescription was not accepted. Attach a different one.';
      else {
        const r = x.reading || {}; const valid = SETTINGS.rx_valid_days || 30;
        const age = r.date ? Math.floor((Date.now() - Date.parse(r.date)) / 864e5) : Math.floor((Date.now() - new Date(x.created_at)) / 864e5);
        const meds = (r.medicines || []).map(m => String(m.name || '').toLowerCase());
        const key = n => String(n).toLowerCase().split(/[\s,]+/)[0];
        const missing = meds.length ? needs.filter(n => !meds.some(m => m.includes(key(n)) || key(n).includes(m.split(' ')[0]))) : [];
        if (age > valid) problem = `That prescription is ${age} days old. Prescriptions are accepted for ${valid} days.`;
        else if (missing.length) problem = `${missing.join(', ')} ${missing.length > 1 ? 'are' : 'is'} not on the attached prescription.`;
        rxInfo = { rx_id: x.id, patient: x.patient, verdict: x.verdict, read: meds.length > 0 };
      }
      if (problem && strict) fail(400, problem);
    }
    return { partner_id: p.id, lines, title: p.name, sub: picked.map(x => `${x.qty} × ${x.name}`).join(', '), needs_rx: needs, rx_problem: problem, commission: r2(sub * num(p.commission ?? com.pharmacy ?? 0.08)), driver_pay: sf.rider, details: { km: sf.km, fee_delivery: sf.fee, fee_small: sf.small, rx: !!(needs.length && rxInfo), rx_id: rxInfo && rxInfo.rx_id, patient: rxInfo && rxInfo.patient, rx_verdict: rxInfo && rxInfo.verdict, rx_items: needs, items: picked, address: addr, pickup: pk, drop: dp } };
  }
  fail(400, 'Unknown service');
}
const total = qt => qt.lines.reduce((s, l) => s + l[1], 0);

// ---------- auth ----------
app.post('/api/auth/otp', wrap(async (req, res) => {
  const phone = clean(req.body.phone, 20).replace(/\s/g, ''); if (!/^\+?\d{9,15}$/.test(phone)) fail(400, 'Enter a valid phone number');
  res.json({ ok: true, demo_code: DEMO_OTP });
}));
app.post('/api/auth/verify', wrap(async (req, res) => {
  const phone = clean(req.body.phone, 20).replace(/\s/g, ''); if (String(req.body.code) !== DEMO_OTP) fail(400, 'Wrong code. In this demo the code is ' + DEMO_OTP);
  let u = await db.one('SELECT * FROM users WHERE phone=$1', [phone]);
  if (!u) {
    if (req.body.app && req.body.app !== 'customer') fail(404, 'No account with this number. Use one of the demo accounts.');
    u = await db.one("INSERT INTO users(phone,name,role,wallet) VALUES($1,$2,'customer',2000) RETURNING *", [phone, clean(req.body.name, 60) || 'New customer']);
    await db.q("INSERT INTO wallet_tx(user_id,amount,kind,note) VALUES($1,2000,'credit','Welcome credit')", [u.id]);
  }
  const allowed = { customer: ['customer'], partner: ['partner'], driver: ['driver'], admin: ['admin', 'agent'] }[req.body.app] || null;
  if (allowed && !allowed.includes(u.role)) fail(403, `This number belongs to a ${u.role} account. Open the ${u.role === 'agent' ? 'admin' : u.role} app instead.`);
  if (!u.active) fail(403, 'This account is suspended');
  res.json({ token: jwt.sign({ id: u.id, role: u.role }, SECRET, { expiresIn: '30d' }), user: pubUser(u) });
}));
app.get('/api/demo-accounts', wrap(async (req, res) => {
  const rows = await db.q("SELECT u.phone, u.name, u.role, u.vehicle, u.country, p.name AS partner, p.type FROM users u LEFT JOIN partners p ON p.id=u.partner_id WHERE (u.role<>'customer' AND NOT (u.role='driver' AND u.sim)) OR u.phone IN ('+94770000001','+447700900123','+97455500101') ORDER BY (u.country<>'LK'), u.role, p.type, u.id");
  res.json(rows);
}));
app.get('/api/me', auth(), wrap(async (req, res) => {
  const out = pubUser(req.user);
  if (req.user.partner_id) out.partner = await db.one('SELECT * FROM partners WHERE id=$1', [req.user.partner_id]);
  if (req.user.role === 'driver') { out.hours_today = await hoursToday(req.user.id); out.max_hours = SETTINGS.max_hours || 10; }
  res.json(out);
}));
app.post('/api/me/lang', auth(), wrap(async (req, res) => { const l = ['en', 'si', 'ta', 'ur', 'bn', 'hi'].includes(req.body.lang) ? req.body.lang : 'en'; await db.q('UPDATE users SET lang=$1 WHERE id=$2', [l, req.user.id]); res.json({ ok: true }); }));
app.post('/api/me/pass', auth('customer'), wrap(async (req, res) => {
  const on = !!req.body.on; const price = SETTINGS.pass_price || 549;
  await db.tx(async t => {
    if (on && !req.user.pass) { if (num(req.user.wallet) < price) fail(400, `Top up at least Rs ${price} to join`); await walletMove(t, req.user.id, -price, 'payment', 'Serendi Pass, first month'); }
    await t.q('UPDATE users SET pass=$1 WHERE id=$2', [on, req.user.id]);
  });
  res.json(pubUser(await db.one('SELECT * FROM users WHERE id=$1', [req.user.id])));
}));

// ---------- catalog ----------
app.get('/api/catalog', wrap(async (req, res) => {
  const partners = await db.q('SELECT id,type,name,city,area,rating,meta,open,country FROM partners WHERE active ORDER BY id');
  const items = await db.q('SELECT i.id,i.partner_id,i.kind,i.name,i.price,i.meta,i.available FROM items i JOIN partners p ON p.id=i.partner_id WHERE p.active ORDER BY i.sort, i.id');
  const by = {}; for (const i of items) (by[i.partner_id] = by[i.partner_id] || []).push({ ...i, price: num(i.price) });
  const P = t => partners.filter(p => p.type === t).map(p => ({ ...p, rating: num(p.rating), items: by[p.id] || [] }));
  res.json({ hotels: P('hotel'), restaurants: P('restaurant'), caterers: P('caterer'), rentals: P('rental'), pharmacies: P('pharmacy'), delivery_pricing: SETTINGS.delivery_pricing, small_order: SETTINGS.small_order, rx_valid_days: SETTINGS.rx_valid_days || 30, ai_check: RX.aiOn(), flights: { AP: C.AP, DEST: C.DEST, AIR: C.AIR, ADDONS: C.FLIGHT_ADDONS, airport: SETTINGS.airport, CORRIDORS: C.CORRIDORS, AIRPORT_PLACE: C.AIRPORT_PLACE }, ride_pricing: SETTINGS.ride_pricing, rides: C.RIDES, sizes: C.SIZES, speeds: C.SPEEDS, occasions: C.OCCASIONS, styles: C.STYLES, driver_day: C.DRIVER_DAY, cdw_day: C.CDW_DAY, fees: SETTINGS.fees, pass_price: SETTINGS.pass_price, usd_rate: SETTINGS.usd_rate, flows: C.FLOWS, labels: C.STATUS_LABEL, places: C.PLACES.filter(p => p[4] === 'LK').map(p => p[0]),
    places_by: Object.fromEntries(Object.keys(C.COUNTRIES).map(cc => [cc, C.PLACES.filter(p => p[4] === cc).map(p => p[0])])),
    countries: Object.fromEntries(Object.keys(C.COUNTRIES).map(cc => { const M = market(cc); return [cc, { ...C.COUNTRIES[cc], k: M.k, open: M.open }]; })), fx: SETTINGS.fx, abroad: C.ABROAD, pay_labels: C.PAY_LABEL });
}));

// ---------- orders ----------
app.post('/api/rides/estimate', auth('customer', 'agent', 'admin'), wrap(async (req, res) => {
  const M = market(req.body.country); const pickup = C.geocode(req.body.from, M.cc), drop = C.geocode(req.body.to, M.cc); const rt = await geo.route(pickup, drop);
  res.json({ country: M.cc, currency: M.cur, km: rt.km, min: rt.min, source: rt.source, pickup, drop, route: rt.coords, options: C.RIDES.map((r, i) => ({ type: i, n: r.k === 'tuk' ? M.tuk : r.n, fare: rideFare(r.k, rt, M).fare })) });
}));
app.post('/api/quote', auth('customer', 'agent', 'admin'), wrap(async (req, res) => { const qt = await quote(req.body.service, req.body, req.user); const tot = total(qt); const pc = C.ABROAD.includes(req.body.pay_currency) ? req.body.pay_currency : null;
  res.json({ lines: qt.lines, total: tot, country: qt.market.cc, currency: qt.market.cur, sym: qt.market.sym, pay_methods: [...qt.market.pay, 'abroad'], abroad: pc ? { currency: pc, amount: +convert(tot, qt.market.cur, pc).toFixed(2) } : null, label: qt.label || 'Total', title: qt.title, sub: qt.sub, needs_rx: qt.needs_rx || [], rx_problem: qt.rx_problem || null, details: qt.details && qt.details.transfers ? { transfers: qt.details.transfers.map(({ route, ...x }) => x) } : undefined }); }));
app.post('/api/orders', auth('customer', 'agent', 'admin'), wrap(async (req, res) => {
  let customer = req.user;
  if (req.user.role !== 'customer') {
    const ph = clean(req.body.customer_phone, 20).replace(/\s/g, ''); if (!ph) fail(400, 'Enter the customer phone number');
    customer = await db.one('SELECT * FROM users WHERE phone=$1', [ph]);
    if (!customer) customer = await db.one("INSERT INTO users(phone,name,role) VALUES($1,$2,'customer') RETURNING *", [ph, clean(req.body.customer_name, 60) || 'Walk-in customer']);
    if (customer.role !== 'customer') fail(400, 'That number is not a customer account');
  }
  const service = req.body.service; const qt = await quote(service, req.body, customer, true); const amt = total(qt);
  const transfers = (qt.details && qt.details.transfers) || []; const tAmt = transfers.reduce((a, x) => a + x.price, 0); const childIds = [];
  const M = qt.market;
  const pay = [...M.pay, 'abroad'].includes(req.body.pay) ? req.body.pay : 'card';
  if (pay === 'cash' && !['food', 'rides', 'delivery', 'pharmacy'].includes(service)) fail(400, 'Cash is only for food, rides, parcels and pharmacy');
  // Paying from abroad: the card is charged in the payer's currency; the order and the partner stay in the market's currency.
  const payCur = pay === 'abroad' ? (C.ABROAD.includes(req.body.pay_currency) ? req.body.pay_currency : 'QAR') : M.cur;
  const payAmt = pay === 'abroad' ? +convert(amt, M.cur, payCur).toFixed(2) : amt;
  // Ordering for a family member: the order goes to their address and they get the updates by SMS.
  let recipient = null;
  if (req.body.family_id) { const f = await db.one('SELECT * FROM family WHERE id=$1 AND customer_id=$2', [req.body.family_id, customer.id]); if (f && f.relation !== 'Me') recipient = { id: f.id, name: f.name, relation: f.relation, phone: f.phone, address: f.address, country: f.country }; }
  const id = await db.tx(async t => {
    const fresh = await t.one('SELECT wallet FROM users WHERE id=$1 FOR UPDATE', [customer.id]);
    if (pay === 'wallet' && num(fresh.wallet) < amt) fail(400, 'Not enough wallet balance. Top up or pay by card.');
    const status = C.FLOWS[service][0];
    const o = await t.one(`INSERT INTO orders(service,customer_id,partner_id,booked_by,status,title,sub,amount,commission,driver_pay,pay_method,paid,details,country,currency,fx,pay_currency,pay_amount)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) RETURNING id`, [service, customer.id, qt.partner_id || null, req.user.role !== 'customer' ? req.user.id : null, status, qt.title, qt.sub, amt - tAmt, qt.commission || 0, qt.driver_pay || 0, pay, pay !== 'cash', { ...qt.details, lines: qt.lines, recipient }, M.cc, M.cur, M.toLKR, payCur, payAmt]);
    const prof = ['rides', 'delivery'].includes(service) ? r2(amt - tAmt - num(qt.driver_pay)) : profitOf(service, qt.commission || 0, qt.driver_pay || 0, qt.details || {});
    await t.q('UPDATE orders SET ref=$1, profit=$3 WHERE id=$2', ['SR' + (482000 + o.id), o.id, prof]);
    if (pay === 'wallet' && M.cc !== 'LK') fail(400, 'The Serendi Wallet is in rupees and works in Sri Lanka only. Pay by card.');
    if (pay === 'wallet') await walletMove(t, customer.id, -amt, 'payment', qt.title + (transfers.length ? ' with airport rides' : ''), o.id);
    for (const x of transfers) {
      const com = r2(x.price * num(SETTINGS.commission.rides)); const ref0 = 'SR' + (482000 + o.id);
      const c = await t.one(`INSERT INTO orders(service,customer_id,booked_by,status,title,sub,amount,commission,driver_pay,pay_method,paid,details,profit,country,currency,fx,pay_currency,pay_amount)
        VALUES('rides',$1,$2,'requested',$3,$4,$5,$6,$7,$8,true,$9,$6,$10,$11,$12,$13,$14) RETURNING id`, [customer.id, req.user.role !== 'customer' ? req.user.id : null, x.dir === 'to_airport' ? `Airport ride to ${x.airport}` : `Airport ride from ${x.airport}`, `${x.from} → ${x.to} · ${localTime(x.at, M)}`, x.price, com, x.price - com, pay,
        { type: x.vehicle === 'van' ? 'Van' : 'Car', vehicle: x.vehicle, from: x.from, to: x.to, when: 'later', scheduled_at: x.at, km: x.km, min: x.min, route: x.route, pickup: x.pickup, drop: x.drop, transfer_for: o.id, flight_ref: ref0, flight: x.flight, lines: [[`Airport ride, pre-booked with ${ref0}`, x.price]] }, M.cc, M.cur, M.toLKR, payCur, pay === 'abroad' ? +convert(x.price, M.cur, payCur).toFixed(2) : x.price]);
      await t.q('UPDATE orders SET ref=$1 WHERE id=$2', ['SR' + (482000 + c.id), c.id]);
      await event(t, c.id, 'requested', `Pre-booked with flight ${ref0} for ${localTime(x.at, M)}`, req.user.role);
      childIds.push(c.id);
    }
    if (childIds.length) await t.q("UPDATE orders SET details = details || jsonb_build_object('transfer_ids', $1::jsonb) WHERE id=$2", [JSON.stringify(childIds), o.id]);
    if (service === 'pharmacy' && qt.details.request_id) {
      const rq = await t.one("UPDATE rx_requests SET status='accepted', order_id=$1, updated_at=now() WHERE id=$2 AND status='quoted' RETURNING prescription_id", [o.id, qt.details.request_id]);
      if (!rq) fail(409, 'This quote is no longer open');
      const others = await t.q("UPDATE rx_requests SET status='closed', updated_at=now() WHERE prescription_id=$1 AND id<>$2 AND status IN ('new','quoted') RETURNING partner_id", [rq.prescription_id, qt.details.request_id]);
      for (const x of others) io.to('partner:' + x.partner_id).emit('rx', { closed: true });
    }
    await t.q('UPDATE users SET points = points + $1 WHERE id=$2', [Math.floor(amt * M.toLKR / 100), customer.id]);
    await event(t, o.id, status, req.user.role !== 'customer' ? 'Booked by ' + req.user.name : 'Placed in the app', req.user.role);
    if (pay === 'abroad') await event(t, o.id, status, `Paid from abroad by card: ${payCur} ${payAmt.toFixed(2)} (${money(amt, M)})`, 'system');
    if (recipient) await event(t, o.id, status, `For ${recipient.name} (${recipient.relation}). Updates sent by SMS to ${recipient.phone || 'their phone'}.`, 'system');
    return o.id;
  });
  for (const c of childIds) emitOrder(await getOrder(c), true);
  const o = await getOrder(id); emitOrder(o, true); res.json(o);
  if (childIds.length) setTimeout(() => dispatchTick().catch(() => {}), 1500);
}));
app.get('/api/orders/mine', auth('customer'), wrap(async (req, res) => { res.json((await db.q(ORDER_SQL + ' WHERE o.customer_id=$1 ORDER BY o.id DESC LIMIT 60', [req.user.id])).map(o => shape(o))); }));
app.get('/api/orders/:id', auth(), wrap(async (req, res) => {
  const o = await getOrder(parseInt(req.params.id)); if (!o) fail(404, 'Order not found');
  const u = req.user; const ok = ['admin', 'agent'].includes(u.role) || o.customer_id === u.id || (u.partner_id && o.partner_id === u.partner_id) || o.driver_id === u.id || (u.role === 'driver' && inPool(o));
  if (!ok) fail(403, 'Not your order'); res.json(o);
}));
async function doStatus(id, to, u) {
  await db.tx(async t => {
    const o = await t.one('SELECT * FROM orders WHERE id=$1 FOR UPDATE', [id]); if (!o) fail(404, 'Order not found');
    const tr = (C.TRANS[o.service] || []).find(x => x[0] === o.status && x[1] === to); if (!tr) fail(400, 'That step is not possible now');
    const role = u.role;
    if (!tr[2].includes(role)) fail(403, 'Your account cannot do this step');
    if (role === 'partner' && o.partner_id !== u.partner_id) fail(403, 'Not your order');
    if (role === 'driver' && o.driver_id !== u.id) fail(403, 'Accept the job first');
    if (C.SHOP.includes(o.service) && to === 'picked_up' && !o.driver_id) fail(400, 'No rider assigned yet');
    await t.q('UPDATE orders SET status=$1, updated_at=now() WHERE id=$2', [to, id]);
    let note = null;
    if (to === 'rejected' && o.paid && o.pay_method !== 'cash') { await walletMove(t, o.customer_id, num(o.amount), 'refund', 'Refund: ' + o.title, id); note = 'Declined. Full refund sent to the wallet.'; }
    if (o.service === 'food' && to === 'delivered') {
      const mins = (Date.now() - new Date(o.created_at).getTime()) / 60000;
      if (mins > 45) { const lc = (SETTINGS.fees || {}).late_credit || 150; await walletMove(t, o.customer_id, lc, 'credit', 'Late delivery credit', id); note = `Arrived after 45 minutes. Rs ${lc} credit added.`; }
    }
    if (o.service === 'pharmacy' && to === 'delivered' && (o.details || {}).rx) note = 'Rider checked the original prescription before handing over.';
    await event(t, id, to, note, u.name);
  });
  const o = await getOrder(id); emitOrder(o, true); io.to('admin').emit('fleet'); return o;
}
app.post('/api/orders/:id/status', auth('partner', 'driver', 'admin', 'agent'), wrap(async (req, res) => {
  res.json(await doStatus(parseInt(req.params.id), req.body.to, req.user));
}));
app.post('/api/orders/:id/cancel', auth('customer'), wrap(async (req, res) => {
  const id = parseInt(req.params.id);
  await db.tx(async t => {
    const o = await t.one('SELECT * FROM orders WHERE id=$1 AND customer_id=$2 FOR UPDATE', [id, req.user.id]); if (!o) fail(404, 'Order not found');
    if (o.status !== C.FLOWS[o.service][0]) fail(400, 'This order can no longer be cancelled in the app. Chat with support.');
    await t.q("UPDATE orders SET status='cancelled', updated_at=now() WHERE id=$1", [id]);
    const toWallet = o.paid && o.pay_method !== 'cash' && o.country === 'LK';
    if (toWallet) await walletMove(t, o.customer_id, num(o.amount), 'refund', 'Refund: ' + o.title, id);
    await event(t, id, 'cancelled', toWallet ? 'Cancelled by customer. Refund sent to the wallet.' : o.paid && o.pay_method !== 'cash' ? `Cancelled by customer. Refund sent back to the ${C.PAY_LABEL[o.pay_method] || 'card'}.` : 'Cancelled by customer', 'customer');
    await cancelTransfers(t, o, 'customer');
  });
  await emitTransfers(id);
  const o = await getOrder(id); emitOrder(o, true); res.json(o);
}));

// ---------- pharmacy: prescriptions, quotes, family, reminders ----------
const rxOut = x => ({ id: x.id, patient: x.patient, family_id: x.family_id, mime: x.mime, verdict: x.verdict, reason: x.reason, checks: x.checks, reading: x.reading, source: x.source, created_at: x.created_at });
async function rxDetail(id) {
  const x = await db.one('SELECT id, customer_id, family_id, patient, mime, verdict, reason, checks, reading, source, created_at FROM prescriptions WHERE id=$1', [id]); if (!x) return null;
  const reqs = await db.q('SELECT r.*, p.name AS pname, p.area, p.rating, p.meta FROM rx_requests r JOIN partners p ON p.id=r.partner_id WHERE r.prescription_id=$1 ORDER BY r.id', [id]);
  return { ...rxOut(x), customer_id: x.customer_id, requests: reqs.map(r => ({ id: r.id, partner_id: r.partner_id, pharmacy: r.pname, area: r.area, rating: num(r.rating), licence: r.meta && r.meta.licence, status: r.status, quote: r.quote, note: r.note, order_id: r.order_id, updated_at: r.updated_at })) };
}
app.get('/api/family', auth('customer'), wrap(async (req, res) => res.json(await db.q('SELECT * FROM family WHERE customer_id=$1 ORDER BY id', [req.user.id]))));
app.post('/api/family', auth('customer'), wrap(async (req, res) => {
  const name = clean(req.body.name, 60); if (!name) fail(400, 'Enter a name');
  const cc = C.COUNTRIES[req.body.country] ? req.body.country : 'LK';
  res.json(await db.one('INSERT INTO family(customer_id,name,relation,address,country,phone) VALUES($1,$2,$3,$4,$5,$6) RETURNING *', [req.user.id, name, clean(req.body.relation, 30) || 'Family', clean(req.body.address, 80) || C.COUNTRIES[cc].home, cc, clean(req.body.phone, 20) || null]));
}));
app.get('/api/reminders', auth('customer'), wrap(async (req, res) => res.json(await db.q("SELECT r.*, (r.due_on - (now() AT TIME ZONE 'Asia/Colombo')::date) AS days_left FROM reminders r WHERE customer_id=$1 AND NOT done ORDER BY due_on", [req.user.id]))));
app.post('/api/reminders', auth('customer'), wrap(async (req, res) => {
  const d = Math.min(120, Math.max(1, parseInt(req.body.days) || 30));
  res.json(await db.one("INSERT INTO reminders(customer_id,title,due_on,prescription_id) VALUES($1,$2,(now() + make_interval(days => $3))::date,$4) RETURNING *", [req.user.id, clean(req.body.title, 80) || 'Medicine refill', d, parseInt(req.body.prescription_id) || null]));
}));
app.post('/api/reminders/:id/done', auth('customer'), wrap(async (req, res) => { await db.q('UPDATE reminders SET done=true WHERE id=$1 AND customer_id=$2', [req.params.id, req.user.id]); res.json({ ok: true }); }));
app.post('/api/rx', auth('customer'), wrap(async (req, res) => {
  const mime = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(req.body.mime) ? req.body.mime : null; if (!mime) fail(400, 'Upload a photo (JPG or PNG) or a PDF');
  const buf = Buffer.from(String(req.body.data || ''), 'base64'); if (buf.length < 2000) fail(400, 'The file is empty or too small to read'); if (buf.length > 6e6) fail(400, 'The file is too large. Keep it under 6 MB.');
  let fam = null; if (req.body.family_id) fam = await db.one('SELECT * FROM family WHERE id=$1 AND customer_id=$2', [req.body.family_id, req.user.id]);
  const patient = fam ? fam.name : req.user.name;
  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  const prev = await db.q("SELECT x.id, EXISTS(SELECT 1 FROM rx_requests r JOIN orders o ON o.id=r.order_id WHERE r.prescription_id=x.id AND o.status NOT IN ('cancelled','rejected')) AS used FROM prescriptions x WHERE x.hash=$1", [hash]);
  const today = new Date().toISOString().slice(0, 10);
  let reading = null, source = 'ai';
  try { reading = await RX.aiRead(buf, mime); } catch (e) { console.error('AI reading', e.message); source = 'ai-failed'; }
  if (!reading && req.body.sample) { reading = RX.sampleReading(String(req.body.sample), patient, today); source = 'demo sample'; }
  let ev;
  if (reading) ev = RX.evaluate(reading, { today, patient, validDays: SETTINGS.rx_valid_days || 30, dispensed: prev.some(p => p.used), seenBefore: prev.length > 0 });
  else { reading = {}; ev = { verdict: 'review', reason: source === 'ai-failed' ? 'Automatic reading failed this time. A pharmacist will check the prescription.' : 'Automatic reading is switched off on this server (no AI key). A pharmacist will check the prescription.', checks: [{ key: 'ai', label: 'Automatic reading', state: 'warn', detail: 'Not available. The pharmacist reads it.' }] }; source = source === 'ai-failed' ? 'ai-failed' : 'none'; }
  const x = await db.one('INSERT INTO prescriptions(customer_id,family_id,patient,mime,file,hash,verdict,reason,checks,reading,source) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id', [req.user.id, fam ? fam.id : null, patient, mime, buf, hash, ev.verdict, ev.reason, JSON.stringify(ev.checks), reading, source]);
  io.to('admin').emit('rx'); res.json(await rxDetail(x.id));
}));
app.get('/api/rx/mine', auth('customer'), wrap(async (req, res) => {
  const xs = await db.q('SELECT id, customer_id, family_id, patient, mime, verdict, reason, checks, reading, source, created_at FROM prescriptions WHERE customer_id=$1 ORDER BY id DESC LIMIT 30', [req.user.id]);
  res.json(xs.map(rxOut));
}));
async function rxAllowed(u, id) {
  if (['admin', 'agent'].includes(u.role)) return true;
  if (u.role === 'customer') return !!(await db.one('SELECT 1 FROM prescriptions WHERE id=$1 AND customer_id=$2', [id, u.id]));
  if (u.role === 'partner') return !!(await db.one("SELECT 1 FROM rx_requests WHERE prescription_id=$1 AND partner_id=$2 UNION SELECT 1 FROM orders WHERE partner_id=$2 AND (details->>'rx_id')::int=$1", [id, u.partner_id]));
  if (u.role === 'driver') return !!(await db.one("SELECT 1 FROM orders WHERE driver_id=$1 AND service='pharmacy' AND (details->>'rx_id')::int=$2", [u.id, id]));
  return false;
}
app.get('/api/rx/:id', auth('customer', 'admin', 'agent', 'partner'), wrap(async (req, res) => {
  const id = parseInt(req.params.id); if (!(await rxAllowed(req.user, id))) fail(403, 'Not your prescription');
  const d = await rxDetail(id); if (req.user.role === 'partner') d.requests = d.requests.filter(r => r.partner_id === req.user.partner_id); res.json(d);
}));
app.get('/api/rx/:id/file', auth(), wrap(async (req, res) => {
  const id = parseInt(req.params.id); if (!(await rxAllowed(req.user, id))) fail(403, 'Not allowed');
  const x = await db.one('SELECT mime, file FROM prescriptions WHERE id=$1', [id]); if (!x) fail(404, 'Not found');
  res.set('Content-Type', x.mime).set('Cache-Control', 'private, no-store').send(x.file);
}));
app.post('/api/rx/:id/send', auth('customer'), wrap(async (req, res) => {
  const id = parseInt(req.params.id);
  const x = await db.one('SELECT * FROM prescriptions WHERE id=$1 AND customer_id=$2', [id, req.user.id]); if (!x) fail(404, 'Prescription not found');
  if (x.verdict === 'rejected') fail(400, 'This prescription was not accepted, so it cannot be sent to pharmacies');
  const ids = [...new Set((req.body.partner_ids || []).map(Number))].slice(0, 5); if (!ids.length) fail(400, 'Choose at least one pharmacy');
  const ph = await db.q("SELECT id, name FROM partners WHERE type='pharmacy' AND active AND id = ANY($1)", [ids]); if (!ph.length) fail(400, 'Choose at least one pharmacy');
  for (const p of ph) {
    const open = await db.one("SELECT id FROM rx_requests WHERE prescription_id=$1 AND partner_id=$2 AND status IN ('new','quoted')", [id, p.id]); if (open) continue;
    await db.q('INSERT INTO rx_requests(prescription_id,partner_id,note) VALUES($1,$2,$3)', [id, p.id, clean(req.body.note, 200) || null]);
    io.to('partner:' + p.id).emit('rx', { new: true, patient: x.patient, customer: req.user.name, verdict: x.verdict });
  }
  io.to('admin').emit('rx'); res.json(await rxDetail(id));
}));
app.get('/api/partner/rx', auth('partner'), wrap(async (req, res) => {
  const rows = await db.q(`SELECT r.*, x.patient, x.verdict, x.reason, x.checks, x.reading, x.source, x.mime, x.created_at AS uploaded_at, u.name AS customer_name
    FROM rx_requests r JOIN prescriptions x ON x.id=r.prescription_id JOIN users u ON u.id=x.customer_id WHERE r.partner_id=$1 ORDER BY r.id DESC LIMIT 60`, [req.user.partner_id]);
  res.json(rows);
}));
app.post('/api/partner/rx/:id/quote', auth('partner'), wrap(async (req, res) => {
  const r = await db.one('SELECT r.*, x.customer_id FROM rx_requests r JOIN prescriptions x ON x.id=r.prescription_id WHERE r.id=$1 AND r.partner_id=$2', [req.params.id, req.user.partner_id]); if (!r) fail(404, 'Request not found');
  if (!['new', 'quoted'].includes(r.status)) fail(400, 'This request is closed');
  const items = (req.body.items || []).map(i => ({ name: clean(i.name, 80), qty: Math.max(0, Math.min(500, parseInt(i.qty) || 0)), price: Math.max(0, num(i.price)), available: i.available !== false })).filter(i => i.name);
  if (!items.some(i => i.available && i.qty > 0 && i.price > 0)) fail(400, 'Add at least one available medicine with a quantity and price');
  const total = items.filter(i => i.available).reduce((a, i) => a + i.qty * i.price, 0);
  await db.q("UPDATE rx_requests SET status='quoted', quote=$1, updated_at=now() WHERE id=$2", [{ items, total, note: clean(req.body.note, 200), pharmacist: req.user.name }, r.id]);
  io.to('user:' + r.customer_id).emit('rx', { id: r.prescription_id, quote: true }); io.to('admin').emit('rx'); res.json({ ok: true });
}));
app.post('/api/partner/rx/:id/decline', auth('partner'), wrap(async (req, res) => {
  const r = await db.one('SELECT r.*, x.customer_id FROM rx_requests r JOIN prescriptions x ON x.id=r.prescription_id WHERE r.id=$1 AND r.partner_id=$2', [req.params.id, req.user.partner_id]); if (!r) fail(404, 'Request not found');
  if (!['new', 'quoted'].includes(r.status)) fail(400, 'This request is closed');
  await db.q("UPDATE rx_requests SET status='declined', quote=$1, updated_at=now() WHERE id=$2", [{ reason: clean(req.body.reason, 200) || 'Declined by the pharmacist' }, r.id]);
  io.to('user:' + r.customer_id).emit('rx', { id: r.prescription_id }); io.to('admin').emit('rx'); res.json({ ok: true });
}));
app.post('/api/admin/ai-test', auth('admin'), wrap(async (req, res) => {
  if (!RX.aiOn()) return res.json({ ok: false, message: 'No ANTHROPIC_API_KEY is set on the server.' });
  try { const r = await RX.aiRead(Buffer.from(req.body.data || '', 'base64'), 'image/jpeg'); res.json({ ok: true, message: r && r.is_prescription ? `Working. Read ${((r.medicines || []).length)} medicines from the test prescription.` : 'Connected, but the test image was not read as a prescription.' }); }
  catch (e) { res.json({ ok: false, message: 'The AI key did not work: ' + e.message }); }
}));
app.get('/api/admin/rx', auth('admin', 'agent'), wrap(async (req, res) => {
  res.json(await db.q(`SELECT x.id, x.patient, x.verdict, x.reason, x.checks, x.reading, x.source, x.mime, x.created_at, u.name AS customer_name, u.phone AS customer_phone,
    (SELECT json_agg(json_build_object('pharmacy', p.name, 'status', r.status, 'order_id', r.order_id) ORDER BY r.id) FROM rx_requests r JOIN partners p ON p.id=r.partner_id WHERE r.prescription_id=x.id) AS requests
    FROM prescriptions x JOIN users u ON u.id=x.customer_id ORDER BY x.id DESC LIMIT 100`));
}));

// ---------- wallet & support ----------
app.post('/api/wallet/topup', auth('customer'), wrap(async (req, res) => {
  const a = Math.min(200000, Math.max(100, parseInt(req.body.amount) || 0));
  await db.tx(t => walletMove(t, req.user.id, a, 'topup', req.body.method === 'card' ? 'Card top-up' : 'LankaQR top-up'));
  res.json(pubUser(await db.one('SELECT * FROM users WHERE id=$1', [req.user.id])));
}));
app.get('/api/wallet/tx', auth('customer'), wrap(async (req, res) => { res.json((await db.q('SELECT * FROM wallet_tx WHERE user_id=$1 ORDER BY id DESC LIMIT 40', [req.user.id])).map(x => ({ ...x, amount: num(x.amount) }))); }));
app.get('/api/support', auth('customer', 'admin', 'agent'), wrap(async (req, res) => {
  const cid = req.user.role === 'customer' ? req.user.id : parseInt(req.query.customer_id);
  res.json(await db.q('SELECT * FROM support WHERE customer_id=$1 ORDER BY id', [cid]));
}));
app.post('/api/support', auth('customer', 'admin', 'agent'), wrap(async (req, res) => {
  const body = clean(req.body.body, 1000); if (!body) fail(400, 'Type a message');
  const cust = req.user.role === 'customer'; const cid = cust ? req.user.id : parseInt(req.body.customer_id);
  const m = await db.one('INSERT INTO support(customer_id,from_role,author,body) VALUES($1,$2,$3,$4) RETURNING *', [cid, cust ? 'customer' : 'admin', cust ? req.user.name : 'Serendi support', body]);
  io.to('user:' + cid).emit('support', m); io.to('admin').emit('support', m); res.json(m);
}));

// ---------- partner ----------
app.get('/api/partner/orders', auth('partner'), wrap(async (req, res) => { res.json((await db.q(ORDER_SQL + ' WHERE o.partner_id=$1 ORDER BY o.id DESC LIMIT 80', [req.user.partner_id])).map(o => shape(o))); }));
app.get('/api/partner/items', auth('partner'), wrap(async (req, res) => { res.json((await db.q('SELECT * FROM items WHERE partner_id=$1 ORDER BY sort, id', [req.user.partner_id])).map(i => ({ ...i, price: num(i.price) }))); }));
app.post('/api/partner/items', auth('partner'), wrap(async (req, res) => {
  const p = await db.one('SELECT type FROM partners WHERE id=$1', [req.user.partner_id]);
  const kind = { hotel: 'room', restaurant: 'menu', caterer: 'package', rental: 'vehicle', pharmacy: 'product' }[p.type];
  const name = clean(req.body.name, 80); const price = Math.max(0, num(req.body.price)); if (!name || !price) fail(400, 'Enter a name and a price');
  const it = await db.one('INSERT INTO items(partner_id,kind,name,price,sort,meta) VALUES($1,$2,$3,$4,999,$5) RETURNING *', [req.user.partner_id, kind, name, price, kind === 'vehicle' ? { k: clean(req.body.note, 60) || 'Vehicle' } : kind === 'product' ? { rx_required: !!req.body.rx_required } : {}]);
  res.json({ ...it, price: num(it.price) });
}));
app.patch('/api/partner/items/:id', auth('partner'), wrap(async (req, res) => {
  const it = await db.one('SELECT * FROM items WHERE id=$1 AND partner_id=$2', [req.params.id, req.user.partner_id]); if (!it) fail(404, 'Item not found');
  const price = req.body.price !== undefined ? Math.max(1, num(req.body.price)) : num(it.price);
  const available = req.body.available !== undefined ? !!req.body.available : it.available;
  const meta = { ...(it.meta || {}) }; if (req.body.rx_required !== undefined && it.kind === 'product') meta.rx_required = !!req.body.rx_required;
  const u = await db.one('UPDATE items SET price=$1, available=$2, meta=$3 WHERE id=$4 RETURNING *', [price, available, meta, it.id]);
  io.emit('catalog'); res.json({ ...u, price: num(u.price) });
}));
app.post('/api/partner/open', auth('partner'), wrap(async (req, res) => { await db.q('UPDATE partners SET open=$1 WHERE id=$2', [!!req.body.open, req.user.partner_id]); io.emit('catalog'); res.json({ ok: true }); }));
app.get('/api/partner/earnings', auth('partner'), wrap(async (req, res) => {
  const r = await db.one(`SELECT COUNT(*)::int AS orders, COALESCE(SUM(amount),0) AS gross, COALESCE(SUM(commission),0) AS commission,
    COALESCE(SUM(CASE WHEN created_at > now() - interval '1 day' THEN amount END),0) AS today
    FROM orders WHERE partner_id=$1 AND status NOT IN ('cancelled','rejected')`, [req.user.partner_id]);
  const p = await db.one('SELECT type, commission FROM partners WHERE id=$1', [req.user.partner_id]);
  const svc = { hotel: 'hotels', restaurant: 'food', caterer: 'catering', rental: 'rentals', pharmacy: 'pharmacy' }[p.type];
  res.json({ orders: r.orders, gross: num(r.gross), commission: num(r.commission), net: num(r.gross) - num(r.commission), today: num(r.today), rate: num(p.commission ?? SETTINGS.commission[svc]), payout: 'Every 48 hours to your bank account' });
}));

// ---------- driver ----------
app.post('/api/driver/online', auth('driver'), wrap(async (req, res) => {
  const on = !!req.body.online;
  await db.tx(async t => {
    await t.q('UPDATE users SET online=$1 WHERE id=$2', [on, req.user.id]);
    const open = await t.one('SELECT id FROM driver_shifts WHERE driver_id=$1 AND ended_at IS NULL ORDER BY id DESC LIMIT 1', [req.user.id]);
    if (on && !open) await t.q('INSERT INTO driver_shifts(driver_id) VALUES($1)', [req.user.id]);
    if (!on && open) await t.q('UPDATE driver_shifts SET ended_at=now() WHERE driver_id=$1 AND ended_at IS NULL', [req.user.id]);
  });
  io.to('admin').emit('drivers'); io.to('admin').emit('fleet');
  res.json({ online: on, hours_today: await hoursToday(req.user.id) });
}));
let fleetPing = 0;
const pingFleet = () => { const n = Date.now(); if (n - fleetPing > 1500) { fleetPing = n; io.to('admin').emit('fleet'); } };
app.post('/api/driver/location', auth('driver'), wrap(async (req, res) => {
  const lat = Number(req.body.lat), lng = Number(req.body.lng);
  if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) fail(400, 'Bad location');
  await db.q('UPDATE users SET lat=$1, lng=$2, loc_at=now() WHERE id=$3', [lat, lng, req.user.id]);
  await trackPos(req.user.id, lat, lng);
  pingFleet(); res.json({ ok: true });
}));
app.get('/api/driver/jobs', auth('driver'), wrap(async (req, res) => {
  const pool = await db.q(ORDER_SQL + ` WHERE o.driver_id IS NULL AND o.country=$1 AND ((o.service='rides' AND o.status='requested') OR (o.service='delivery' AND o.status='placed') OR (o.service='food' AND o.status IN ('accepted','preparing','ready')) OR (o.service='pharmacy' AND o.status IN ('paid','packing','ready'))) ORDER BY o.priority DESC, o.id`, [req.user.country || 'LK']);
  const mine = await db.q(ORDER_SQL + " WHERE o.driver_id=$1 AND o.status NOT IN ('completed','delivered','cancelled','rejected') ORDER BY o.id", [req.user.id]);
  await closeStaleBids();
  const bids = await db.q("SELECT id, order_id, ask, counter, status FROM pay_bids WHERE driver_id=$1 AND created_at > now() - interval '2 hours' ORDER BY id DESC", [req.user.id]);
  res.json({ pool: pool.map(o => shape(o)), mine: mine.map(o => shape(o)), bids: bids.map(b => ({ ...b, ask: num(b.ask), counter: b.counter === null ? null : num(b.counter) })), max_multiple: SETTINGS.negotiation.max_multiple, auto_pct: SETTINGS.negotiation.auto_pct });
}));
app.post('/api/driver/jobs/:id/accept', auth('driver'), wrap(async (req, res) => {
  const id = parseInt(req.params.id);
  await db.tx(async t => {
    const o = await t.one('SELECT * FROM orders WHERE id=$1 FOR UPDATE', [id]); if (!o || !inPool(o)) fail(409, 'Another driver took this job');
    if (o.country !== (req.user.country || 'LK')) fail(400, 'This job is in another country');
    const next = C.SHOP.includes(o.service) ? o.status : 'accepted';
    await t.q("UPDATE orders SET driver_id=$1, status=$2, priority=false, details = details - 'pickup_route', updated_at=now() WHERE id=$3", [req.user.id, next, id]);
    await event(t, id, next, `${req.user.name} accepted${req.user.plate ? ' · ' + req.user.plate : ''}`, req.user.name);
  });
  const o = await getOrder(id); emitOrder(o, true); res.json(o);
}));
app.post('/api/driver/jobs/:id/release', auth('driver'), wrap(async (req, res) => {
  const id = parseInt(req.params.id); const credit = (SETTINGS.fees || {}).cancel_credit || 200;
  await db.tx(async t => {
    const o = await t.one('SELECT * FROM orders WHERE id=$1 AND driver_id=$2 FOR UPDATE', [id, req.user.id]); if (!o) fail(404, 'Job not found');
    if (!['accepted', 'preparing', 'ready', 'arrived', 'paid', 'packing'].includes(o.status)) fail(400, 'You can no longer cancel this job');
    const back = o.service === 'rides' ? 'requested' : o.service === 'delivery' ? 'placed' : o.status;
    await t.q('UPDATE orders SET driver_id=NULL, status=$1, priority=true, updated_at=now() WHERE id=$2', [back, id]);
    await walletMove(t, o.customer_id, credit, 'credit', 'Driver cancelled: Serendi Promise credit', id);
    await event(t, id, back, `Driver cancelled. Rs ${credit} credit added and you are first in line for the next driver.`, req.user.name);
  });
  const o = await getOrder(id); emitOrder(o, true); res.json(o);
}));
app.get('/api/driver/earnings', auth('driver'), wrap(async (req, res) => {
  const r = await db.one(`SELECT COUNT(*) FILTER (WHERE created_at > now() - interval '1 day')::int AS today_jobs,
    COALESCE(SUM(driver_pay) FILTER (WHERE created_at > now() - interval '1 day'),0) AS today, COALESCE(SUM(driver_pay),0) AS total, COUNT(*)::int AS jobs
    FROM orders WHERE driver_id=$1 AND status IN ('completed','delivered')`, [req.user.id]);
  res.json({ today_jobs: r.today_jobs, today: num(r.today), total: num(r.total), jobs: r.jobs, commission: SETTINGS.commission.rides });
}));

// ---------- admin ----------
const staff = auth('admin', 'agent');
app.get('/api/admin/stats', staff, wrap(async (req, res) => {
  // All totals in LKR: each order's amount times its fx (LKR per unit of its currency).
  const byCountry = await db.q(`SELECT country, currency, COUNT(*)::int AS orders, COALESCE(SUM(amount),0) AS gmv_local, COALESCE(SUM(amount*fx),0) AS gmv, COALESCE(SUM(COALESCE(profit, commission)*fx),0) AS revenue, COUNT(*) FILTER (WHERE pay_method='abroad')::int AS from_abroad FROM orders WHERE status NOT IN ('cancelled','rejected') AND created_at > now() - interval '30 days' GROUP BY country, currency ORDER BY gmv DESC`);
  const byService = await db.q(`SELECT service, COUNT(*)::int AS orders, COALESCE(SUM(amount*fx),0) AS gmv, COALESCE(SUM(COALESCE(profit, commission)*fx),0) AS revenue FROM orders WHERE status NOT IN ('cancelled','rejected') AND created_at > now() - interval '30 days' GROUP BY service ORDER BY gmv DESC`);
  const daily = await db.q(`SELECT to_char(date_trunc('day', created_at),'YYYY-MM-DD') AS day, COUNT(*)::int AS orders, COALESCE(SUM(amount*fx),0) AS gmv FROM orders WHERE status NOT IN ('cancelled','rejected') AND created_at > now() - interval '14 days' GROUP BY 1 ORDER BY 1`);
  const today = await db.one(`SELECT COUNT(*)::int AS orders, COALESCE(SUM(amount*fx),0) AS gmv, COALESCE(SUM(COALESCE(profit, commission)*fx),0) AS revenue FROM orders WHERE status NOT IN ('cancelled','rejected') AND created_at > date_trunc('day', now())`);
  const losses = await db.one(`SELECT COUNT(*)::int AS n FROM orders WHERE status NOT IN ('cancelled','rejected') AND profit < 0 AND created_at > now() - interval '30 days'`);
  await closeStaleBids(); const bids = await db.one(`SELECT COUNT(*)::int AS n FROM pay_bids WHERE status='pending'`);
  const live = await db.one(`SELECT COUNT(*)::int AS n FROM orders WHERE status NOT IN ('completed','delivered','returned','cancelled','rejected')`);
  const drivers = await db.one(`SELECT COUNT(*) FILTER (WHERE online)::int AS online, COUNT(*)::int AS total FROM users WHERE role='driver'`);
  const customers = await db.one(`SELECT COUNT(*)::int AS n FROM users WHERE role='customer'`);
  const cancels = await db.one(`SELECT COUNT(*)::int AS n FROM order_events WHERE note LIKE 'Driver cancelled%' AND created_at > now() - interval '30 days'`);
  res.json({ byCountry: byCountry.map(x => ({ ...x, gmv_local: num(x.gmv_local), gmv: num(x.gmv), revenue: num(x.revenue), name: (C.COUNTRIES[x.country] || {}).n, flag: (C.COUNTRIES[x.country] || {}).flag })), byService: byService.map(x => ({ ...x, gmv: num(x.gmv), revenue: num(x.revenue) })), daily: daily.map(x => ({ ...x, gmv: num(x.gmv) })), today: { ...today, gmv: num(today.gmv), revenue: num(today.revenue) }, live: live.n, drivers, customers: customers.n, driver_cancels: cancels.n, losses: losses.n, bids_pending: bids.n });
}));
app.get('/api/admin/orders', staff, wrap(async (req, res) => {
  const w = []; const p = [];
  if (req.query.service) { p.push(req.query.service); w.push('o.service=$' + p.length); }
  if (req.query.country) { p.push(req.query.country); w.push('o.country=$' + p.length); }
  if (req.query.state === 'live') w.push("o.status NOT IN ('completed','delivered','returned','cancelled','rejected')");
  if (req.query.q) { p.push('%' + req.query.q + '%'); w.push(`(o.ref ILIKE $${p.length} OR c.name ILIKE $${p.length} OR c.phone ILIKE $${p.length} OR o.title ILIKE $${p.length})`); }
  res.json((await db.q(ORDER_SQL + (w.length ? ' WHERE ' + w.join(' AND ') : '') + ' ORDER BY o.id DESC LIMIT 150', p)).map(o => shape(o)));
}));
app.post('/api/admin/orders/:id/refund', staff, wrap(async (req, res) => {
  const id = parseInt(req.params.id);
  await db.tx(async t => {
    const o = await t.one('SELECT * FROM orders WHERE id=$1 FOR UPDATE', [id]); if (!o) fail(404, 'Order not found');
    if (['cancelled', 'rejected'].includes(o.status)) fail(400, 'Already cancelled');
    await t.q("UPDATE orders SET status='cancelled', updated_at=now() WHERE id=$1", [id]);
    if (o.paid && o.pay_method !== 'cash' && o.country === 'LK') await walletMove(t, o.customer_id, num(o.amount), 'refund', 'Refund: ' + o.title, id);
    await event(t, id, 'cancelled', `Cancelled and refunded by ${req.user.name}${o.country !== 'LK' && o.paid && o.pay_method !== 'cash' ? ` to the ${C.PAY_LABEL[o.pay_method] || 'card'}` : ''}`, req.user.name);
    await cancelTransfers(t, o, req.user.name);
  });
  await emitTransfers(id);
  const o = await getOrder(id); emitOrder(o, true); res.json(o);
}));
app.get('/api/admin/partners', staff, wrap(async (req, res) => {
  res.json((await db.q(`SELECT p.*, (SELECT COUNT(*)::int FROM orders o WHERE o.partner_id=p.id) AS orders, (SELECT COALESCE(SUM(amount),0) FROM orders o WHERE o.partner_id=p.id AND o.status NOT IN ('cancelled','rejected')) AS gmv,
    (SELECT phone FROM users u WHERE u.partner_id=p.id LIMIT 1) AS login FROM partners p ORDER BY p.type, p.id`)).map(p => ({ ...p, gmv: num(p.gmv), rating: num(p.rating), commission: p.commission === null ? null : num(p.commission) })));
}));
app.patch('/api/admin/partners/:id', auth('admin'), wrap(async (req, res) => {
  const p = await db.one('SELECT * FROM partners WHERE id=$1', [req.params.id]); if (!p) fail(404, 'Partner not found');
  const active = req.body.active !== undefined ? !!req.body.active : p.active;
  const com = req.body.commission === null || req.body.commission === '' ? null : req.body.commission !== undefined ? Math.min(0.5, Math.max(0, num(req.body.commission))) : p.commission;
  await db.q('UPDATE partners SET active=$1, commission=$2 WHERE id=$3', [active, com, p.id]); io.emit('catalog'); res.json({ ok: true });
}));
app.get('/api/admin/users', staff, wrap(async (req, res) => {
  const role = ['customer', 'driver'].includes(req.query.role) ? req.query.role : 'customer';
  res.json((await db.q(`SELECT u.*, (SELECT COUNT(*)::int FROM orders o WHERE o.customer_id=u.id OR o.driver_id=u.id) AS orders,
    (SELECT COALESCE(SUM(driver_pay),0) FROM orders o WHERE o.driver_id=u.id AND o.status IN ('completed','delivered')) AS earned,
    (SELECT COUNT(*)::int FROM orders o WHERE o.driver_id=u.id AND o.status IN ('completed','delivered') AND o.updated_at > ${DAY0}) AS trips_today,
    COALESCE(hh.h, 0) AS hours_today FROM users u LEFT JOIN (${HOURS_SQL}) hh ON hh.driver_id=u.id WHERE role=$1 ORDER BY u.sim, u.id`, [role])).map(u => ({ ...pubUser(u), active: u.active, sim: u.sim, orders: u.orders, earned: num(u.earned), trips_today: u.trips_today, hours_today: +Number(u.hours_today).toFixed(2), created_at: u.created_at })));
}));
app.patch('/api/admin/users/:id', auth('admin'), wrap(async (req, res) => { await db.q("UPDATE users SET active=$1 WHERE id=$2 AND role IN ('customer','driver')", [!!req.body.active, req.params.id]); res.json({ ok: true }); }));

// ---------- fleet control ----------
const ACTIVE_SQL = "o.status NOT IN ('completed','delivered','returned','cancelled','rejected') AND NOT (o.status='accepted' AND o.details ? 'scheduled_at' AND (o.details->>'scheduled_at')::timestamptz > now() + interval '90 minutes')";
function vehicleFits(o, v) { const d = o.details || {}; if (o.service === 'rides') return (d.vehicle || 'car') === v || (d.vehicle === 'car' && v === 'van'); return ['bike', 'tuk', 'car'].includes(v); }
async function fleetData() {
  const drivers = await db.q(`SELECT u.id, u.name, u.phone, u.country, u.vehicle, u.plate, u.online, u.lat, u.lng, u.loc_at, u.sim, u.active, COALESCE(hh.h,0) AS hours_today,
    (SELECT COUNT(*)::int FROM orders o WHERE o.driver_id=u.id AND o.status IN ('completed','delivered') AND o.updated_at > ${DAY0}) AS trips_today,
    (SELECT COALESCE(SUM(driver_pay),0) FROM orders o WHERE o.driver_id=u.id AND o.status IN ('completed','delivered') AND o.updated_at > ${DAY0}) AS earned_today
    FROM users u LEFT JOIN (${HOURS_SQL}) hh ON hh.driver_id=u.id WHERE u.role='driver' AND u.active ORDER BY u.id`);
  const jobs = await db.q(`SELECT o.id, o.ref, o.service, o.status, o.title, o.driver_id, o.details FROM orders o WHERE o.driver_id IS NOT NULL AND ${ACTIVE_SQL}`);
  const max = SETTINGS.max_hours || 10;
  const D = drivers.map(d => { const job = jobs.find(j => j.driver_id === d.id); const st = !d.online ? 'offline' : job ? 'on_job' : 'available';
    return { ...d, hours_today: +Number(d.hours_today).toFixed(2), earned_today: num(d.earned_today), status: st, tired: Number(d.hours_today) >= max, job: job ? { id: job.id, ref: job.ref, service: job.service, status: job.status, status_label: C.STATUS_LABEL[job.status], title: job.title, pickup: job.details.pickup, drop: job.details.drop } : null }; });
  const pool = await db.q(ORDER_SQL + ` WHERE o.driver_id IS NULL AND ((o.service='rides' AND o.status='requested') OR (o.service='delivery' AND o.status='placed') OR (o.service='food' AND o.status IN ('accepted','preparing','ready')) OR (o.service='pharmacy' AND o.status IN ('paid','packing','ready'))) ORDER BY o.priority DESC, o.id`);
  const free = D.filter(d => d.status === 'available' && d.lat != null);
  // Only drivers in the same country, within 40 km of the pickup, are offered a job.
  const requests = pool.map(o => { const p = (o.details || {}).pickup || C.geocode(o.sub, o.country);
    const near = free.filter(d => d.country === o.country && C.km(p, d) <= 40).map(d => { const k = C.km(p, d); return { driver_id: d.id, name: d.name, vehicle: d.vehicle, plate: d.plate, km: +k.toFixed(1), eta: Math.round(k / 22 * 60) + 2, fits: vehicleFits(o, d.vehicle), tired: d.tired }; })
      .sort((a, b) => (b.fits - a.fits) || (a.tired - b.tired) || (a.km - b.km)).slice(0, 3);
    return { id: o.id, ref: o.ref, country: o.country, currency: o.currency, service: o.service, status: o.status, status_label: C.STATUS_LABEL[o.status], title: o.title, sub: o.sub, customer_name: o.customer_name, priority: o.priority, created_at: o.created_at, scheduled_at: (o.details || {}).scheduled_at || null, flight_ref: (o.details || {}).flight_ref || null, driver_pay: num(o.driver_pay), profit: profitNow(o), trip_km: (o.details || {}).km || null, pickup: p, drop: (o.details || {}).drop, needs: o.service === 'rides' ? (o.details.vehicle || 'car') : 'bike, tuk or car', nearest: near };
  });
  return { drivers: D, requests, max_hours: max, updated: new Date().toISOString() };
}
app.get('/api/admin/fleet', staff, wrap(async (req, res) => res.json(await fleetData())));
app.post('/api/admin/orders/:id/assign', staff, wrap(async (req, res) => {
  const id = parseInt(req.params.id);
  let driverId = parseInt(req.body.driver_id);
  if (!driverId) { const f = await fleetData(); const r = f.requests.find(x => x.id === id); if (!r || !r.nearest.length) fail(400, 'No free driver nearby right now'); driverId = r.nearest[0].driver_id; }
  const d = await db.one('SELECT name, plate, lat, lng FROM users WHERE id=$1', [driverId]); const o0 = await db.one('SELECT details FROM orders WHERE id=$1', [id]);
  const dist = d && o0 ? C.km((o0.details || {}).pickup, d) : null;
  res.json(await giveJob(id, driverId, null, `Assigned by ${req.user.name} to ${d ? d.name : 'driver'}${d && d.plate ? ' · ' + d.plate : ''}${dist != null ? `, ${dist.toFixed(1)} km away` : ''}`, req.user.name));
}));
app.get('/api/admin/support', staff, wrap(async (req, res) => {
  res.json(await db.q(`SELECT DISTINCT ON (s.customer_id) s.customer_id, u.name, u.phone, s.body, s.from_role, s.created_at FROM support s JOIN users u ON u.id=s.customer_id ORDER BY s.customer_id, s.id DESC`));
}));
app.get('/api/admin/settings', staff, wrap(async (req, res) => res.json(SETTINGS)));
app.put('/api/admin/settings', auth('admin'), wrap(async (req, res) => {
  const b = req.body || {};
  if (b.commission) { const c = {}; for (const k of Object.keys(C.FLOWS)) c[k] = Math.min(0.5, Math.max(0, num(b.commission[k] ?? SETTINGS.commission[k]))); await db.q("INSERT INTO settings(key,value) VALUES('commission',$1) ON CONFLICT (key) DO UPDATE SET value=$1", [JSON.stringify(c)]); }
  if (b.fees) { const f = { ...SETTINGS.fees }; for (const k of Object.keys(f)) if (b.fees[k] !== undefined) f[k] = Math.max(0, num(b.fees[k])); await db.q("INSERT INTO settings(key,value) VALUES('fees',$1) ON CONFLICT (key) DO UPDATE SET value=$1", [JSON.stringify(f)]); }
  if (b.rx_valid_days !== undefined) await db.q("INSERT INTO settings(key,value) VALUES('rx_valid_days',$1) ON CONFLICT (key) DO UPDATE SET value=$1", [JSON.stringify(Math.min(180, Math.max(1, parseInt(b.rx_valid_days) || 30)))]);
  for (const key of ['delivery_pricing', 'small_order', 'negotiation', 'dispatch', 'airport', 'ride_pricing', 'fx', 'market_scale', 'markets_on']) if (b[key]) { const v = { ...SETTINGS[key] }; for (const k of Object.keys(v)) if (b[key][k] !== undefined && b[key][k] !== '') v[k] = Math.max(0, num(b[key][k])); if (key === 'delivery_pricing') { v.rider_share = Math.min(1, v.rider_share); v.road_factor = Math.max(1, v.road_factor); } if (key === 'negotiation') { v.max_multiple = Math.max(1.1, v.max_multiple); v.ttl_min = Math.max(1, v.ttl_min); v.auto_pct = Math.min(1, v.auto_pct); } await db.q('INSERT INTO settings(key,value) VALUES($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2', [key, JSON.stringify(v)]); }
  if (b.pass_price !== undefined) await db.q("INSERT INTO settings(key,value) VALUES('pass_price',$1) ON CONFLICT (key) DO UPDATE SET value=$1", [JSON.stringify(Math.max(0, num(b.pass_price)))]);
  await loadSettings(); io.emit('catalog'); res.json(SETTINGS);
}));
app.post('/api/admin/reset', auth('admin'), wrap(async (req, res) => { await resetDemo(); io.emit('reset'); res.json({ ok: true }); }));

// ---------- sockets ----------
io.use(async (socket, next) => {
  try { const p = jwt.verify(socket.handshake.auth.token, SECRET); socket.user = await db.one('SELECT * FROM users WHERE id=$1', [p.id]); if (!socket.user) throw new Error('no user'); next(); } catch (e) { next(new Error('auth')); }
});
io.on('connection', s => {
  const u = s.user; s.join('user:' + u.id);
  if (u.role === 'partner' && u.partner_id) s.join('partner:' + u.partner_id);
  if (u.role === 'driver') s.join('drivers');
  if (u.role === 'admin' || u.role === 'agent') s.join('admin');
});

app.get('/healthz', (req, res) => res.json({ ok: true }));


// ---------- live trip tracking ----------
// Every position a driver sends while on a job is kept against that job, so operations can see the route live and afterwards.
const MOVING = "o.service IN ('rides','delivery','food','pharmacy')";
async function trackPos(driverId, lat, lng) {
  const j = await db.one(`SELECT id FROM orders o WHERE driver_id=$1 AND ${ACTIVE_SQL} AND ${MOVING} ORDER BY id DESC LIMIT 1`, [driverId]); if (!j) return;
  const last = await db.one('SELECT lat, lng, at FROM trip_points WHERE order_id=$1 ORDER BY id DESC LIMIT 1', [j.id]);
  if (last && C.km(last, { lat, lng }) < 0.03 && Date.now() - new Date(last.at) < 30000) return;
  await db.q('INSERT INTO trip_points(order_id, driver_id, lat, lng) VALUES($1,$2,$3,$4)', [j.id, driverId, lat, lng]);
}
const onBoard = o => (o.service === 'rides' && o.status === 'on_trip') || (['delivery', 'food', 'pharmacy'].includes(o.service) && o.status === 'picked_up');
// The road path a job follows: driver to pickup, then pickup to drop-off. Worked out once and kept on the order.
async function pathFor(o, leg, from) {
  const det = o.details || (o.details = {}); const key = leg === 'pk' ? 'pickup_route' : 'route';
  if (Array.isArray(det[key]) && det[key].length > 1) return det[key];
  const a = leg === 'pk' ? from : det.pickup, b = leg === 'pk' ? det.pickup : det.drop; if (!a || !b || a.lat == null) return null;
  const r = await geo.route(a, b); if (!r) return null;
  await db.q('UPDATE orders SET details = details || jsonb_build_object($1::text, $2::jsonb) WHERE id=$3', [key, JSON.stringify(r.coords), o.id]);
  det[key] = r.coords; return r.coords;
}
async function trackData(o, viewer) {
  const det = o.details || {}; const done = ['completed', 'delivered'].includes(o.status); const ended = ['cancelled', 'rejected'].includes(o.status); const ob = onBoard(o);
  const base = { id: o.id, ref: o.ref, service: o.service, status: o.status, status_label: o.status_label, title: o.title, sub: o.sub, pickup: det.pickup || null, drop: det.drop || null, from: det.from || o.partner_name || '', to: det.to || det.address || '', scheduled_at: det.scheduled_at || null, flight_ref: det.flight_ref || null, route: det.route || (det.pickup && det.drop ? (await pathFor(o, 'dr')) : null) };
  if (viewer === 'staff') Object.assign(base, { customer_name: o.customer_name, customer_phone: o.customer_phone });
  if (!o.driver_id) return { ...base, phase: ended ? 'ended' : 'searching', driver: null, trail: [] };
  const d = await db.one('SELECT id, name, phone, vehicle, plate, lat, lng, loc_at, online FROM users WHERE id=$1', [o.driver_id]);
  const pts = await db.q('SELECT lat, lng, at FROM trip_points WHERE order_id=$1 ORDER BY id', [o.id]);
  const target = done || ended ? null : ob ? det.drop : det.pickup;
  const pre = det.scheduled_at && new Date(det.scheduled_at) - Date.now() > 90 * 60000 && o.status === 'accepted';
  const pk = !done && !ended && !ob && !pre && d.lat != null ? await pathFor(o, 'pk', d) : (det.pickup_route || null);
  // Distance left: along the remaining road path when there is one.
  let left = null;
  if (target && d.lat != null && !pre) left = geo.leftOn(ob ? base.route : pk, d) ?? C.km(d, target) * 1.3;
  let travelled = 0; for (let i = 1; i < pts.length; i++) travelled += C.km(pts[i - 1], pts[i]);
  const evAt = st => ((o.events || []).find(e => st.includes(e.status)) || {}).created_at || null;
  return { ...base, driver: { id: d.id, name: d.name, phone: viewer === 'staff' ? d.phone : d.phone.replace(/\d(?=\d{3})/g, '•'), vehicle: d.vehicle, plate: d.plate, lat: pre ? null : d.lat, lng: pre ? null : d.lng, loc_at: d.loc_at, online: d.online },
    pickup_route: pk, phase: ended ? 'ended' : done ? 'done' : pre ? 'booked' : ob ? 'on_board' : 'to_pickup', km_left: left == null ? null : +left.toFixed(1), eta_min: left == null ? null : geo.trafficMin(left) - 1, travelled_km: +travelled.toFixed(1),
    accepted_at: evAt(['accepted']), picked_up_at: evAt(['on_trip', 'picked_up']), finished_at: evAt(['completed', 'delivered']),
    trail: pts.map(p => [p.lat, p.lng, p.at]) };
}
app.get(['/api/orders/:id/track', '/api/admin/orders/:id/track'], auth(), wrap(async (req, res) => {
  const o = await getOrder(parseInt(req.params.id)); if (!o) fail(404, 'Order not found');
  const u = req.user; const staffView = ['admin', 'agent'].includes(u.role);
  if (!staffView && o.customer_id !== u.id && o.driver_id !== u.id) fail(403, 'Not your order');
  if (!['rides', 'delivery', 'food', 'pharmacy'].includes(o.service)) fail(400, 'This order has no trip to track');
  if (staffView && !o.driver_id && req.path.includes('/admin/')) fail(400, 'No driver on this job yet');
  res.json(await trackData(o, staffView ? 'staff' : 'customer'));
}));

// ---------- automatic dispatch ----------
// Like PickMe and Uber, a waiting request goes to the nearest free driver with the right vehicle. Pre-booked airport rides are given a driver straight away.
let dispatchBusy = false;
async function dispatchTick() {
  if (dispatchBusy || !SETTINGS.dispatch || !SETTINGS.dispatch.auto) return; dispatchBusy = true;
  try {
    const f = await fleetData(); const used = new Set(); const wait = (SETTINGS.dispatch.wait_sec || 20) * 1000;
    const open = new Set((await db.q("SELECT order_id FROM pay_bids WHERE status IN ('pending','countered')")).map(x => x.order_id));
    for (const r of f.requests.sort((a, b) => (!!b.scheduled_at - !!a.scheduled_at) || (b.priority - a.priority) || (new Date(a.created_at) - new Date(b.created_at)))) {
      if (open.has(r.id)) continue;
      if (!r.scheduled_at && Date.now() - new Date(r.created_at) < wait) continue;
      const n = r.nearest.find(x => x.fits && !x.tired && !used.has(x.driver_id)); if (!n) continue;
      used.add(n.driver_id);
      try { await giveJob(r.id, n.driver_id, null, r.scheduled_at ? `Driver booked automatically: ${n.name}, for ${slTime(r.scheduled_at)}` : `Sent automatically to the nearest driver, ${n.name}, ${n.km} km away`, 'Serendi'); } catch (e) {}
    }
  } catch (e) { console.error('dispatch', e.message); } finally { dispatchBusy = false; }
}

// ---------- rider pay negotiation ----------
// The customer's price never changes. A raise comes out of Serendi's margin, within limits ops can set.
async function giveJob(id, driverId, pay, note, actor) {
  await db.tx(async t => {
    const o = await t.one('SELECT * FROM orders WHERE id=$1 FOR UPDATE', [id]); if (!o || !inPool(o)) fail(409, 'This job already has a driver');
    const d = await t.one("SELECT * FROM users WHERE id=$1 AND role='driver' AND active", [driverId]); if (!d) fail(404, 'Driver not found');
    if (d.country !== o.country) fail(400, `${d.name} works in another country`);
    if (!d.online) fail(400, `${d.name} is offline`);
    const busy = await t.one(`SELECT id FROM orders o WHERE driver_id=$1 AND ${ACTIVE_SQL} LIMIT 1`, [d.id]); if (busy) fail(400, `${d.name} is already on a job`);
    const next = C.SHOP.includes(o.service) ? o.status : 'accepted';
    const newPay = pay == null ? num(o.driver_pay) : num(pay); const diff = newPay - num(o.driver_pay);
    await t.q("UPDATE orders SET driver_id=$1, status=$2, priority=false, driver_pay=$3, profit=COALESCE(profit, commission) - $4, details = details - 'pickup_route', updated_at=now() WHERE id=$5", [d.id, next, newPay, diff, id]);
    await t.q("UPDATE pay_bids SET status='closed', updated_at=now() WHERE order_id=$1 AND status IN ('pending','countered') AND driver_id<>$2", [id, d.id]);
    await event(t, id, next, note || `${d.name} accepted`, actor);
  });
  const o = await getOrder(id); emitOrder(o, true); io.to('user:' + driverId).emit('assigned', o); io.to('admin').emit('fleet'); io.to('admin').emit('bids'); return o;
}
const closeStaleBids = () => db.q("UPDATE pay_bids b SET status='closed', updated_at=now() FROM orders o WHERE o.id=b.order_id AND b.status IN ('pending','countered') AND (o.driver_id IS NOT NULL OR o.status IN ('cancelled','rejected','delivered','completed'))");
const profitNow = o => o.profit === null || o.profit === undefined ? num(o.commission) : num(o.profit);
app.post('/api/driver/jobs/:id/bid', auth('driver'), wrap(async (req, res) => {
  const id = parseInt(req.params.id); const N = SETTINGS.negotiation;
  const o = await db.one('SELECT * FROM orders WHERE id=$1', [id]); if (!o || !inPool(o)) fail(409, 'This job is no longer open');
  if (!req.user.online) fail(400, 'Go online first');
  const offered = num(o.driver_pay); const ask = Math.round(num(req.body.ask) / 10) * 10;
  if (ask <= offered) fail(400, `Ask for more than the offer of Rs ${offered}`);
  if (ask > offered * N.max_multiple) fail(400, `The most you can ask is Rs ${Math.round(offered * N.max_multiple)}`);
  if (await db.one("SELECT 1 FROM pay_bids WHERE order_id=$1 AND driver_id=$2 AND status IN ('pending','countered')", [id, req.user.id])) fail(400, 'You already have a request open on this job');
  const reason = clean(req.body.reason, 60) || 'No reason given';
  const after = profitNow(o) - (ask - offered);
  const auto = ask <= offered * (1 + N.auto_pct) && after >= N.min_profit;
  const bid = await db.one('INSERT INTO pay_bids(order_id,driver_id,offered,ask,reason,status,decided_by) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *', [id, req.user.id, offered, ask, reason, auto ? 'accepted' : 'pending', auto ? 'auto' : null]);
  if (auto) { const ord = await giveJob(id, req.user.id, ask, `${req.user.name} asked Rs ${ask} (${reason}). Agreed automatically.`, 'Serendi'); return res.json({ status: 'accepted', order: ord }); }
  io.to('admin').emit('bids'); res.json({ status: 'pending', bid });
}));
app.get('/api/driver/bids', auth('driver'), wrap(async (req, res) => res.json((await db.q("SELECT * FROM pay_bids WHERE driver_id=$1 AND created_at > now() - interval '2 hours' ORDER BY id DESC", [req.user.id])).map(b => ({ ...b, offered: num(b.offered), ask: num(b.ask), counter: b.counter === null ? null : num(b.counter) })))));
app.post('/api/driver/bids/:id/respond', auth('driver'), wrap(async (req, res) => {
  const b = await db.one("SELECT * FROM pay_bids WHERE id=$1 AND driver_id=$2 AND status='countered'", [req.params.id, req.user.id]); if (!b) fail(404, 'No open counter-offer');
  if (!req.body.accept) { await db.q("UPDATE pay_bids SET status='declined', decided_by='driver', updated_at=now() WHERE id=$1", [b.id]); io.to('admin').emit('bids'); return res.json({ status: 'declined' }); }
  await db.q("UPDATE pay_bids SET status='accepted', updated_at=now() WHERE id=$1", [b.id]);
  const o = await giveJob(b.order_id, req.user.id, num(b.counter), `${req.user.name} accepted Serendi's counter-offer of Rs ${num(b.counter)}`, req.user.name);
  res.json({ status: 'accepted', order: o });
}));
app.get('/api/admin/bids', auth('admin', 'agent'), wrap(async (req, res) => {
  await closeStaleBids();
  const rows = await db.q(`SELECT b.*, u.name AS driver_name, u.vehicle, u.plate, u.lat, u.lng, o.country, o.currency, o.ref, o.service, o.title, o.sub, o.amount, o.commission, o.profit, o.driver_pay AS current_pay, o.details
    FROM pay_bids b JOIN users u ON u.id=b.driver_id JOIN orders o ON o.id=b.order_id WHERE b.status='pending' OR b.updated_at > now() - interval '30 minutes' ORDER BY (b.status='pending') DESC, b.id DESC LIMIT 40`);
  res.json(rows.map(b => { const prof = b.profit === null ? num(b.commission) : num(b.profit); const k = C.km({ lat: b.lat, lng: b.lng }, (b.details || {}).pickup);
    return { id: b.id, order_id: b.order_id, country: b.country, currency: b.currency, ref: b.ref, service: b.service, title: b.title, sub: b.sub, driver_id: b.driver_id, driver_name: b.driver_name, vehicle: b.vehicle, plate: b.plate, offered: num(b.offered), ask: num(b.ask), counter: b.counter === null ? null : num(b.counter), reason: b.reason, status: b.status, decided_by: b.decided_by, created_at: b.created_at, amount: num(b.amount), profit_now: prof, profit_if_accepted: prof - (num(b.ask) - num(b.current_pay)), km_to_pickup: k == null ? null : +k.toFixed(1), trip_km: (b.details || {}).km || null }; }));
}));
app.post('/api/admin/bids/:id/decide', auth('admin', 'agent'), wrap(async (req, res) => {
  const b = await db.one("SELECT * FROM pay_bids WHERE id=$1 AND status='pending'", [req.params.id]); if (!b) fail(404, 'This request is already decided');
  const act = req.body.action;
  if (act === 'accept') { await db.q("UPDATE pay_bids SET status='accepted', decided_by=$2, updated_at=now() WHERE id=$1", [b.id, req.user.name]); const o = await giveJob(b.order_id, b.driver_id, num(b.ask), `Serendi agreed to ${num(b.ask)} for the driver (${b.reason})`, req.user.name); io.to('user:' + b.driver_id).emit('bid', { id: b.id, status: 'accepted' }); return res.json(o); }
  if (act === 'counter') { const c = Math.round(num(req.body.amount) / 10) * 10; if (c <= num(b.offered) || c >= num(b.ask)) fail(400, `Counter between Rs ${num(b.offered)} and Rs ${num(b.ask)}`); await db.q("UPDATE pay_bids SET status='countered', counter=$2, decided_by=$3, updated_at=now() WHERE id=$1", [b.id, c, req.user.name]); io.to('user:' + b.driver_id).emit('bid', { id: b.id, status: 'countered', counter: c }); io.to('admin').emit('bids'); return res.json({ ok: true }); }
  if (act === 'decline') { await db.q("UPDATE pay_bids SET status='declined', decided_by=$2, updated_at=now() WHERE id=$1", [b.id, req.user.name]); io.to('user:' + b.driver_id).emit('bid', { id: b.id, status: 'declined' }); io.to('admin').emit('bids'); return res.json({ ok: true }); }
  fail(400, 'Choose accept, counter or decline');
}));
app.post('/api/admin/orders/:id/boost', auth('admin', 'agent'), wrap(async (req, res) => {
  const id = parseInt(req.params.id); const add = Math.max(10, Math.min(2000, Math.round(num(req.body.amount) / 10) * 10));
  await db.tx(async t => {
    const o = await t.one('SELECT * FROM orders WHERE id=$1 FOR UPDATE', [id]); if (!o || !inPool(o)) fail(409, 'This job already has a driver');
    await t.q('UPDATE orders SET driver_pay = driver_pay + $1, profit = COALESCE(profit, commission) - $1, updated_at=now() WHERE id=$2', [add, id]);
    await event(t, id, o.status, `Serendi raised the rider pay by Rs ${add} to find a driver faster`, req.user.name);
  });
  const o = await getOrder(id); emitOrder(o, true); io.to('drivers').emit('boost', { ref: o.ref, pay: o.driver_pay }); io.to('admin').emit('fleet'); res.json(o);
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// ---------- demo fleet simulation ----------
// Simulated drivers drift around when free, and drive to the pickup and drop-off of jobs the admin assigns them.
let simBusy = false;
const SIMPATH = new Map();
async function simTick() {
  if (simBusy) return; simBusy = true;
  try {
    const N = SETTINGS.negotiation;
    const exp = await db.q("UPDATE pay_bids SET status='expired', updated_at=now() WHERE status IN ('pending','countered') AND created_at < now() - make_interval(mins => $1) RETURNING driver_id", [N.ttl_min || 3]);
    for (const x of exp) io.to('user:' + x.driver_id).emit('bid', { status: 'expired' }); if (exp.length) io.to('admin').emit('bids');
    const sims = await db.q("SELECT * FROM users WHERE role='driver' AND sim AND online AND active");
    if (!sims.length) return;
    // Demo: a free simulated driver sometimes asks for more on a job that has waited over 20 seconds.
    if (Math.random() < 0.35) {
      const waiting = await db.one(`SELECT o.* FROM orders o WHERE o.driver_id IS NULL AND o.created_at < now() - interval '20 seconds' AND ((o.service='rides' AND o.status='requested') OR (o.service='delivery' AND o.status='placed') OR (o.service IN ('food','pharmacy') AND o.status NOT IN ('placed','picked_up','delivered','cancelled','rejected'))) AND NOT EXISTS (SELECT 1 FROM pay_bids b WHERE b.order_id=o.id) ORDER BY o.id LIMIT 1`);
      const busyIds = (await db.q(`SELECT driver_id FROM orders o WHERE driver_id IS NOT NULL AND ${ACTIVE_SQL}`)).map(x => x.driver_id);
      const free = waiting ? sims.filter(d => !busyIds.includes(d.id) && d.country === waiting.country && (C.km(d, (waiting.details || {}).pickup) ?? 99) <= 40) : [];
      if (waiting && free.length && inPool(waiting)) {
        const near = free.map(d => ({ d, k: C.km(d, (waiting.details || {}).pickup) ?? 99 })).sort((a, b) => a.k - b.k)[0].d;
        const offered = num(waiting.driver_pay); const ask = Math.round(offered * (1.3 + Math.random() * 0.2) / 10) * 10;
        await db.q("INSERT INTO pay_bids(order_id,driver_id,offered,ask,reason,status) VALUES($1,$2,$3,$4,$5,'pending')", [waiting.id, near.id, offered, ask, ['Long distance', 'Heavy traffic', 'Rain', 'Late night'][Math.floor(Math.random() * 4)]]);
        io.to('admin').emit('bids');
      }
    }
    const jobs = await db.q(`SELECT * FROM orders o WHERE driver_id = ANY($1) AND ${ACTIVE_SQL}`, [sims.map(x => x.id)]);
    for (const d of sims) {
      const o = jobs.find(j => j.driver_id === d.id);
      let lat = d.lat ?? 6.91, lng = d.lng ?? 79.86;
      if (!o) { lat += (Math.random() - 0.5) * 0.0012; lng += (Math.random() - 0.5) * 0.0012; }
      else {
        const det = o.details || {};
        const toPickup = (['rides', 'delivery'].includes(o.service) && o.status === 'accepted') || (o.service === 'food' && ['accepted', 'preparing', 'ready'].includes(o.status)) || (o.service === 'pharmacy' && ['paid', 'packing', 'ready'].includes(o.status));
        const toDrop = (o.service === 'rides' && o.status === 'on_trip') || (['delivery', 'food', 'pharmacy'].includes(o.service) && o.status === 'picked_up');
        const target = toPickup ? det.pickup : toDrop ? det.drop : null;
        const pre = det.scheduled_at && new Date(det.scheduled_at) - Date.now() > 90 * 60000;
        if (target && !pre) {
          const leg = toPickup ? 'pk' : 'dr'; const path = await pathFor(o, leg, { lat, lng }) || [[target.lat, target.lng]];
          let st = SIMPATH.get(d.id); if (!st || st.k !== o.id + leg) { st = { k: o.id + leg, idx: 0 }; SIMPATH.set(d.id, st); }
          if (C.km({ lat, lng }, target) > 0.12 && st.idx < path.length) { const r = geo.advance(path, { lat, lng }, st.idx, Math.max(geo.pathKm(path) / 16, 0.08)); lat = r.pos.lat; lng = r.pos.lng; st.idx = r.idx; }
          else {
            const next = toPickup ? { rides: 'arrived', delivery: 'picked_up', food: o.status === 'ready' ? 'picked_up' : null, pharmacy: o.status === 'ready' ? 'picked_up' : null }[o.service] : { rides: 'completed', delivery: 'delivered', food: 'delivered', pharmacy: 'delivered' }[o.service];
            if (next) { try { await doStatus(o.id, next, d); } catch (e) {} }
          }
        } else if (o.service === 'rides' && o.status === 'arrived') { try { await doStatus(o.id, 'on_trip', d); } catch (e) {} }
      }
      await db.q('UPDATE users SET lat=$1, lng=$2, loc_at=now() WHERE id=$3', [lat, lng, d.id]);
      if (o) await trackPos(d.id, lat, lng);
    }
    io.to('admin').emit('fleet');
  } catch (e) { console.error('sim', e.message); } finally { simBusy = false; }
}

async function resetDemo() { await db.dropAll(); await db.migrate(); await seed.run(); await loadSettings(); }
async function prepare() {
  STARTING = 'Connecting to the database'; TRIES++;
  if (process.env.RESET_DEMO === '1') await db.dropAll();
  STARTING = 'Updating the database tables'; await db.migrate();
  const n = await db.one('SELECT COUNT(*)::int AS n FROM users');
  if (!n.n) { STARTING = 'Loading the demo data (first start, about a minute)'; console.log('Seeding demo data...'); await seed.run(); }
  await loadSettings();
}
async function start() {
  // Open the port first, so the host sees the app is up and shows the status page while the database connects.
  server.listen(PORT, () => console.log(`Serendi demo listening on port ${PORT}`));
  for (;;) {
    try { await prepare(); break; }
    catch (e) { START_ERR = e.message || String(e); console.error(`Database not ready (attempt ${TRIES}):`, START_ERR); await new Promise(r => setTimeout(r, Math.min(30000, 3000 * TRIES))); }
  }
  START_ERR = null; READY = true; console.log(`Serendi demo running on http://localhost:${PORT}`);
  if (process.env.SIM_FLEET !== 'off') setInterval(simTick, 4000);
  setInterval(() => dispatchTick().catch(() => {}), 5000);
}
start().catch(e => { console.error('Failed to start', e); process.exit(1); });

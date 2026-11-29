const path = require('path');
const http = require('http');
const express = require('express');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const db = require('./db');
const C = require('./catalog');
const seed = require('./seed');

const PORT = process.env.PORT || 3000;
const SECRET = process.env.JWT_SECRET || 'serendi-demo-secret-change-me';
const DEMO_OTP = process.env.DEMO_OTP || '123456';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true } });
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));
app.use('/vendor/leaflet', express.static(path.join(path.dirname(require.resolve('leaflet/package.json')), 'dist'), { maxAge: '7d' }));

// ---------- helpers ----------
const wrap = fn => (req, res) => fn(req, res).catch(e => { console.error(e); res.status(e.status || 500).json({ error: e.expose ? e.message : 'Something went wrong' }); });
const fail = (status, message) => { const e = new Error(message); e.status = status; e.expose = true; throw e; };
const num = v => Number(v) || 0;
const r2 = v => Math.round(v);
const days = (a, b) => Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 864e5) || 1);
const dd = s => { const p = String(s || '').split('-'); const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return p.length === 3 ? Number(p[2]) + ' ' + M[Number(p[1]) - 1] : String(s || ''); };
const clean = (s, n = 120) => String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

let SETTINGS = {};
// Start of today in Sri Lanka time, used for hours and trips "today".
const DAY0 = "(date_trunc('day', now() AT TIME ZONE 'Asia/Colombo') AT TIME ZONE 'Asia/Colombo')";
const HOURS_SQL = `SELECT driver_id, SUM(EXTRACT(EPOCH FROM (COALESCE(ended_at, now()) - GREATEST(started_at, ${DAY0}))) / 3600.0) AS h FROM driver_shifts WHERE COALESCE(ended_at, now()) > ${DAY0} GROUP BY driver_id`;
async function hoursToday(id) { const r = await db.one(`SELECT h FROM (${HOURS_SQL}) x WHERE driver_id=$1`, [id]); return r ? +Number(r.h).toFixed(2) : 0; }
async function loadSettings() {
  const rows = await db.q('SELECT key, value FROM settings');
  SETTINGS = { ...C.DEFAULT_SETTINGS };
  for (const r of rows) SETTINGS[r.key] = r.value;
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
const pubUser = u => ({ id: u.id, phone: u.phone, name: u.name, role: u.role, lang: u.lang, wallet: num(u.wallet), points: u.points, pass: u.pass, partner_id: u.partner_id, vehicle: u.vehicle, plate: u.plate, online: u.online, lat: u.lat, lng: u.lng, tier: u.points >= 5000 ? 'Platinum' : u.points >= 2000 ? 'Gold' : 'Blue' });

const ORDER_SQL = `SELECT o.*, p.name AS partner_name, p.type AS partner_type, p.area AS partner_area,
  c.name AS customer_name, c.phone AS customer_phone, d.name AS driver_name, d.phone AS driver_phone, d.vehicle AS driver_vehicle, d.plate AS driver_plate
  FROM orders o LEFT JOIN partners p ON p.id=o.partner_id JOIN users c ON c.id=o.customer_id LEFT JOIN users d ON d.id=o.driver_id`;
function shape(o, events) {
  if (!o) return null;
  const flow = C.FLOWS[o.service] || [];
  return { ...o, amount: num(o.amount), commission: num(o.commission), driver_pay: num(o.driver_pay), flow, status_label: C.STATUS_LABEL[o.status] || o.status,
    actions: (C.TRANS[o.service] || []).filter(t => t[0] === o.status).map(t => ({ to: t[1], by: t[2], label: t[3] })), events };
}
async function getOrder(id) {
  const o = await db.one(ORDER_SQL + ' WHERE o.id=$1', [id]);
  if (!o) return null;
  const ev = await db.q('SELECT status, note, actor, created_at FROM order_events WHERE order_id=$1 ORDER BY id', [id]);
  return shape(o, ev);
}
const inPool = o => !o.driver_id && ((o.service === 'rides' && o.status === 'requested') || (o.service === 'delivery' && o.status === 'placed') || (o.service === 'food' && ['accepted', 'preparing', 'ready'].includes(o.status)));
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
async function quote(service, b, user, strict) {
  const com = SETTINGS.commission || {}; const fees = SETTINGS.fees || {};
  if (service === 'flights') {
    const from = b.from, to = b.to; if (!C.AP[from] || !C.AP[to] || from === to) fail(400, 'Pick two different airports');
    const a = C.AIR.find(x => x.c === b.airline); if (!a) fail(400, 'Pick a flight');
    const pax = Math.min(9, Math.max(1, parseInt(b.pax) || 1));
    const other = to !== 'CMB' ? to : from; const base = (C.DEST[other] || { p: 60000 }).p * (to !== 'CMB' && from !== 'CMB' ? 1.4 : 1);
    const fare = r2(base * a.m * pax); const lines = [[`Fare × ${pax}`, fare], [`Service fee × ${pax}`, fees.flight_service * pax]];
    for (const [k, [label, price, per]] of Object.entries(C.FLIGHT_ADDONS)) if (b.addons && b.addons[k]) lines.push([label, per === 'pax' ? price * pax : price]);
    return { lines, title: `${from} → ${to}, ${a.n}`, sub: `${dd(b.date)}, ${a.d} · ${pax} traveller${pax > 1 ? 's' : ''}`, commission: fees.flight_service * pax, details: { from, to, date: b.date, pax, airline: a.c, airline_name: a.n, dep: a.d, addons: b.addons || {} } };
  }
  if (service === 'hotels') {
    const room = await db.one("SELECT i.*, p.name AS pname, p.city, p.active, p.commission AS pcom FROM items i JOIN partners p ON p.id=i.partner_id WHERE i.id=$1 AND i.kind='room'", [b.item_id]);
    if (!room || !room.active || !room.available) fail(400, 'This room is not available');
    const n = days(b.in, b.out); const amt = num(room.price) * n;
    return { partner_id: room.partner_id, lines: [[`${room.name} × ${n} night${n > 1 ? 's' : ''}`, amt], ['Taxes and service charge', 0]], title: `${room.pname}, ${room.city}`, sub: `${room.name} · ${dd(b.in)} to ${dd(b.out)} · ${n} night${n > 1 ? 's' : ''}`, commission: r2(amt * num(room.pcom ?? com.hotels)), details: { in: b.in, out: b.out, nights: n, guests: parseInt(b.guests) || 2, room: room.name, item_id: room.id } };
  }
  if (service === 'food') {
    const p = await db.one("SELECT * FROM partners WHERE id=$1 AND type='restaurant'", [b.partner_id]);
    if (!p || !p.active) fail(400, 'This restaurant is not available'); if (!p.open) fail(400, `${p.name} is closed right now`);
    const want = (b.items || []).filter(x => parseInt(x.qty) > 0); if (!want.length) fail(400, 'Your cart is empty');
    const menu = await db.q("SELECT * FROM items WHERE partner_id=$1 AND kind='menu'", [p.id]);
    const lines = []; let sub = 0; const picked = [];
    for (const w of want) { const m = menu.find(x => x.id === Number(w.item_id)); if (!m || !m.available) fail(400, 'An item in your cart is sold out'); const qn = Math.min(20, parseInt(w.qty)); lines.push([`${qn} × ${m.name}`, num(m.price) * qn]); sub += num(m.price) * qn; picked.push({ name: m.name, qty: qn, price: num(m.price) }); }
    lines.push(['Delivery', user && user.pass ? 0 : fees.food_delivery], ['Service fee', fees.food_service]);
    return { partner_id: p.id, lines, title: p.name, sub: picked.map(x => `${x.qty} × ${x.name}`).join(', '), commission: r2(sub * num(p.commission ?? com.food)) + fees.food_service, driver_pay: fees.driver_food_pay, details: { items: picked, address: clean(b.address || 'Colombo 03', 80), eta: p.meta && p.meta.t, pickup: C.geocode(p.area), drop: C.geocode(b.address || 'Colombo 03') } };
  }
  if (service === 'rides') {
    const r = C.RIDES[parseInt(b.type)]; if (!r) fail(400, 'Pick a vehicle');
    return { lines: [['Locked fare', r.p]], title: `${r.n} ride`, sub: `${clean(b.from, 60)} → ${clean(b.to, 60)}`, commission: r2(r.p * com.rides), driver_pay: r2(r.p * (1 - com.rides)), details: { type: r.n, vehicle: r.vehicle, from: clean(b.from, 80), to: clean(b.to, 80), when: b.when === 'later' ? 'later' : 'now', pickup: C.geocode(b.from), drop: C.geocode(b.to) } };
  }
  if (service === 'catering') {
    const pk = await db.one("SELECT i.*, p.name AS pname, p.active, p.commission AS pcom FROM items i JOIN partners p ON p.id=i.partner_id WHERE i.partner_id=$1 AND i.kind='package' ORDER BY i.sort LIMIT 1", [b.partner_id]);
    if (!pk || !pk.active) fail(400, 'This caterer is not available');
    const st = C.STYLES[parseInt(b.style)] || C.STYLES[0]; const g = Math.min(2000, Math.max(10, parseInt(b.guests) || 100));
    const pp = r2(num(pk.price) * st[1]); const total = pp * g; const dep = r2(total * 0.25);
    const occ = C.OCCASIONS.includes(b.occ) ? b.occ : 'Wedding';
    return { partner_id: pk.partner_id, lines: [[`Deposit, 25% of ${total.toLocaleString('en-US')}`, dep]], label: 'Deposit', title: `${pk.pname} · ${occ}`, sub: `${g} guests · ${st[0]} · ${dd(b.date)} · ${clean(b.venue, 40)}`, commission: r2(total * num(pk.pcom ?? com.catering)), details: { occ, guests: g, style: st[0], per_plate: pp, total, deposit: dep, balance: total - dep, date: b.date, venue: clean(b.venue, 60) } };
  }
  if (service === 'rentals') {
    const v = await db.one("SELECT i.*, p.name AS pname, p.active, p.commission AS pcom FROM items i JOIN partners p ON p.id=i.partner_id WHERE i.id=$1 AND i.kind='vehicle'", [b.item_id]);
    if (!v || !v.active || !v.available) fail(400, 'This vehicle is not available');
    const drv = b.mode === 'driver'; if (drv && v.meta && v.meta.self) fail(400, 'This vehicle is self-drive only');
    if (strict && !drv && !(b.docs && b.docs.licence && b.docs.idp && b.docs.aa)) fail(400, 'Upload your licence, International Driving Permit and AA Ceylon permit, or book with a driver');
    const n = days(b.from, b.to); const lines = [[`${v.name} × ${n} day${n > 1 ? 's' : ''}`, num(v.price) * n]];
    if (drv) lines.push([`Driver × ${n} day${n > 1 ? 's' : ''}`, C.DRIVER_DAY * n]);
    if (!drv && b.cdw) lines.push(['Damage waiver', C.CDW_DAY * n]);
    const amt = lines.reduce((s, l) => s + l[1], 0);
    return { partner_id: v.partner_id, lines, title: `${v.name} ${drv ? 'with driver' : 'self-drive'}`, sub: `${dd(b.from)} to ${dd(b.to)} · ${clean(b.loc, 50)}`, commission: r2(amt * num(v.pcom ?? com.rentals)), details: { mode: drv ? 'driver' : 'self', from: b.from, to: b.to, loc: clean(b.loc, 60), days: n, vehicle: v.name, item_id: v.id, deposit_hold: drv ? 0 : 25000, docs: drv ? null : b.docs } };
  }
  if (service === 'delivery') {
    const sz = C.SIZES[parseInt(b.size)] || C.SIZES[1]; const sp = C.SPEEDS[parseInt(b.speed)] || C.SPEEDS[1];
    const lines = [['Delivery fee', sz[1] + sp[1]]]; if (b.cod) lines.push(['Cash-on-delivery service', fees.cod_fee]);
    const amt = lines.reduce((s, l) => s + l[1], 0);
    return { lines, title: `Parcel to ${clean(b.to, 40)}`, sub: `${sz[0]} · ${sp[0]}`, commission: r2(amt * com.delivery), driver_pay: r2(amt * (1 - com.delivery)), details: { from: clean(b.from, 80), to: clean(b.to, 80), size: sz[0], speed: sp[0], cod: !!b.cod, cod_amount: b.cod ? Math.max(0, parseInt(b.cod_amount) || 0) : 0, pickup: C.geocode(b.from), drop: C.geocode(b.to) } };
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
  const rows = await db.q("SELECT u.phone, u.name, u.role, u.vehicle, p.name AS partner, p.type FROM users u LEFT JOIN partners p ON p.id=u.partner_id WHERE u.role<>'customer' OR u.phone IN ('+94770000001','+447700900123') ORDER BY u.role, p.type, u.id");
  res.json(rows);
}));
app.get('/api/me', auth(), wrap(async (req, res) => {
  const out = pubUser(req.user);
  if (req.user.partner_id) out.partner = await db.one('SELECT * FROM partners WHERE id=$1', [req.user.partner_id]);
  if (req.user.role === 'driver') { out.hours_today = await hoursToday(req.user.id); out.max_hours = SETTINGS.max_hours || 10; }
  res.json(out);
}));
app.post('/api/me/lang', auth(), wrap(async (req, res) => { const l = ['en', 'si', 'ta'].includes(req.body.lang) ? req.body.lang : 'en'; await db.q('UPDATE users SET lang=$1 WHERE id=$2', [l, req.user.id]); res.json({ ok: true }); }));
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
  const partners = await db.q('SELECT id,type,name,city,area,rating,meta,open FROM partners WHERE active ORDER BY id');
  const items = await db.q('SELECT i.id,i.partner_id,i.kind,i.name,i.price,i.meta,i.available FROM items i JOIN partners p ON p.id=i.partner_id WHERE p.active ORDER BY i.sort, i.id');
  const by = {}; for (const i of items) (by[i.partner_id] = by[i.partner_id] || []).push({ ...i, price: num(i.price) });
  const P = t => partners.filter(p => p.type === t).map(p => ({ ...p, rating: num(p.rating), items: by[p.id] || [] }));
  res.json({ hotels: P('hotel'), restaurants: P('restaurant'), caterers: P('caterer'), rentals: P('rental'), flights: { AP: C.AP, DEST: C.DEST, AIR: C.AIR, ADDONS: C.FLIGHT_ADDONS }, rides: C.RIDES, sizes: C.SIZES, speeds: C.SPEEDS, occasions: C.OCCASIONS, styles: C.STYLES, driver_day: C.DRIVER_DAY, cdw_day: C.CDW_DAY, fees: SETTINGS.fees, pass_price: SETTINGS.pass_price, usd_rate: SETTINGS.usd_rate, flows: C.FLOWS, labels: C.STATUS_LABEL, places: C.PLACES.map(p => p[0]) });
}));

// ---------- orders ----------
app.post('/api/quote', auth('customer', 'agent', 'admin'), wrap(async (req, res) => { const qt = await quote(req.body.service, req.body, req.user); res.json({ lines: qt.lines, total: total(qt), label: qt.label || 'Total', title: qt.title, sub: qt.sub }); }));
app.post('/api/orders', auth('customer', 'agent', 'admin'), wrap(async (req, res) => {
  let customer = req.user;
  if (req.user.role !== 'customer') {
    const ph = clean(req.body.customer_phone, 20).replace(/\s/g, ''); if (!ph) fail(400, 'Enter the customer phone number');
    customer = await db.one('SELECT * FROM users WHERE phone=$1', [ph]);
    if (!customer) customer = await db.one("INSERT INTO users(phone,name,role) VALUES($1,$2,'customer') RETURNING *", [ph, clean(req.body.customer_name, 60) || 'Walk-in customer']);
    if (customer.role !== 'customer') fail(400, 'That number is not a customer account');
  }
  const service = req.body.service; const qt = await quote(service, req.body, customer, true); const amt = total(qt);
  const pay = ['card', 'qr', 'wallet', 'cash'].includes(req.body.pay) ? req.body.pay : 'card';
  if (pay === 'cash' && !['food', 'rides', 'delivery'].includes(service)) fail(400, 'Cash is only for food, rides and parcels');
  const id = await db.tx(async t => {
    const fresh = await t.one('SELECT wallet FROM users WHERE id=$1 FOR UPDATE', [customer.id]);
    if (pay === 'wallet' && num(fresh.wallet) < amt) fail(400, 'Not enough wallet balance. Top up or pay by card.');
    const status = C.FLOWS[service][0];
    const o = await t.one(`INSERT INTO orders(service,customer_id,partner_id,booked_by,status,title,sub,amount,commission,driver_pay,pay_method,paid,details)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`, [service, customer.id, qt.partner_id || null, req.user.role !== 'customer' ? req.user.id : null, status, qt.title, qt.sub, amt, qt.commission || 0, qt.driver_pay || 0, pay, pay !== 'cash', { ...qt.details, lines: qt.lines }]);
    await t.q('UPDATE orders SET ref=$1 WHERE id=$2', ['SR' + (482000 + o.id), o.id]);
    if (pay === 'wallet') await walletMove(t, customer.id, -amt, 'payment', qt.title, o.id);
    await t.q('UPDATE users SET points = points + $1 WHERE id=$2', [Math.floor(amt / 100), customer.id]);
    await event(t, o.id, status, req.user.role !== 'customer' ? 'Booked by ' + req.user.name : 'Placed in the app', req.user.role);
    return o.id;
  });
  const o = await getOrder(id); emitOrder(o, true); res.json(o);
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
    if (o.service === 'food' && to === 'picked_up' && !o.driver_id) fail(400, 'No rider assigned yet');
    await t.q('UPDATE orders SET status=$1, updated_at=now() WHERE id=$2', [to, id]);
    let note = null;
    if (to === 'rejected' && o.paid && o.pay_method !== 'cash') { await walletMove(t, o.customer_id, num(o.amount), 'refund', 'Refund: ' + o.title, id); note = 'Declined. Full refund sent to the wallet.'; }
    if (o.service === 'food' && to === 'delivered') {
      const mins = (Date.now() - new Date(o.created_at).getTime()) / 60000;
      if (mins > 45) { const lc = (SETTINGS.fees || {}).late_credit || 150; await walletMove(t, o.customer_id, lc, 'credit', 'Late delivery credit', id); note = `Arrived after 45 minutes. Rs ${lc} credit added.`; }
    }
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
    if (o.paid && o.pay_method !== 'cash') await walletMove(t, o.customer_id, num(o.amount), 'refund', 'Refund: ' + o.title, id);
    await event(t, id, 'cancelled', o.paid && o.pay_method !== 'cash' ? 'Cancelled by customer. Refund sent to the wallet.' : 'Cancelled by customer', 'customer');
  });
  const o = await getOrder(id); emitOrder(o, true); res.json(o);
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
  const kind = { hotel: 'room', restaurant: 'menu', caterer: 'package', rental: 'vehicle' }[p.type];
  const name = clean(req.body.name, 80); const price = Math.max(0, num(req.body.price)); if (!name || !price) fail(400, 'Enter a name and a price');
  const it = await db.one('INSERT INTO items(partner_id,kind,name,price,sort,meta) VALUES($1,$2,$3,$4,999,$5) RETURNING *', [req.user.partner_id, kind, name, price, kind === 'vehicle' ? { k: clean(req.body.note, 60) || 'Vehicle' } : {}]);
  res.json({ ...it, price: num(it.price) });
}));
app.patch('/api/partner/items/:id', auth('partner'), wrap(async (req, res) => {
  const it = await db.one('SELECT * FROM items WHERE id=$1 AND partner_id=$2', [req.params.id, req.user.partner_id]); if (!it) fail(404, 'Item not found');
  const price = req.body.price !== undefined ? Math.max(1, num(req.body.price)) : num(it.price);
  const available = req.body.available !== undefined ? !!req.body.available : it.available;
  const u = await db.one('UPDATE items SET price=$1, available=$2 WHERE id=$3 RETURNING *', [price, available, it.id]);
  io.emit('catalog'); res.json({ ...u, price: num(u.price) });
}));
app.post('/api/partner/open', auth('partner'), wrap(async (req, res) => { await db.q('UPDATE partners SET open=$1 WHERE id=$2', [!!req.body.open, req.user.partner_id]); io.emit('catalog'); res.json({ ok: true }); }));
app.get('/api/partner/earnings', auth('partner'), wrap(async (req, res) => {
  const r = await db.one(`SELECT COUNT(*)::int AS orders, COALESCE(SUM(amount),0) AS gross, COALESCE(SUM(commission),0) AS commission,
    COALESCE(SUM(CASE WHEN created_at > now() - interval '1 day' THEN amount END),0) AS today
    FROM orders WHERE partner_id=$1 AND status NOT IN ('cancelled','rejected')`, [req.user.partner_id]);
  const p = await db.one('SELECT type, commission FROM partners WHERE id=$1', [req.user.partner_id]);
  const svc = { hotel: 'hotels', restaurant: 'food', caterer: 'catering', rental: 'rentals' }[p.type];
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
  pingFleet(); res.json({ ok: true });
}));
app.get('/api/driver/jobs', auth('driver'), wrap(async (req, res) => {
  const pool = await db.q(ORDER_SQL + ` WHERE o.driver_id IS NULL AND ((o.service='rides' AND o.status='requested') OR (o.service='delivery' AND o.status='placed') OR (o.service='food' AND o.status IN ('accepted','preparing','ready'))) ORDER BY o.priority DESC, o.id`);
  const mine = await db.q(ORDER_SQL + " WHERE o.driver_id=$1 AND o.status NOT IN ('completed','delivered','cancelled','rejected') ORDER BY o.id", [req.user.id]);
  res.json({ pool: pool.map(o => shape(o)), mine: mine.map(o => shape(o)) });
}));
app.post('/api/driver/jobs/:id/accept', auth('driver'), wrap(async (req, res) => {
  const id = parseInt(req.params.id);
  await db.tx(async t => {
    const o = await t.one('SELECT * FROM orders WHERE id=$1 FOR UPDATE', [id]); if (!o || !inPool(o)) fail(409, 'Another driver took this job');
    const next = o.service === 'food' ? o.status : 'accepted';
    await t.q('UPDATE orders SET driver_id=$1, status=$2, priority=false, updated_at=now() WHERE id=$3', [req.user.id, next, id]);
    await event(t, id, next, `${req.user.name} accepted${req.user.plate ? ' · ' + req.user.plate : ''}`, req.user.name);
  });
  const o = await getOrder(id); emitOrder(o, true); res.json(o);
}));
app.post('/api/driver/jobs/:id/release', auth('driver'), wrap(async (req, res) => {
  const id = parseInt(req.params.id); const credit = (SETTINGS.fees || {}).cancel_credit || 200;
  await db.tx(async t => {
    const o = await t.one('SELECT * FROM orders WHERE id=$1 AND driver_id=$2 FOR UPDATE', [id, req.user.id]); if (!o) fail(404, 'Job not found');
    if (!['accepted', 'preparing', 'ready', 'arrived'].includes(o.status) || (o.service === 'food' && o.status === 'picked_up')) fail(400, 'You can no longer cancel this job');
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
  const byService = await db.q(`SELECT service, COUNT(*)::int AS orders, COALESCE(SUM(amount),0) AS gmv, COALESCE(SUM(commission),0) AS revenue FROM orders WHERE status NOT IN ('cancelled','rejected') AND created_at > now() - interval '30 days' GROUP BY service ORDER BY gmv DESC`);
  const daily = await db.q(`SELECT to_char(date_trunc('day', created_at),'YYYY-MM-DD') AS day, COUNT(*)::int AS orders, COALESCE(SUM(amount),0) AS gmv FROM orders WHERE status NOT IN ('cancelled','rejected') AND created_at > now() - interval '14 days' GROUP BY 1 ORDER BY 1`);
  const today = await db.one(`SELECT COUNT(*)::int AS orders, COALESCE(SUM(amount),0) AS gmv, COALESCE(SUM(commission),0) AS revenue FROM orders WHERE status NOT IN ('cancelled','rejected') AND created_at > date_trunc('day', now())`);
  const live = await db.one(`SELECT COUNT(*)::int AS n FROM orders WHERE status NOT IN ('completed','delivered','returned','cancelled','rejected')`);
  const drivers = await db.one(`SELECT COUNT(*) FILTER (WHERE online)::int AS online, COUNT(*)::int AS total FROM users WHERE role='driver'`);
  const customers = await db.one(`SELECT COUNT(*)::int AS n FROM users WHERE role='customer'`);
  const cancels = await db.one(`SELECT COUNT(*)::int AS n FROM order_events WHERE note LIKE 'Driver cancelled%' AND created_at > now() - interval '30 days'`);
  res.json({ byService: byService.map(x => ({ ...x, gmv: num(x.gmv), revenue: num(x.revenue) })), daily: daily.map(x => ({ ...x, gmv: num(x.gmv) })), today: { ...today, gmv: num(today.gmv), revenue: num(today.revenue) }, live: live.n, drivers, customers: customers.n, driver_cancels: cancels.n });
}));
app.get('/api/admin/orders', staff, wrap(async (req, res) => {
  const w = []; const p = [];
  if (req.query.service) { p.push(req.query.service); w.push('o.service=$' + p.length); }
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
    if (o.paid && o.pay_method !== 'cash') await walletMove(t, o.customer_id, num(o.amount), 'refund', 'Refund: ' + o.title, id);
    await event(t, id, 'cancelled', `Cancelled and refunded by ${req.user.name}`, req.user.name);
  });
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
const ACTIVE_SQL = "o.status NOT IN ('completed','delivered','returned','cancelled','rejected')";
function vehicleFits(o, v) { const d = o.details || {}; if (o.service === 'rides') return (d.vehicle || 'car') === v || (d.vehicle === 'car' && v === 'van'); return ['bike', 'tuk', 'car'].includes(v); }
async function fleetData() {
  const drivers = await db.q(`SELECT u.id, u.name, u.phone, u.vehicle, u.plate, u.online, u.lat, u.lng, u.loc_at, u.sim, u.active, COALESCE(hh.h,0) AS hours_today,
    (SELECT COUNT(*)::int FROM orders o WHERE o.driver_id=u.id AND o.status IN ('completed','delivered') AND o.updated_at > ${DAY0}) AS trips_today,
    (SELECT COALESCE(SUM(driver_pay),0) FROM orders o WHERE o.driver_id=u.id AND o.status IN ('completed','delivered') AND o.updated_at > ${DAY0}) AS earned_today
    FROM users u LEFT JOIN (${HOURS_SQL}) hh ON hh.driver_id=u.id WHERE u.role='driver' AND u.active ORDER BY u.id`);
  const jobs = await db.q(`SELECT o.id, o.ref, o.service, o.status, o.title, o.driver_id, o.details FROM orders o WHERE o.driver_id IS NOT NULL AND ${ACTIVE_SQL}`);
  const max = SETTINGS.max_hours || 10;
  const D = drivers.map(d => { const job = jobs.find(j => j.driver_id === d.id); const st = !d.online ? 'offline' : job ? 'on_job' : 'available';
    return { ...d, hours_today: +Number(d.hours_today).toFixed(2), earned_today: num(d.earned_today), status: st, tired: Number(d.hours_today) >= max, job: job ? { id: job.id, ref: job.ref, service: job.service, status: job.status, status_label: C.STATUS_LABEL[job.status], title: job.title, pickup: job.details.pickup, drop: job.details.drop } : null }; });
  const pool = await db.q(ORDER_SQL + ` WHERE o.driver_id IS NULL AND ((o.service='rides' AND o.status='requested') OR (o.service='delivery' AND o.status='placed') OR (o.service='food' AND o.status IN ('accepted','preparing','ready'))) ORDER BY o.priority DESC, o.id`);
  const free = D.filter(d => d.status === 'available' && d.lat != null);
  const requests = pool.map(o => { const p = (o.details || {}).pickup || C.geocode(o.sub);
    const near = free.map(d => { const k = C.km(p, d); return { driver_id: d.id, name: d.name, vehicle: d.vehicle, plate: d.plate, km: +k.toFixed(1), eta: Math.round(k / 22 * 60) + 2, fits: vehicleFits(o, d.vehicle), tired: d.tired }; })
      .sort((a, b) => (b.fits - a.fits) || (a.tired - b.tired) || (a.km - b.km)).slice(0, 3);
    return { id: o.id, ref: o.ref, service: o.service, status: o.status, status_label: C.STATUS_LABEL[o.status], title: o.title, sub: o.sub, customer_name: o.customer_name, priority: o.priority, created_at: o.created_at, pickup: p, drop: (o.details || {}).drop, needs: o.service === 'rides' ? (o.details.vehicle || 'car') : 'bike, tuk or car', nearest: near };
  });
  return { drivers: D, requests, max_hours: max, updated: new Date().toISOString() };
}
app.get('/api/admin/fleet', staff, wrap(async (req, res) => res.json(await fleetData())));
app.post('/api/admin/orders/:id/assign', staff, wrap(async (req, res) => {
  const id = parseInt(req.params.id);
  let driverId = parseInt(req.body.driver_id);
  if (!driverId) { const f = await fleetData(); const r = f.requests.find(x => x.id === id); if (!r || !r.nearest.length) fail(400, 'No free driver nearby right now'); driverId = r.nearest[0].driver_id; }
  await db.tx(async t => {
    const o = await t.one('SELECT * FROM orders WHERE id=$1 FOR UPDATE', [id]); if (!o || !inPool(o)) fail(409, 'This request already has a driver');
    const d = await t.one("SELECT * FROM users WHERE id=$1 AND role='driver' AND active", [driverId]); if (!d) fail(404, 'Driver not found');
    if (!d.online) fail(400, `${d.name} is offline`);
    const busy = await t.one(`SELECT id FROM orders o WHERE driver_id=$1 AND ${ACTIVE_SQL} LIMIT 1`, [d.id]); if (busy) fail(400, `${d.name} is already on a job`);
    const next = o.service === 'food' ? o.status : 'accepted';
    await t.q('UPDATE orders SET driver_id=$1, status=$2, priority=false, updated_at=now() WHERE id=$3', [d.id, next, id]);
    const dist = C.km((o.details || {}).pickup, d);
    await event(t, id, next, `Assigned by ${req.user.name} to ${d.name}${d.plate ? ' · ' + d.plate : ''}${dist != null ? `, ${dist.toFixed(1)} km away` : ''}`, req.user.name);
  });
  const o = await getOrder(id); emitOrder(o, true); io.to('user:' + driverId).emit('assigned', o); io.to('admin').emit('fleet'); res.json(o);
}));
app.get('/api/admin/support', staff, wrap(async (req, res) => {
  res.json(await db.q(`SELECT DISTINCT ON (s.customer_id) s.customer_id, u.name, u.phone, s.body, s.from_role, s.created_at FROM support s JOIN users u ON u.id=s.customer_id ORDER BY s.customer_id, s.id DESC`));
}));
app.get('/api/admin/settings', staff, wrap(async (req, res) => res.json(SETTINGS)));
app.put('/api/admin/settings', auth('admin'), wrap(async (req, res) => {
  const b = req.body || {};
  if (b.commission) { const c = {}; for (const k of Object.keys(C.FLOWS)) c[k] = Math.min(0.5, Math.max(0, num(b.commission[k] ?? SETTINGS.commission[k]))); await db.q("INSERT INTO settings(key,value) VALUES('commission',$1) ON CONFLICT (key) DO UPDATE SET value=$1", [JSON.stringify(c)]); }
  if (b.fees) { const f = { ...SETTINGS.fees }; for (const k of Object.keys(f)) if (b.fees[k] !== undefined) f[k] = Math.max(0, num(b.fees[k])); await db.q("INSERT INTO settings(key,value) VALUES('fees',$1) ON CONFLICT (key) DO UPDATE SET value=$1", [JSON.stringify(f)]); }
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
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// ---------- demo fleet simulation ----------
// Simulated drivers drift around when free, and drive to the pickup and drop-off of jobs the admin assigns them.
let simBusy = false;
async function simTick() {
  if (simBusy) return; simBusy = true;
  try {
    const sims = await db.q("SELECT * FROM users WHERE role='driver' AND sim AND online AND active");
    if (!sims.length) return;
    const jobs = await db.q(`SELECT * FROM orders o WHERE driver_id = ANY($1) AND ${ACTIVE_SQL}`, [sims.map(x => x.id)]);
    for (const d of sims) {
      const o = jobs.find(j => j.driver_id === d.id);
      let lat = d.lat ?? 6.91, lng = d.lng ?? 79.86;
      if (!o) { lat += (Math.random() - 0.5) * 0.0012; lng += (Math.random() - 0.5) * 0.0012; }
      else {
        const det = o.details || {};
        const toPickup = (['rides', 'delivery'].includes(o.service) && o.status === 'accepted') || (o.service === 'food' && ['accepted', 'preparing', 'ready'].includes(o.status));
        const toDrop = (o.service === 'rides' && o.status === 'on_trip') || (['delivery', 'food'].includes(o.service) && o.status === 'picked_up');
        const target = toPickup ? det.pickup : toDrop ? det.drop : null;
        if (target) {
          const dl = target.lat - lat, dg = target.lng - lng, m = Math.hypot(dl, dg);
          if (C.km({ lat, lng }, target) > 0.15) { const f = Math.min(1, Math.max(0.006, m / 20) / m); lat += dl * f; lng += dg * f; }
          else {
            const next = toPickup ? { rides: 'arrived', delivery: 'picked_up', food: o.status === 'ready' ? 'picked_up' : null }[o.service] : { rides: 'completed', delivery: 'delivered', food: 'delivered' }[o.service];
            if (next) { try { await doStatus(o.id, next, d); } catch (e) {} }
          }
        } else if (o.service === 'rides' && o.status === 'arrived') { try { await doStatus(o.id, 'on_trip', d); } catch (e) {} }
      }
      lat = Math.min(9.9, Math.max(5.9, lat)); lng = Math.min(81.9, Math.max(79.5, lng));
      await db.q('UPDATE users SET lat=$1, lng=$2, loc_at=now() WHERE id=$3', [lat, lng, d.id]);
    }
    io.to('admin').emit('fleet');
  } catch (e) { console.error('sim', e.message); } finally { simBusy = false; }
}

async function resetDemo() { await db.dropAll(); await db.migrate(); await seed.run(); await loadSettings(); }
async function start() {
  if (process.env.RESET_DEMO === '1') await db.dropAll();
  await db.migrate();
  const n = await db.one('SELECT COUNT(*)::int AS n FROM users');
  if (!n.n) { console.log('Seeding demo data...'); await seed.run(); }
  await loadSettings();
  server.listen(PORT, () => console.log(`Serendi demo running on http://localhost:${PORT}`));
  if (process.env.SIM_FLEET !== 'off') setInterval(simTick, 4000);
}
start().catch(e => { console.error('Failed to start', e); process.exit(1); });

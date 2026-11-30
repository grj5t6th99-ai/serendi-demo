// Road routes for pricing and live maps.
// Uses the public OSRM road router when the server can reach it (it can on Railway).
// If it cannot, falls back to straight-line distance x 1.3 and a Colombo traffic speed, so the demo always works.
// For launch, swap OSRM_URL for a paid router (Google Routes, Mapbox) or your own OSRM server.
const C = require('./catalog');

const OSRM_URL = process.env.OSRM_URL || 'https://router.project-osrm.org';
const cache = new Map();
let offlineUntil = 0;

function thin(coords, max = 160) {
  if (coords.length <= max) return coords;
  const step = (coords.length - 1) / (max - 1); const out = [];
  for (let i = 0; i < max; i++) out.push(coords[Math.round(i * step)]);
  return out;
}

// Typical door-to-door speed: about 20 km/h inside Colombo, faster on longer trips that use main roads and expressways.
const trafficMin = k => Math.round(k <= 10 ? k / 20 * 60 : 30 + (k - 10) / 40 * 60) + 2;
function estimate(a, b) {
  const k = Math.max(0.3, (C.km(a, b) || 0) * 1.3);
  return { km: +k.toFixed(2), min: trafficMin(k), coords: [[a.lat, a.lng], [b.lat, b.lng]], source: 'estimate' };
}

async function route(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return null;
  const key = [a.lat, a.lng, b.lat, b.lng].map(x => (+x).toFixed(4)).join(',');
  if (cache.has(key)) return cache.get(key);
  let r = null;
  if (Date.now() > offlineUntil && process.env.ROUTER !== 'off') {
    try {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 2500);
      const res = await fetch(`${OSRM_URL}/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`, { signal: ctl.signal, headers: { 'User-Agent': 'serendi-demo' } });
      clearTimeout(tm);
      const j = await res.json();
      const rt = j && j.routes && j.routes[0];
      if (rt) {
        const k = rt.distance / 1000;
        // OSRM assumes free-flowing roads; Colombo traffic is slower, so take the larger of its time and the typical speed.
        r = { km: +k.toFixed(2), min: Math.max(Math.round(rt.duration / 60) + 1, trafficMin(k)), coords: thin(rt.geometry.coordinates.map(([x, y]) => [+y.toFixed(5), +x.toFixed(5)])), source: 'road' };
      }
    } catch (e) { offlineUntil = Date.now() + 5 * 60 * 1000; }
  }
  if (!r) r = estimate(a, b);
  if (cache.size > 2000) cache.clear();
  cache.set(key, r);
  return r;
}

// Walk a set distance along a path. Returns the new point and the index reached.
function advance(coords, from, idx, stepKm) {
  let pos = { lat: from.lat, lng: from.lng }; let left = stepKm; let i = idx;
  while (i < coords.length && left > 0) {
    const nxt = { lat: coords[i][0], lng: coords[i][1] }; const d = C.km(pos, nxt);
    if (d <= left) { pos = nxt; left -= d; i++; }
    else { const f = left / d; pos = { lat: pos.lat + (nxt.lat - pos.lat) * f, lng: pos.lng + (nxt.lng - pos.lng) * f }; left = 0; }
  }
  return { pos, idx: i, done: i >= coords.length };
}

function pathKm(coords) { let t = 0; for (let i = 1; i < coords.length; i++) t += C.km({ lat: coords[i - 1][0], lng: coords[i - 1][1] }, { lat: coords[i][0], lng: coords[i][1] }); return t; }

// Road distance still to go from a point, along a path.
function leftOn(path, p) {
  if (!path || path.length < 2) return null;
  if (path.length === 2) return C.km(p, { lat: path[1][0], lng: path[1][1] }) * 1.3;
  let bi = 0, bd = 1e9; path.forEach((q, i) => { const x = C.km(p, { lat: q[0], lng: q[1] }); if (x < bd) { bd = x; bi = i; } });
  const nx = Math.min(bi + 1, path.length - 1);
  return C.km(p, { lat: path[nx][0], lng: path[nx][1] }) + pathKm(path.slice(nx));
}

module.exports = { route, estimate, advance, pathKm, leftOn, trafficMin };

// Shared helpers for the Serendi apps: API calls, live socket, icons, formatting, sign-in.
window.SR = (() => {
  const IC = {heart:'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',globe:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z',plane:'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z',bed:'M3 6v13M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-8v6M6.5 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',bowl:'M3 11h18a9 9 0 0 1-18 0zM8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M16 7c0-1.5 1-2 1-3.5',car:'M4 16v-4l2-5h12l2 5v4zM4 12h16M7.5 19.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM16.5 19.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',cloche:'M3 18h18M5 18a7 7 0 0 1 14 0M12 8.5V6M10 6h4',key:'M10 14a4 4 0 1 0-1-7.9 4 4 0 0 0 1 7.9zM13 12l8 8M17 16l2-2M19 18l1.5-1.5',box:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',crown:'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z',home:'M3 11l9-7 9 7v9h-6v-6H9v6H3z',ticket:'M3 9V5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6zM14 5v14',wallet:'M3 7h15a3 3 0 0 1 3 3v9H3zM3 7V6a2 2 0 0 1 2-2h11M16 13.5h2',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',back:'M15 5l-7 7 7 7',pin:'M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',check:'M5 12l5 5 9-10',plus:'M12 5v14M5 12h14',minus:'M5 12h14',shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',phone:'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',share:'M12 3v12M7 8l5-5 5 5M5 14v6h14v-6',upload:'M12 16V4M7 9l5-5 5 5M4 20h16',swap:'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',chat:'M4 5h16v11H9l-5 4z',grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',store:'M3 9l2-5h14l2 5M3 9h18v11H3zM9 20v-6h6v6',cog:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-1-3-2 .3-1.5-1.5.3-2-3-1-1 2h-2l-1-2-3 1 .3 2L5.3 7.3l-2-.3-1 3 2 1v2l-2 1 1 3 2-.3 1.5 1.5-.3 2 3 1 1-2h2l1 2 3-1-.3-2 1.5-1.5 2 .3 1-3-2-1z',power:'M12 3v9M6.3 6.3a8 8 0 1 0 11.4 0',refresh:'M20 11a8 8 0 0 0-15-3M4 4v4h4M4 13a8 8 0 0 0 15 3M20 20v-4h-4',logout:'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',send:'M4 12l16-8-6 16-3-7z',x:'M6 6l12 12M18 6L6 18',bolt:'M13 3L4 14h7l-1 7 9-11h-7z',chart:'M4 20V10M10 20V4M16 20v-7M22 20H2',pill:'M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7zM8.5 8.5l7 7',camera:'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',bell:'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'};
  const icon = (n, s = 22, w = 1.9) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n] || ''}"/></svg>`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dd = s => { const p = String(s || '').split('-'); return p.length === 3 ? Number(p[2]) + ' ' + MON[Number(p[1]) - 1] : esc(s); };
  const when = s => { const d = new Date(s); if (isNaN(d)) return ''; const today = new Date().toDateString() === d.toDateString(); const hm = d.toTimeString().slice(0, 5); return today ? hm : d.getDate() + ' ' + MON[d.getMonth()] + ', ' + hm; };
  const SYM = { LKR: 'Rs', PKR: 'PKR', BDT: '৳', INR: '₹', QAR: 'QAR', AED: 'AED', SAR: 'SAR', KWD: 'KWD', OMR: 'OMR', GBP: '£' };
  // fmt(amount, display, rate, currency): display 'USD' converts with rate (units of the currency per dollar).
  const fmt = (n, cur = 'LKR', rate = 300, c = 'LKR') => cur === 'USD' ? 'US$ ' + Math.max(1, Math.round(n / rate)).toLocaleString('en-US') : (SYM[c] || c) + ' ' + Math.round(n).toLocaleString('en-US');
  const SVC = { flights: { i: 'plane', c: '#4b3fd1', n: 'Flights' }, hotels: { i: 'bed', c: '#0b7f88', n: 'Hotels' }, food: { i: 'bowl', c: '#d9480f', n: 'Food' }, rides: { i: 'car', c: '#1d7a3e', n: 'Rides' }, catering: { i: 'cloche', c: '#b0306f', n: 'Catering' }, rentals: { i: 'key', c: '#8a5a00', n: 'Rentals' }, delivery: { i: 'box', c: '#2a5bd7', n: 'Delivery' }, pharmacy: { i: 'pill', c: '#0f8a6a', n: 'Pharmacy' } };

  let token = null, app = 'customer', sock = null;
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
  function init(name) { app = name; token = store.get('serendi_' + name); return !!token; }
  async function api(path, body, method) {
    const r = await fetch('/api' + path, { method: method || (body !== undefined ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body !== undefined ? JSON.stringify(body) : undefined });
    let data = null; try { data = await r.json(); } catch (e) {}
    if (r.status === 401 && token) { logout(); }
    if (!r.ok) throw new Error((data && data.error) || 'Network error. Check your connection.');
    return data;
  }
  function connect(handlers) {
    if (!window.io || !token) return null;
    if (sock) sock.disconnect();
    sock = window.io({ auth: { token } });
    for (const [ev, fn] of Object.entries(handlers || {})) sock.on(ev, fn);
    return sock;
  }
  function logout() { store.set('serendi_' + app, null); token = null; if (sock) sock.disconnect(); location.reload(); }

  let tt; function toast(m, el) { const t = el || document.getElementById('toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); }

  // Sign-in card: phone, code, plus one-tap demo accounts for the roles this app accepts.
  async function login(el, opts) {
    const roles = opts.roles; let accounts = [];
    try { accounts = (await api('/demo-accounts')).filter(a => roles.includes(a.role)); } catch (e) {}
    const st = { phone: opts.phone || '', step: 'phone', err: '' };
    return new Promise(resolve => {
      const draw = () => {
        el.innerHTML = `<div class="login"><div class="brand">${icon('bolt', 26)}<div><b>Serendi</b><span>by Global Travel Zone</span></div></div>
<h1>${esc(opts.title)}</h1><p class="muted">${esc(opts.sub || '')}</p>
<form id="lf">${st.step === 'phone' ? `<label class="field"><span>Mobile number</span><input id="lp" type="tel" inputmode="tel" autocomplete="tel" placeholder="+94 77 123 4567" value="${esc(st.phone)}" required></label><button class="btn" type="submit">Send code</button>`
          : `<p>Code sent to <b>${esc(st.phone)}</b>. Demo code: <b>123456</b></p><label class="field"><span>6-digit code</span><input id="lc" inputmode="numeric" autocomplete="one-time-code" maxlength="6" value="123456" required></label>${opts.askName ? '<label class="field"><span>Your name (new customers)</span><input id="ln" autocomplete="name" placeholder="e.g. Sarah"></label>' : ''}<button class="btn" type="submit">Sign in</button><button class="btn ghost" type="button" id="lb">Use another number</button>`}
${st.err ? `<p class="err">${esc(st.err)}</p>` : ''}</form>
${accounts.length ? `<div class="demo"><p class="muted">Demo accounts, one tap</p>${accounts.map(a => `<button class="acct" data-ph="${esc(a.phone)}"><b>${esc(a.partner || a.name)}</b><span>${esc(a.partner ? a.type : a.role === 'driver' ? a.vehicle + ' driver' : a.role)} · ${esc(a.phone)}</span></button>`).join('')}</div>` : ''}</div>`;
        el.querySelector('#lf').onsubmit = async e => {
          e.preventDefault(); st.err = '';
          try {
            if (st.step === 'phone') { st.phone = el.querySelector('#lp').value.replace(/\s/g, ''); await api('/auth/otp', { phone: st.phone }); st.step = 'code'; draw(); }
            else { const r = await api('/auth/verify', { phone: st.phone, code: el.querySelector('#lc').value, app: opts.app, name: el.querySelector('#ln') ? el.querySelector('#ln').value : '' }); token = r.token; store.set('serendi_' + app, token); resolve(r.user); }
          } catch (er) { st.err = er.message; draw(); }
        };
        const lb = el.querySelector('#lb'); if (lb) lb.onclick = () => { st.step = 'phone'; draw(); };
        el.querySelectorAll('.acct').forEach(b => b.onclick = async () => { st.phone = b.dataset.ph; try { const r = await api('/auth/verify', { phone: st.phone, code: '123456', app: opts.app }); token = r.token; store.set('serendi_' + app, token); resolve(r.user); } catch (er) { st.err = er.message; draw(); } });
      };
      draw();
    });
  }
  const blobs = {};
  async function img(path) { if (blobs[path]) return blobs[path]; const r = await fetch('/api' + path, { headers: token ? { authorization: 'Bearer ' + token } : {} }); if (!r.ok) throw new Error('Could not load the file'); const b = await r.blob(); return (blobs[path] = { url: URL.createObjectURL(b), type: b.type }); }
  return { img, IC, icon, esc, dd, when, fmt, SVC, init, api, connect, logout, toast, login, store, MON };
})();

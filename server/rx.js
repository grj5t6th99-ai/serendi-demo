// Prescription screening: AI reading (Claude vision) plus rule checks.
// The result is a first screen only. A licensed pharmacist always makes the final decision.
const C = require('./catalog');

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const PROMPT = `You are screening a photo or scan uploaded as a medical prescription to a Sri Lankan pharmacy delivery app.
Read it carefully and reply with one JSON object only, no other text, in exactly this shape:
{"is_prescription": boolean, "legible": boolean, "prescriber_name": string|null, "prescriber_reg_no": string|null, "clinic": string|null,
 "date": "YYYY-MM-DD"|null, "patient_name": string|null, "patient_age": string|null, "signature_or_stamp": boolean,
 "medicines": [{"name": string, "strength": string|null, "dose": string|null, "duration": string|null, "quantity": string|null}],
 "signs_of_alteration": boolean, "alteration_notes": string|null, "notes": string|null}
prescriber_reg_no is the Sri Lanka Medical Council (SLMC) registration number if shown. Dates on Sri Lankan prescriptions are usually day/month/year.
Never guess: use null for anything you cannot read. Set signs_of_alteration true only for visible tampering such as overwritten dates, mismatched handwriting or pasted text.`;

const aiOn = () => !!process.env.ANTHROPIC_API_KEY;

async function aiRead(buf, mime) {
  if (!aiOn()) return null;
  const data = buf.toString('base64');
  const block = mime === 'application/pdf' ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data } } : { type: 'image', source: { type: 'base64', media_type: mime, data } };
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 45000);
  try {
    // Try the configured API version first, then the other known one if the API rejects the version.
    const versions = [...new Set([process.env.ANTHROPIC_VERSION || '2023-06-01', '2026-10-21', '2023-06-01'])];
    let r, j;
    for (const v of versions) {
      r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST', signal: ctl.signal,
        headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': v },
        body: JSON.stringify({ model: MODEL, max_tokens: 1500, messages: [{ role: 'user', content: [block, { type: 'text', text: PROMPT }] }] })
      });
      j = await r.json().catch(() => ({}));
      const msg = (j.error && j.error.message) || '';
      if (r.ok || !/version/i.test(msg)) break;
    }
    if (!r.ok) throw new Error((j.error && j.error.message) || 'AI reading failed');
    const text = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    const m = text.match(/\{[\s\S]*\}/); if (!m) throw new Error('AI reply was not JSON');
    return JSON.parse(m[0]);
  } finally { clearTimeout(timer); }
}

// What the built-in sample prescriptions say, so the demo works without an AI key.
function sampleReading(kind, patient, today) {
  const d = new Date(today); const iso = x => x.toISOString().slice(0, 10);
  const base = { is_prescription: true, legible: true, prescriber_name: 'Dr. A. M. Senanayake', prescriber_reg_no: '23456', clinic: 'Lakeside Medical Centre, Colombo 05', date: iso(d), patient_name: patient || 'Nimal Perera', patient_age: '58', signature_or_stamp: true, signs_of_alteration: false, alteration_notes: null, notes: 'Demo sample',
    medicines: [{ name: 'Amlodipine', strength: '5 mg', dose: '1 tablet daily', duration: '30 days', quantity: '30' }, { name: 'Metformin', strength: '500 mg', dose: '1 tablet twice daily', duration: '30 days', quantity: '60' }, { name: 'Atorvastatin', strength: '20 mg', dose: '1 tablet at night', duration: '30 days', quantity: '30' }] };
  if (kind === 'expired') base.date = iso(new Date(d.getTime() - 62 * 864e5));
  if (kind === 'noreg') { base.prescriber_reg_no = null; base.signature_or_stamp = false; }
  if (kind === 'controlled') base.medicines = [{ name: 'Tramadol', strength: '50 mg', dose: '1 tablet three times daily', duration: '10 days', quantity: '30' }, { name: 'Diazepam', strength: '5 mg', dose: '1 tablet at night', duration: '10 days', quantity: '10' }];
  return base;
}

const words = s => String(s || '').toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !['mrs', 'miss', 'master', 'baby'].includes(w));

// Rule checks. Each is pass, warn (pharmacist should look) or fail (cannot be accepted).
function evaluate(r, ctx) {
  const checks = []; const add = (key, label, state, detail) => checks.push({ key, label, state, detail });
  if (!r || !r.is_prescription) {
    add('is_rx', 'Is a prescription', 'fail', 'This does not look like a medical prescription.');
    return { verdict: 'rejected', reason: 'This does not look like a prescription. Upload a clear photo of the doctor\'s prescription.', checks };
  }
  add('is_rx', 'Is a prescription', 'pass', r.clinic ? `From ${r.clinic}` : 'Looks like a prescription');
  add('legible', 'Readable', r.legible ? 'pass' : 'warn', r.legible ? 'Text could be read' : 'Parts are hard to read. The pharmacist will check.');
  if (r.prescriber_name && r.prescriber_reg_no) add('doctor', 'Doctor and SLMC number', 'pass', `${r.prescriber_name}, SLMC ${r.prescriber_reg_no}`);
  else add('doctor', 'Doctor and SLMC number', 'warn', r.prescriber_name ? `${r.prescriber_name}, but no SLMC registration number found` : 'No doctor name or SLMC registration number found');
  const valid = ctx.validDays || 30;
  if (!r.date) add('date', 'Date', 'warn', 'No date found');
  else {
    const age = Math.floor((Date.parse(ctx.today) - Date.parse(r.date)) / 864e5);
    if (isNaN(age)) add('date', 'Date', 'warn', 'Date could not be read');
    else if (age < -1) add('date', 'Date', 'fail', `Dated in the future (${r.date})`);
    else if (age > valid) add('date', 'Date', 'fail', `Written ${age} days ago. Prescriptions are accepted for ${valid} days.`);
    else add('date', 'Date', 'pass', `Written ${age <= 0 ? 'today' : age + ' day' + (age === 1 ? '' : 's') + ' ago'} (${r.date})`);
  }
  if (!r.patient_name) add('patient', 'Patient name', 'warn', 'No patient name found');
  else if (ctx.patient && !words(r.patient_name).some(w => words(ctx.patient).includes(w))) add('patient', 'Patient name', 'warn', `Written for ${r.patient_name}, but uploaded for ${ctx.patient}`);
  else add('patient', 'Patient name', 'pass', r.patient_name + (r.patient_age ? `, ${r.patient_age}` : ''));
  add('sign', 'Signature or stamp', r.signature_or_stamp ? 'pass' : 'warn', r.signature_or_stamp ? 'Signed or stamped' : 'No signature or stamp found');
  const meds = (r.medicines || []).filter(m => m && m.name);
  const bad = meds.filter(m => C.CONTROLLED.some(c => String(m.name).toLowerCase().includes(c)));
  if (!meds.length) add('meds', 'Medicines', 'warn', 'No medicines could be read');
  else if (bad.length) add('meds', 'Controlled medicines', 'fail', `${bad.map(m => m.name).join(', ')} cannot be delivered. Take the original prescription to a pharmacy in person.`);
  else add('meds', 'Medicines', 'pass', `${meds.length} medicine${meds.length > 1 ? 's' : ''}, none on the controlled list`);
  add('alter', 'No signs of editing', r.signs_of_alteration ? 'fail' : 'pass', r.signs_of_alteration ? (r.alteration_notes || 'Looks edited or altered') : 'No visible changes');
  if (ctx.dispensed) add('dup', 'Not already used', 'fail', 'This exact prescription was already dispensed through Serendi. A new prescription is needed.');
  else if (ctx.seenBefore) add('dup', 'Not already used', 'warn', 'The same prescription was uploaded before. The pharmacist will check it is a repeat.');
  else add('dup', 'Not already used', 'pass', 'First time this prescription is used');
  const fails = checks.filter(c => c.state === 'fail'), warns = checks.filter(c => c.state === 'warn');
  if (fails.length) return { verdict: 'rejected', reason: fails.map(c => c.detail).join(' '), checks };
  if (warns.length) return { verdict: 'review', reason: 'A pharmacist must look at: ' + warns.map(c => c.label.toLowerCase()).join(', ') + '.', checks };
  return { verdict: 'valid', reason: 'All checks passed. The pharmacist confirms before dispensing.', checks };
}

// A simple SVG prescription used for the seeded demo history.
function svgPrescription(patient, dateIso) {
  const d = dateIso.split('-').reverse().join('/');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200"><rect width="900" height="1200" fill="#fffdf6"/><rect x="0" y="0" width="900" height="150" fill="#e8f1fb"/><text x="50" y="70" font-family="Georgia" font-size="38" fill="#173a6b">Lakeside Medical Centre</text><text x="50" y="112" font-family="Arial" font-size="22" fill="#33507a">Dr. A. M. Senanayake MBBS (Col) · SLMC Reg. No. 23456</text><text x="50" y="210" font-family="Arial" font-size="24" fill="#222">Name: ${patient}</text><text x="600" y="210" font-family="Arial" font-size="24" fill="#222">Date: ${d}</text><text x="50" y="320" font-family="Georgia" font-size="64" fill="#173a6b">℞</text><g font-family="Georgia" font-style="italic" font-size="34" fill="#1b2a8f"><text x="80" y="420">Losartan 50 mg  1 tab daily  x 30 days</text><text x="80" y="500">Atorvastatin 10 mg  1 tab nocte  x 30 days</text></g><path d="M560 1010 c40 -60 80 30 120 -20 s60 40 100 -10" stroke="#1b2a8f" stroke-width="4" fill="none"/><circle cx="700" cy="1080" r="62" fill="none" stroke="#7a3fa0" stroke-width="4"/><text x="700" y="1088" font-family="Arial" font-size="18" text-anchor="middle" fill="#7a3fa0">SLMC 23456</text></svg>`;
}

module.exports = { aiOn, aiRead, sampleReading, evaluate, svgPrescription, MODEL };

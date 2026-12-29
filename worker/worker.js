// Landers On Tour sign-in gatekeeper (Cloudflare Worker).
//
// The site is static, so it can't hold a GitHub key. This Worker does:
//   POST /login   {credential: <Google ID token>}  ->  {session, email, name, exp}
//                 Only emails in ALLOWED_EMAILS get a session.
//   GET|PUT /gh/contents/<path>   proxied to the GitHub contents API for REPO,
//                 using the GitHub token stored here, for signed-in users only.
//   GET /flights?from=ORD,MDW&to=BNA&date=2027-02-18   one-way fares from SerpApi's
//                 Google Flights search, for signed-in users only.
//   GET /price-check?from=ORD&to=BNA&date=2027-02-18&nonstop=1   Google's 60-day
//                 price history and usual range for that route, signed-in only.
//   GET/POST/DELETE /watches   the price watch list, signed-in only. A daily Cron
//                 Trigger rechecks each one weekly. When one gets cheaper, or the
//                 advice turns to Buy now, it goes in ALERTS_PATH in the repo, and a
//                 daily Claude cloud task emails it.
//
// Settings (Cloudflare dashboard > Worker > Settings > Variables and Secrets):
//   GOOGLE_CLIENT_ID  text    the Web client ID from Google Cloud
//   ALLOWED_EMAILS    text    comma-separated, e.g. you@gmail.com,jen@gmail.com
//   REPO              text    bmlanders/adventures
//   ALLOWED_ORIGINS   text    https://bmlanders.github.io,http://localhost:4000
//   GITHUB_TOKEN      secret  fine-grained token, Contents read/write on REPO only
//   SESSION_SECRET    secret  any long random string (signs the 90-day sessions)
//   SERPAPI_KEY       secret  from serpapi.com/manage-api-key (only the flights page needs it)
//   FLIGHTS           KV namespace binding, holds the price watch list

const SESSION_DAYS = 90;

// ---- price watch: one KV entry per watched flight, rechecked weekly by a cron ----
const WATCH_MAX = 15;        // about 130 searches a month if they're all used (2 per check)
const WATCH_EVERY = 6.5;     // days between checks
const WATCH_PER_RUN = 5;
const ALERTS_PATH = '_data/flight_alerts.json'; // public: never put names or emails in it
const ALERTS_KEEP = 30;
const AIRPORTS_RE = /^[A-Z]{3}(,[A-Z]{3}){0,6}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

async function allWatches(env) {
  const { keys } = await env.FLIGHTS.list({ prefix: 'w:' });
  const list = await Promise.all(keys.map(k => env.FLIGHTS.get(k.name, 'json')));
  return list.filter(Boolean).sort((a, b) => a.date.localeCompare(b.date));
}
// Build a clean watch from what the page sent, or null.
function cleanWatch(b, user) {
  const f = b.flight || {}, text = (v, n) => String(v == null ? '' : v).slice(0, n), price = Math.round(+b.price);
  if (!AIRPORTS_RE.test(b.from) || !AIRPORTS_RE.test(b.to) || !DATE_RE.test(b.date) || !(price > 0) || !/^[A-Z]{3}$/.test(f.from) || !/^[A-Z]{3}$/.test(f.to)) return null;
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(), by: user.name, from: b.from, to: b.to, date: b.date, lo: +b.lo || 0, hi: +b.hi || 24, stops: b.stops ? 1 : 0, intl: !!b.intl,
    flight: { no: text(f.no, 60), airline: text(f.airline, 60), from: f.from, to: f.to, dep: text(f.dep, 16), arr: text(f.arr, 16) },
    checked: now, history: [{ at: now, price }],
  };
}
async function checkWatch(w, env) {
  const row = '[].{price, flights[].{airline, flight_number, departure_airport.{id, time}}}';
  const params = new URLSearchParams({
    engine: 'google_flights', type: '2', travel_class: '1', adults: '1', bags: '1',
    departure_id: w.from, arrival_id: w.to, outbound_date: w.date, stops: w.stops ? '2' : '1',
    gl: 'us', hl: 'en', currency: 'USD', deep_search: 'true', show_hidden: 'true',
    json_restrictor: `error, best_flights${row}, other_flights${row}`, api_key: env.SERPAPI_KEY,
  });
  if (!w.intl) params.set('exclude_basic', 'true');
  const r = await fetch('https://serpapi.com/search.json?' + params);
  if (!r.ok) throw new Error('SerpApi ' + r.status);
  const d = await r.json();
  if (d.error && !/no results|any results/i.test(d.error)) throw new Error(d.error);
  const list = [...(d.best_flights || []), ...(d.other_flights || [])].filter(x => {
    const s = x.flights || [], t = s[0] && s[0].departure_airport.time;
    if (!t || !(x.price > 0) || s.length - 1 > w.stops) return false;
    const h = +t.slice(11, 13) + t.slice(14, 16) / 60;
    return h >= w.lo && h <= w.hi;
  });
  const same = list.find(x => x.flights.map(s => s.flight_number).join(', ') === w.flight.no && x.flights[0].departure_airport.id === w.flight.from);
  const low = list.sort((a, b) => a.price - b.price)[0];
  const at = new Date().toISOString(), before = w.history[w.history.length - 1];
  const was = (w.history.filter(x => x.price).pop() || {}).price;
  const advice = await buyOrWait(w, env), reasons = [];
  if (same && same.price < was) reasons.push('cheaper');
  // another flight that fits beats ours, and we haven't already said so at this price
  if (low && low !== same && low.price < (same ? same.price : was) && !(before.low > 0 && before.low <= low.price)) reasons.push('cheaper-option');
  if (advice && advice.head === 'Buy now' && w.advice !== 'Buy now') reasons.push('buy-now');
  if (advice) w.advice = advice.head;
  const alert = reasons.length ? {
    id: `${w.id.slice(0, 8)}-${at.slice(0, 10)}`, at, reasons, date: w.date, flight: w.flight,
    was, now: same ? same.price : null, started: w.history[0].price,
    cheapest: low && low !== same ? { airline: low.flights[0].airline, no: low.flights.map(x => x.flight_number).join(', '), from: low.flights[0].departure_airport.id, dep: low.flights[0].departure_airport.time, stops: low.flights.length - 1, price: low.price } : null,
    advice: advice && advice.head, why: advice && advice.why,
  } : null;
  w.checked = at;
  w.history = [...w.history, { at, price: same ? same.price : null, low: low ? low.price : null, lowBy: low ? low.flights[0].airline : null }].slice(-60);
  return alert;
}

// ---- buy now or wait: same rules as advise() in assets/js/flights.js, keep them in step ----
const WINDOWS = {
  us: { best: 39, lo: 22, hi: 57, what: 'US flights' },
  xmas: { best: 56, lo: 33, hi: 67, what: 'Christmas week flights' },
  abroad: { best: 89, lo: 50, hi: 133, what: 'International flights' },
};
const niceDay = (d, back = 0) => new Date(Date.parse(d) - back * 864e5).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
function advise(w, p) {
  const win = w.intl ? WINDOWS.abroad : /-12-(2\d|3[01])/.test(w.date) ? WINDOWS.xmas : WINDOWS.us;
  const left = Math.round((Date.parse(w.date) - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5), late = left < win.lo, why = [];
  let pts = late ? -3 : !w.intl && left > win.best ? 1 : 0;
  if (p && Number.isFinite(p.lowest_price)) {
    const now = p.lowest_price, low = /low/.test(p.price_level), high = /high/.test(p.price_level), r = p.typical_price_range;
    const h = (p.price_history || []).map(x => x[1]).filter(Number.isFinite);
    pts += high ? 2 : low ? -2 : 0;
    why.push(`Google's cheapest ${w.stops ? 'flight' : 'nonstop'} from ${w.flight.from} is $${now}, ${low ? 'low' : high ? 'high' : 'normal'} for this route${r ? ` (usually $${r[0]} to $${r[1]})` : ''}.`);
    if (h.length > 13) {
      const min = Math.min(...h);
      if (Math.max(...h) <= min * 1.05) why.push('It has barely moved in two months.');
      else if (now <= min * 1.03) { pts -= 1; why.push("That's about the lowest it's been in two months."); }
      else { if (now >= min * 1.15) pts += 1; why.push(`It's been as low as $${min} in the past two months.`); }
    }
  }
  if (late) why.push(`${win.what} are usually cheapest ${win.lo} to ${win.hi} days out, and this one leaves in ${left}.`);
  else if (w.intl) why.push(`${win.what} rarely drop much, so Google says to book as soon as you can.`);
  else if (left > win.best) why.push(`${win.what} are usually cheapest about ${win.best} days out, around ${niceDay(w.date, win.best)}.`);
  else why.push(`${win.what} are usually cheapest ${win.lo} to ${win.hi} days out, and you're in that window.`);
  if (pts > 0) why.push(`Buy by ${niceDay(w.date, win.lo)} either way.`);
  return { head: pts > 1 ? 'Wait to buy' : pts > 0 ? 'Fine to wait' : 'Buy now', why: why.join(' ') };
}
// null when the search itself failed, so a hiccup never reads as a change of advice
async function buyOrWait(w, env) {
  try {
    const r = await fetch('https://serpapi.com/search.json?' + priceParams(w.flight.from, w.flight.to, w.date, !w.stops, env));
    return r.ok ? advise(w, (await r.json()).price_insights) : null;
  } catch (e) { return null; }
}
// Google only gives price history for one airport pair, and not once basic
// economy is excluded, so this is the cheapest ticket of any kind.
const priceParams = (from, to, date, nonstop, env) => new URLSearchParams({
  engine: 'google_flights', type: '2', departure_id: from, arrival_id: to, outbound_date: date,
  stops: nonstop ? '1' : '2', // SerpApi: 1 = nonstop, 2 = up to one stop
  gl: 'us', hl: 'en', currency: 'USD',
  json_restrictor: 'error, price_insights', api_key: env.SERPAPI_KEY,
});

// Add alerts to the file in the repo, newest first.
async function publishAlerts(alerts, env) {
  const url = `https://api.github.com/repos/${env.REPO}/contents/${ALERTS_PATH}`;
  const headers = { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'landers-on-tour-worker' };
  const get = await fetch(url + '?ref=main', { headers });
  if (!get.ok && get.status !== 404) throw new Error('GitHub ' + get.status);
  const file = get.ok ? await get.json() : null;
  const old = file ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(file.content.replace(/\s/g, '')), c => c.charCodeAt(0)))).alerts : [];
  const ids = new Set(alerts.map(a => a.id));
  const text = JSON.stringify({ alerts: [...alerts, ...old.filter(a => !ids.has(a.id))].slice(0, ALERTS_KEEP) }, null, 2) + '\n';
  const put = await fetch(url, { method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({
    message: 'Flight price alert', branch: 'main', content: btoa(String.fromCharCode(...new TextEncoder().encode(text))), ...(file ? { sha: file.sha } : {}),
  }) });
  if (!put.ok) throw new Error('GitHub ' + put.status);
}

// Only the fields the flights page reads. The full answer is close to 1 MB.
const FLIGHT_ROW = '[].{price, total_duration, layovers[].{id, duration}, flights[].{airline, flight_number, departure_airport.{id, time}, arrival_airport.{id, time}, often_delayed_by_over_30_min}}';
const FLIGHT_FIELDS = `error, best_flights${FLIGHT_ROW}, other_flights${FLIGHT_ROW}`;

async function serpapi(params, json) {
  const r = await fetch('https://serpapi.com/search.json?' + params);
  const data = await r.json().catch(() => ({}));
  if (r.ok) return json(data);
  // Never pass on a 401: the site reads that as "your sign-in expired".
  const message = r.status === 429 ? 'Out of free flight searches for now (50 an hour, 250 a month).'
    : r.status === 401 ? 'SerpApi did not accept the SERPAPI_KEY in the Worker.'
    : data.error || `Flight search failed (${r.status}).`;
  return json({ message }, r.status === 429 ? 429 : 502);
}

export default {
  // Runs daily (Cron Trigger). Each watch is due once a week.
  async scheduled(event, env) {
    if (!env.FLIGHTS || !env.SERPAPI_KEY) return;
    const day = new Date().toISOString().slice(0, 10), due = [];
    for (const w of await allWatches(env)) {
      if (w.date < day) await env.FLIGHTS.delete('w:' + w.id);
      else if (Date.now() - Date.parse(w.checked) > WATCH_EVERY * 864e5) due.push(w);
    }
    due.sort((a, b) => a.checked.localeCompare(b.checked));
    // Alerts wait in KV until GitHub has them, so one failed save doesn't lose any.
    let alerts = (await env.FLIGHTS.get('alerts', 'json')) || [];
    for (const w of due.slice(0, WATCH_PER_RUN)) {
      try {
        const alert = await checkWatch(w, env);
        // skip it if someone removed it while we were looking
        if (!await env.FLIGHTS.get('w:' + w.id)) continue;
        if (alert) await env.FLIGHTS.put('alerts', JSON.stringify(alerts = [alert, ...alerts]));
        await env.FLIGHTS.put('w:' + w.id, JSON.stringify(w));
      } catch (e) { console.log('watch', w.id, e.message); } // tries again tomorrow
    }
    if (alerts.length) try {
      await publishAlerts(alerts, env);
      await env.FLIGHTS.delete('alerts');
    } catch (e) { console.log('alerts', e.message); } // tries again tomorrow
  },

  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : (allowed[0] || ''),
      'Access-Control-Allow-Methods': 'GET, PUT, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };
    const json = (obj, status = 200) =>
      new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const url = new URL(request.url);
    try {
      if (url.pathname === '/login' && request.method === 'POST') {
        const { credential } = await request.json();
        if (!credential) return json({ message: 'Missing Google credential.' }, 400);
        // Google checks the signature and expiry for us.
        const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential));
        if (!r.ok) return json({ message: 'Google sign-in could not be verified.' }, 401);
        const g = await r.json();
        const email = String(g.email || '').toLowerCase();
        if (g.aud !== env.GOOGLE_CLIENT_ID) return json({ message: 'Sign-in was for a different app.' }, 401);
        if (!['accounts.google.com', 'https://accounts.google.com'].includes(g.iss)) return json({ message: 'Unexpected issuer.' }, 401);
        if (String(g.email_verified) !== 'true') return json({ message: 'That Google email is not verified.' }, 401);
        const list = (env.ALLOWED_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
        if (!list.includes(email)) return json({ message: `${email} isn't on the list for this site.` }, 403);
        const name = g.given_name || g.name || email.split('@')[0];
        const exp = Date.now() + SESSION_DAYS * 864e5;
        const session = await sign({ email, name, exp }, env.SESSION_SECRET);
        return json({ session, email, name, exp });
      }

      if (url.pathname === '/me') {
        const user = await verify(request, env);
        return user ? json(user) : json({ message: 'Not signed in.' }, 401);
      }

      if (url.pathname.startsWith('/gh/')) {
        const user = await verify(request, env);
        if (!user) return json({ message: 'Sign in again.' }, 401);
        const path = url.pathname.slice(4);
        if (!/^contents(\/[\w.\-]+)*\/?$/.test(path) || path.includes('..')) return json({ message: 'Path not allowed.' }, 400);
        if (!['GET', 'PUT'].includes(request.method)) return json({ message: 'Method not allowed.' }, 405);

        let body;
        if (request.method === 'PUT') {
          const b = await request.json();
          // Credit the commit to whoever signed in.
          b.author = { name: user.name, email: user.email };
          b.committer = { name: user.name, email: user.email };
          b.branch = b.branch || 'main';
          body = JSON.stringify(b);
        }
        const gh = await fetch(`https://api.github.com/repos/${env.REPO}/${path}${url.search}`, {
          method: request.method,
          headers: {
            Authorization: `Bearer ${env.GITHUB_TOKEN}`,
            Accept: 'application/vnd.github+json',
            'User-Agent': 'landers-on-tour-worker',
            ...(body ? { 'Content-Type': 'application/json' } : {}),
          },
          body,
        });
        return new Response(gh.body, {
          status: gh.status,
          headers: { ...cors, 'Content-Type': gh.headers.get('Content-Type') || 'application/json', 'Cache-Control': 'no-store' },
        });
      }

      if (url.pathname === '/flights' && request.method === 'GET') {
        const user = await verify(request, env);
        if (!user) return json({ message: 'Sign in again.' }, 401);
        if (!env.SERPAPI_KEY) return json({ message: "The Worker doesn't have a SERPAPI_KEY yet." }, 501);
        const q = (k) => url.searchParams.get(k) || '';
        const airports = /^[A-Z]{3}(,[A-Z]{3}){0,6}$/;
        if (!airports.test(q('from')) || !airports.test(q('to')) || !/^\d{4}-\d{2}-\d{2}$/.test(q('date'))) {
          return json({ message: 'Bad flight search.' }, 400);
        }
        const params = new URLSearchParams({
          engine: 'google_flights', type: '2', travel_class: '1', adults: '1', bags: '1',
          departure_id: q('from'), arrival_id: q('to'), outbound_date: q('date'),
          gl: 'us', hl: 'en', currency: 'USD', deep_search: 'true', show_hidden: 'true',
          json_restrictor: FLIGHT_FIELDS, api_key: env.SERPAPI_KEY,
        });
        // Google can only leave out basic economy on flights within the US.
        if (q('intl') !== '1') params.set('exclude_basic', 'true');
        return serpapi(params, json);
      }

      if (url.pathname === '/watches') {
        const user = await verify(request, env);
        if (!user) return json({ message: 'Sign in again.' }, 401);
        if (!env.FLIGHTS) return json({ message: "The Worker doesn't have its FLIGHTS storage yet. See worker/README.md." }, 501);
        if (request.method === 'GET') return json({ watches: await allWatches(env) });
        if (request.method === 'POST') {
          const w = cleanWatch(await request.json().catch(() => ({})), user);
          if (!w) return json({ message: 'Bad price watch.' }, 400);
          const list = await allWatches(env), dupe = list.find(x => x.date === w.date && x.flight.no === w.flight.no && x.flight.from === w.flight.from);
          if (dupe) return json({ watch: dupe });
          if (list.length >= WATCH_MAX) return json({ message: `That's the most we can watch (${WATCH_MAX}). Remove one first.` }, 409);
          await env.FLIGHTS.put('w:' + w.id, JSON.stringify(w));
          return json({ watch: w });
        }
        if (request.method === 'DELETE') {
          const id = url.searchParams.get('id') || '';
          if (!/^[\w-]{36}$/.test(id)) return json({ message: 'Bad price watch.' }, 400);
          await env.FLIGHTS.delete('w:' + id);
          return json({ ok: true });
        }
        return json({ message: 'Method not allowed.' }, 405);
      }

      if (url.pathname === '/price-check' && request.method === 'GET') {
        const user = await verify(request, env);
        if (!user) return json({ message: 'Sign in again.' }, 401);
        if (!env.SERPAPI_KEY) return json({ message: "The Worker doesn't have a SERPAPI_KEY yet." }, 501);
        const q = (k) => url.searchParams.get(k) || '';
        if (!/^[A-Z]{3}$/.test(q('from')) || !/^[A-Z]{3}$/.test(q('to')) || !/^\d{4}-\d{2}-\d{2}$/.test(q('date'))) {
          return json({ message: 'Bad price check.' }, 400);
        }
        return serpapi(priceParams(q('from'), q('to'), q('date'), q('nonstop') === '1', env), json);
      }

      return json({ ok: true, service: 'landers-on-tour sign-in' });
    } catch (e) {
      return json({ message: 'Worker error: ' + e.message }, 500);
    }
  },
};

// ---- tiny signed session: base64url(payload).base64url(hmac) ----
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
// Cloudflare's atob() rejects unpadded base64, so restore the '=' padding first.
const unb64u = (s) => {
  const b = s.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(b + '='.repeat((4 - b.length % 4) % 4)), c => c.charCodeAt(0));
};
async function key(secret) {
  if (!secret || secret.length < 16) throw new Error('SESSION_SECRET is missing or too short');
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
async function sign(payload, secret) {
  const p = b64u(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign('HMAC', await key(secret), enc.encode(p));
  return p + '.' + b64u(sig);
}
async function verify(request, env) {
  try { return await verifyInner(request, env); } catch (e) { return null; } // junk session = signed out, not a crash
}
async function verifyInner(request, env) {
  const m = (request.headers.get('Authorization') || '').match(/^Bearer\s+([\w-]+)\.([\w-]+)$/);
  if (!m) return null;
  const ok = await crypto.subtle.verify('HMAC', await key(env.SESSION_SECRET), unb64u(m[2]), enc.encode(m[1]));
  if (!ok) return null;
  const user = JSON.parse(new TextDecoder().decode(unb64u(m[1])));
  if (!user.exp || user.exp < Date.now()) return null;
  // Removing someone from ALLOWED_EMAILS locks them out right away, not in 90 days.
  const list = (env.ALLOWED_EMAILS || '').split(',').map(s => s.trim().toLowerCase());
  return list.includes(user.email) ? user : null;
}

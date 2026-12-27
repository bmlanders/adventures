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
//                 Trigger rechecks each one weekly.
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
const WATCH_MAX = 15;        // about 65 searches a month if they're all used
const WATCH_EVERY = 6.5;     // days between checks
const WATCH_PER_RUN = 5;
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
  const at = new Date().toISOString();
  w.checked = at;
  w.history = [...w.history, { at, price: same ? same.price : null, low: low ? low.price : null, lowBy: low ? low.flights[0].airline : null }].slice(-60);
  return w;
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
    for (const w of due.slice(0, WATCH_PER_RUN)) {
      try {
        await checkWatch(w, env);
        // skip it if someone removed it while we were looking
        if (await env.FLIGHTS.get('w:' + w.id)) await env.FLIGHTS.put('w:' + w.id, JSON.stringify(w));
      } catch (e) { console.log('watch', w.id, e.message); } // tries again tomorrow
    }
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
          if ((await allWatches(env)).length >= WATCH_MAX) return json({ message: `That's the most we can watch (${WATCH_MAX}). Remove one first.` }, 409);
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
        // Google only gives price history for one airport pair, and not once
        // basic economy is excluded, so this is the cheapest ticket of any kind.
        return serpapi(new URLSearchParams({
          engine: 'google_flights', type: '2',
          departure_id: q('from'), arrival_id: q('to'), outbound_date: q('date'),
          stops: q('nonstop') === '1' ? '1' : '2', // SerpApi: 1 = nonstop, 2 = up to one stop
          gl: 'us', hl: 'en', currency: 'USD',
          json_restrictor: 'error, price_insights', api_key: env.SERPAPI_KEY,
        }), json);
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

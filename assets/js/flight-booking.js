// Writes a booked flight into a trip page's markdown. Text in, text out, so it
// can be tested in Node. Used by "We booked it" on /flights/.
(function (root) {
  const MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  const utc = s => new Date(s + 'T00:00:00Z');
  const say = (s, o) => utc(s).toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
  const short = s => say(s, { month: 'short', day: 'numeric' });
  const gap = (a, b) => Math.abs(utc(a) - utc(b)) / 864e5;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // f: { date, no, from, to, dep, arr, stops, plus }
  function line(f) {
    return `${esc(f.no)}, ${esc(f.from)} &rarr; ${esc(f.to)} ${f.stops ? f.stops + ' stop' : 'nonstop'} &middot; departs ${esc(f.dep)}, arrives ${esc(f.arr)}${f.plus ? ' the next day' : ''}`;
  }

  function addToDay(text, f) {
    const id = MON[+f.date.slice(5, 7) - 1] + +f.date.slice(8);
    const row = dt => `<div><dt>${dt}</dt><dd>${line(f)}</dd></div>`;
    const open = `<div class="day-block" id="${id}">`, at = text.indexOf(open);
    if (at < 0) {
      const block = `${open}\n  <h3>${say(f.date, { weekday: 'long' })}, ${short(f.date)} · Flight</h3>\n  <dl class="facts">\n    ${row('Flight')}\n  </dl>\n</div>\n\n`;
      // keep the days in order
      const rank = m => MON.indexOf(m.slice(0, 3)) * 40 + +m.slice(3);
      const later = [...text.matchAll(/<div class="day-block" id="([a-z]{3}\d{1,2})">/g)].find(m => rank(m[1]) > rank(id));
      const spot = later ? later.index : text.indexOf('<!-- DAYS_END -->');
      if (spot < 0) throw new Error("Couldn't find where the days go on that trip page.");
      return text.slice(0, spot) + block + text.slice(spot);
    }
    const end = text.indexOf('\n</div>', at);
    if (end < 0) throw new Error(`Couldn't read the ${short(f.date)} section of that trip page.`);
    let day = text.slice(at, end);
    if (day.includes(`<dd>${esc(f.no)},`)) return text; // already there
    const open_ = /<div><dt>([^<]*(?:flight|getting)[^<]*)<\/dt><dd>(?:(?!<\/dd>).)*not booked yet(?:(?!<\/dd>).)*<\/dd><\/div>/i;
    if (open_.test(day)) day = day.replace(open_, (m, dt) => row(dt));
    else {
      const have = [...day.matchAll(/<div><dt>[^<]*(?:flight|getting)[^<]*<\/dt><dd>.*<\/dd><\/div>/gi)].pop();
      const list = day.indexOf('<dl class="facts">');
      if (have) { const p = have.index + have[0].length; day = day.slice(0, p) + '\n    ' + row('Flight') + day.slice(p); }
      else if (list >= 0) { const p = list + '<dl class="facts">'.length; day = day.slice(0, p) + '\n    ' + row('Flight') + day.slice(p); }
      else {
        const p = Math.max(day.indexOf('</h3>') + 5, (/<div class="day-sub">.*<\/div>/.exec(day) || { index: -1, 0: '' }).index + (/<div class="day-sub">.*<\/div>/.exec(day) || [''])[0].length);
        day = `${day.slice(0, p)}\n  <dl class="facts">\n    ${row('Flight')}\n  </dl>${day.slice(p)}`;
      }
    }
    day = day.replace(/,? ?flight( home)? still to book/i, '');
    return text.slice(0, at) + day + text.slice(end);
  }

  // Take the booked half off the trip's "Still to book" entry (fly: in front matter).
  function updateFly(text, date) {
    const stop = text.indexOf('\n---', 4), lines = text.slice(0, stop).split('\n');
    const start = lines.indexOf('fly:');
    if (start < 0) return { text, left: null, hit: false };
    let best = null;
    for (let i = start + 1; i < lines.length && /^\s+- \{/.test(lines[i]); i++) {
      const e = Object.fromEntries([...lines[i].matchAll(/(\w+): "([^"]*)"/g)].map(m => [m[1], m[2]]));
      ['out', 'back'].forEach(k => { if (e[k] && gap(e[k], date) <= 1 && (!best || gap(e[k], date) < best.gap)) best = { i, e, k, gap: gap(e[k], date) }; });
    }
    if (!best) return { text, left: null, hit: false };
    const { i, e, k } = best;
    let left = null;
    if (e.back) {
      left = k === 'back' ? { label: `${e.to || 'Home'}, ${short(e.out)}`, from: e.from, to: e.to, out: e.out }
        : { label: e.from ? `${e.to || 'Home'} to ${e.from}, ${short(e.back)}` : `Home from ${e.to}, ${short(e.back)}`, from: e.to, to: e.from, out: e.back };
      lines[i] = `  - { ${['label', 'from', 'to', 'out'].filter(x => left[x]).map(x => `${x}: "${left[x]}"`).join(', ')} }`;
    } else {
      lines.splice(i, 1);
      if (!/^\s+- \{/.test(lines[start + 1] || '')) lines.splice(start, 1);
    }
    return { text: lines.join('\n') + text.slice(stop), left, hit: true };
  }

  function book(text, f) {
    const fly = updateFly(text, f.date);
    return { text: addToDay(fly.text, f), left: fly.left, hit: fly.hit };
  }
  const api = { book, line };
  if (typeof module !== 'undefined') module.exports = api; else root.LOT_BOOK = api;
})(typeof window === 'undefined' ? globalThis : window);

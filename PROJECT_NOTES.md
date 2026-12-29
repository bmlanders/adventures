# Project notes

Context for anyone (or any Claude session) picking this up. The user-facing
guide is [README.md](README.md); this file is the working history, the design
rules, and the traps.

## What this is

"Landers On Tour" — Brendan and Jen's family trip archive. Jekyll on GitHub
Pages, no backend, no hosting cost. Live at
<https://bmlanders.github.io/adventures/>. Deliberately unlisted: `robots.txt`
disallows everything and every page carries `noindex, nofollow`. Not secret,
just not indexed.

## Working rules

**Edit this repo directly.** An earlier session worked in a separate scratch
folder and copied files in, which was pure overhead and a chance to clobber
things. Clone, edit, commit, push.

**Preview before pushing.** `node tools/preview/server.js` then look at it in a
browser. `node tools/preview/check.js` catches template and contrast problems
without a browser. Do both; a bug that only shows up rendered (the sticky nav
one below) will not show up in the markup.

**Hard-refresh after deploying.** GitHub Pages rebuilds in roughly 20 to 60
seconds, and browsers hold onto `main.css` aggressively. Something looking
broken right after a push is usually a stale stylesheet. Confirm with
`curl -s <css-url> | grep <rule>` before believing it's a real bug.

**No em dashes in copy, and keep the tone human.** A standing preference of
the user's. Applies to site copy, not code comments.

**One trip, one row in Booked.** On the live music shortlist, shows that belong
to the same trip share a single "Already on the calendar" row linking to the
trip page. St. Augustine in April 2027 (Donato, Billy and Goose) is one trip;
don't split it by band.

**New show city? Add its pin.** The map on `/shows/` only pins cities listed in
`CITY_COORDS` in `shows/index.html`. Any other city is silently left off.

## Design direction

The palette is **Boston Celtics green and gold, as an Irish theme**. This is
identity, not decoration: the user is 100% Irish and said the culture is a big
part of who he is. Lean into genuine Celtic and Irish motifs rather than
generic outdoorsy styling.

| Token | Value | Notes |
|---|---|---|
| `--green` | `#007A33` | Official Celtics green |
| `--gold` | `#BA9653` | Official Celtics gold |
| `--gold-deep` | `#7A5C1F` | Darkened so gold-on-gold text clears AA |
| `--live` | `#A34310` | Irish tricolour orange, darkened for AA |
| `--paper` | `#FAF7EF` | Warm Irish linen |
| `--ink` | `#0C120E` | Near-black with a green cast |

Official Celtics green and gold are *not* accessible at small sizes on light
backgrounds. The darkened variants exist for that reason — don't "fix" them
back to the brand values. `check.js` will fail if you do.

Dark hero bands carry a **Celtic knotwork interlace** (`--knot`, an inline SVG
data URI) plus a fine grain overlay. Type is Fraunces for display, Inter for
everything else.

### Components in `assets/css/main.css`

`.facts` logistics table · `.stop` numbered route stop with `.cat` chip
(`.cat.beer` for gold) and `.order` for what to get · `.places` pills for
what-to-see lists · `.tip` gold callout · `.tonight` dinner-and-show pair
(`.tonight.single` for a show alone) · `.recs`/`.rec` recommendation grid ·
`.photo-link` tap-through card for photo albums and maps · `.quote` pull quote
· `.sign-off` per-day closer · `.trip-map` the Leaflet route map (see below)
· `.show-entry`/`.setlist` concert log cards (see "Shows" below).

### Shows (`/shows/`)

A running concert log, separate from `_trips` since not every show has a
whole trip built around it. `shows/index.html` is a single page (not a
collection) with `<!-- SHOWS_START -->`/`<!-- SHOWS_END -->` markers, same
prepend-on-save pattern as a trip's Memories section. The admin page's "Log a
show" step writes `.show-entry` blocks there: artist, venue, date, optional
notes, an optional link back to a related trip (embeds a literal
`{{ '/trips/SLUG/' | relative_url }}` Liquid tag in the generated HTML, same
trick the "Start a new trip" flow uses for its admin-page link), an optional
pasted setlist (one song per line, rendered as a two-column numbered list,
no attempt to detect set breaks or encores), and an optional link out to the
source (setlist.fm, elgoose.net, etc.).

Setlists are pasted in by hand, not fetched live. A real integration would
need an API key and a backend to call it from (this site has neither), and a
plain `fetch()` to most setlist sites gets blocked by their bot protection
even with a key. elgoose.net specifically 403s a bare fetch but loads fine
in an actual browser, so pulling one over is a copy/paste-assisted job, not
an automated one.

**Quick-add.** A floating `+` button on `/shows/` itself opens a small modal
for when the full admin form is more than you need, especially for shows
that came from someone else buying the tickets so there's no confirmation
email to work from. Three fields: band, date, setlist. Band is an
`<input list>` against a datalist built by scraping this page's own
`.show-entry h3` elements at open time, native dropdown-plus-free-text, no
separate list to maintain and no custom combobox. Rule is (band AND date) OR
setlist: paste only a setlist and it tries to infer the other two, a date
regex (`Month D, YYYY` / ISO / `M/D/YYYY`) and a band match against that
same known-bands list. Band inference can only recognize a band that's
already been logged before; it can't invent one from unstructured text, so
a genuinely new band still needs to be typed in. Reuses whatever token is
already in `localStorage` from the admin page rather than asking again;
if there isn't one, it says so and points at `/admin/`.

**Setlist by link, not just pasted text.** The setlist field also accepts a
URL. A bare cross-origin `fetch()` to another site is blocked by CORS from
this page's own origin (confirmed directly: phantasytour.com refuses it
outright), so links go through `r.jina.ai`, a free public reader proxy with
permissive CORS, fetched server-side, no key needed. It only ever sees
what's in the *initial* server-rendered HTML, not anything a page loads in
afterward with its own JS:

- **phantasytour.com** — works well, fully server-rendered. Parses the
  `# {Band} Show • {Date}` heading and the numbered `Set N:`/`Encore:` list.
- **setlist.fm** — works well too, different markup (`# **[Band](…) Setlist**`
  heading, a `_{Date} Setlist_` string, numbered list with segues marked
  `(->)`/`(>)` as separate tokens rather than inline arrows). Both parsers
  run in sequence; whichever matches wins.
- **nugs.net** — works well too, live-download show pages. Title line
  gives band, venue, and date (`{Band} Live Concert Setlist at {Venue} on
  MM-DD-YYYY`) in one shot; the setlist section pairs an `[Audio N](…)`
  clip link with a ` {Song} {MM:SS}` line per track, headed by `Set One`/
  `Set Two`/`Encore`.
- **elgoose.net** — confirmed broken, on both a query-filtered URL and a
  show's own permalink. Its setlist body loads in dynamically after the
  page renders, so the proxy's snapshot never contains it, only the nav
  chrome. The tool detects the elgoose.net hostname specifically and says
  so rather than failing with a generic error.
- Any other site: falls back to the same loose date-regex/known-band
  matching the plain-text-paste path already used, no attempt at a setlist
  since there's no known structure to trust.

**Adding the same show twice updates it instead of duplicating it.** Both
the link path and manual entry compute the same `id` (`date-slugified-band`)
either way, so saving finds a `.show-entry` with that id first
(`findEntryBlock`, depth-counts `<div>`/`</div>` rather than a naive regex,
since a `.setlist` block nests one level deep) and merges the new setlist
and source link into the existing card instead of prepending a new one.

The helper functions here (`ghGet`/`ghPut`/`insertIntoMarkers`/etc.) are
deliberately duplicated from admin/index.html rather than pulled into a
shared module. The admin round-trip had just been confirmed working
end-to-end for the first time; refactoring it to share code with a brand
new feature felt like the wrong moment to introduce risk to something that
finally worked. Worth revisiting if a third page ever needs the same logic.

**New shows insert in date order, not at the top.** First real use of the
quick-add tool put a June 2025 show above a December 2026 one, a plain
prepend, same bug shape as the original "Log a show" admin form. Fixed in
both places with `insertShowSorted`: since every id starts with
`YYYY-MM-DD`, it walks the existing entries and inserts right before the
first one whose id-date is the same day or older, so the list stays sorted
without needing to parse the human-readable `.show-date` text at all.
`insertIntoMarkers` (used for memories/days elsewhere) is untouched; this
is shows-specific.

**Filters and a stats strip on `/shows/`, entirely client-side.** Three
selects, band/year/state, populate from the page's own rendered
`.show-entry` elements (band from `h3`, year from the leading 4 digits of
`id`, state from the trailing `, XX` on `.show-venue`, when there is one)
and just toggle `display:none` on the ones that don't match, no page
reload. The compact stats (`Shows`/`Bands`/`States`) reuse the homepage's
`.masthead .stats` styling, now shared with `.trip-hero .stats` since this
page uses that hero, and recompute from whatever's currently visible, so
they reflect the active filters, not just the full list. Quick-add-only
entries with no venue (that form never collects one) simply don't count
toward any state; that's expected, not a bug to chase.

`shows/index.html` needs its own route in `tools/preview/server.js` and its
own entry in `check.js`'s render targets — it isn't picked up by the trips
loop since it isn't a collection file.

### Weekly setlist lookups

A Claude scheduled task runs every Monday morning (Chicago time) and keeps
`/shows/` current. Its queue is `_data/setlist_queue.yml` (Jekyll never
outputs `_data`, so it isn't on the site). Each run:

1. Gathers shows from three places: what Brendan mentions in the Claude
   project, ticket confirmations forwarded from his main Gmail to the inbox
   Claude reads (Ticketmaster, AXS, Seated, etc.), and the `shows:` lists in
   trip front matter. New ones go in the queue as `upcoming`. Use the trip
   page's `id` when there is one, so the trip's show links land on the card.
2. Assumes he went unless the show is listed under `skipped`.
3. For each show whose date has passed, finds the setlist on setlist.fm.
   If the card already exists (like the Greensky New Year's run, added early
   as "Upcoming, setlist to come"), fills the setlist into it. Otherwise adds
   a new card in date order, with the setlist. Either way it adds the "View
   full setlist" link and marks the show `done`.
4. **Never adds a past show without a setlist.** Queued shows don't get a
   card until their setlist exists, because the page counts and maps every
   card. If setlist.fm has nothing yet, the show stays `pending` and is
   retried the next week. After 3 tries Brendan gets asked (status `asked`)
   whether to keep waiting, use another source, or drop it.

**Late-night ticket dates.** A ticket for a late-night set can carry the
next calendar day (Dogs In A Pile's says "Sat Dec 12, 1:00 AM"). Log it
under the night it belongs to; that's how the phantom 12/12 show happened.

This sandbox can't `curl` setlist.fm (proxy blocks it), but WebFetch on
setlist.fm pages and its `/search?query=` page works. New cities still need
a `CITY_COORDS` pin.

### Trip route map

Every trip's layout (`_layouts/trip.html`) renders a `.trip-map` under the
hero if the trip's front matter has a `map:` list. Leaflet + OpenStreetMap
tiles via cdnjs, no API key, no backend — one marker per waypoint, a dashed
line connecting them in the order listed (or just a centered marker if
there's only one). `default.html` only loads the Leaflet CSS when
`page.map` is set, so pages without a map don't pay for it.

Coordinates are deliberately **city or place level**, hand-picked from
general geographic knowledge, not a geocoding API — there's no key for one
and no backend to call it from. Good enough to show the shape of a route
(Lisbon to Porto, island to island in the Grenadines); not meant to pin an
exact restaurant. Keep new trips' `map:` entries at that same precision
rather than guessing a specific street address.

### Multiple maps per trip (`maps:`)

A trip can use `maps:` instead of `map:` to show several maps, each with a
title, optional note, and a numbered stop list under it (no route line).
Per map: `tall: true` for a 520px map, `min_zoom` to keep it zoomed in to
street level, `streetview: true` to add a Google Street View link per stop,
`focus_label` for a "show all" button when some stops have `focus: false`
(left out of the first view, e.g. Uber-only stops). Per point: `name`,
`what`, `kind` (food default, hotel, show, sight, travel), `lat`, `lng`.
Goosemas 2026 uses this, and its points are **exact**, geocoded from each
address on Google Maps (Dec 2026), because Brendan asked for a street-level
walking map. That's a deliberate exception to the city-level rule above.

## Trips

| Slug | Trip | Status |
|---|---|---|
| `maui-2018` | A week in Maui, family trip, July | complete, stub |
| `punta-mita-2024` | 25th anniversary, Punta Mita, June | complete, stub |
| `portugal-2025` | Ten days, Lisbon → Aveiro → Porto | complete |
| `isbell-radio-city-2026` | Jason Isbell at Radio City, Feb 20–21 | complete |
| `vegas-2026` | The Sphere and The Palazzo, April | complete, stub |
| `rhythm-sails-2026` | Sailing charter, St. Vincent, May | complete |
| `nyc-2026` | Goose at MSG, two nights, June | complete |
| `pnw-2026` | Goose and Greensky, Pacific Northwest, August | upcoming |

Every trip file must keep all four marker comments (`DAYS_START`, `DAYS_END`,
`MEMORIES_START`, `MEMORIES_END`) — the admin page finds them to know where to
insert. `check.js` verifies this.

`vegas-2026`, `maui-2018`, and `punta-mita-2024` are still stubs: dates,
route, and (for the first two) a linked photo album, but no day-by-day
itinerary since there wasn't one to import.

## Traps and findings

**Google Photos cannot be embedded.** Tested in a live iframe: Google returns
a hard 403 by design. Albums render as `.photo-link` tap-through cards
instead. Also worth knowing: a Google Photos share link is "anyone with the
link", so a card versus a click-through is the same exposure either way.

**Custom domain needs `baseurl: ""`.** Currently `/adventures` because the
site is served from a subfolder. On a custom domain it serves from the root
and every stylesheet and link 404s unless `baseurl` is emptied. Change it
*last*, after DNS resolves — otherwise the github.io URL breaks in the
meantime. Full walkthrough is in the README.

**PDF import is heuristic.** `assets/js/pdf-import.js` is shared by the admin
page and `tools/preview/dump-pdf.js` so there's one copy to fix. Real PDFs
found three bugs worth not reintroducing:

- `MAY 2026` parsed as May *20th*, taking digits out of the year. Strip the
  year before looking for a day number.
- Time ranges crossing noon inverted the meridiem: `9:30-12:30pm` became
  9:30 PM. `halfIndex()` handles the 12-then-1..11 ordering.
- Bare times glued onto running page headers, giving entries like
  `12:00 PM | TONIGHT`. `looksLikeDescription()` guards that.

Simple one-column PDFs import well. Heavily designed multi-column ones pair
some times with the wrong text, because the time badges don't share a baseline
with their descriptions. It saves typing; it is not a parser. Always review
the parsed itinerary box before saving.

**Sticky day-nav needs an opaque background.** It's `position: sticky` with no
card behind it, so without a background band the page text shows through the
gaps between pills while scrolling.

### Contractors (`/contractors/`)

A call list for both houses, added Nov 2026. Unlike shows (HTML blocks between
markers), the data is plain JSON at `assets/data/contractors.json`:
`{contractors: [{id, name, company, phone, trade, property: hartford|palos|both,
added, addedBy, reviews: [{date, by, property, rating 0-5, comment}]}]}`. A
rating of 0 means a note without a rating (quoted but didn't hire). The page
renders it all client-side, grouped by trade, best-rated first.

Brendan and Jen both edit, so saves are read-modify-write: `mutate()` fetches
the file fresh, applies the change, PUTs with the sha, and on 409/422 re-reads
and re-applies instead of clobbering. Viewing without a token reads the static
file (cache-busted, so up to a minute behind after a save); with a token it
reads through the API. Who's editing (`lot_who`) is a localStorage pick, not
auth; the token is shared. Same `lot_token`/`lot_repo` keys as the admin page.
GitHub helpers are duplicated again here; that's the third copy, so the
"worth revisiting" note under Shows now applies.

**Smart paste.** The Add form takes a screenshot, a URL, or raw text and
guesses fields (`guessFromText`). Screenshots run through Tesseract.js 5.1.1
(lazy-loaded from jsdelivr, OCR in the browser, nothing uploaded). Images are
grayscaled, upscaled under 1200px wide, and inverted when mostly dark, because
iPhone dark-mode contact cards OCR badly otherwise. Links go through
`r.jina.ai`, same as the setlist importer. Heuristics: tel: links beat other
phone-shaped strings; trade is the keyword set with the most hits; house is
area code first (269 Hartford; 708/773/312/630/815/847 Palos) then town names;
name is the first short 2-3 capitalized-word line that isn't UI chrome. With no
person name the company becomes the name. Tested on a fake dark-mode iPhone
contact card and a mocked well-company site; real-world mileage will vary.

Directory sites (HomeAdvisor, Angi, Yelp) are mostly nav menus, so link-list
lines (`* [Roofing](...)`) are stripped first, and a trade keyword in the page
title or first `# ` heading beats raw keyword counts. On links the person-name
guess is skipped (it was picking reviewer names like "Anita C."); the business
heading becomes the name. HomeAdvisor hides phone numbers behind a button, so
links often come back with no phone; the listing URL is saved in `url` and
shown as a "Site" button on the card.

**Trap: the + button was dead on first deploy.** `main` has `position:
relative; z-index: 1`, which makes it a stacking context, and the footer comes
after it with the same z-index. So a `position: fixed` FAB inside `main` paints
*under* the footer whenever the footer is on screen, which on a short page
(empty list) is always. Clicks hit the footer. Fixed by moving `#ct-fab` and
the modals to `<body>` on load. The Shows quick-add FAB has the same latent
bug; it just never shows because that page is long.

## Deploying

Push to `main`; GitHub Pages builds automatically. Git Credential Manager's
popup and device-code flows both failed on the machine this was built on;
pushing from the GitHub Desktop clone worked. If a push seems to hang, check
whether it actually landed before retrying:

```bash
git ls-remote https://github.com/bmlanders/adventures.git refs/heads/main
```

Never handle the user's GitHub token.

### Flights (`/flights/`)

Page in `flights/index.html`, logic in `assets/js/flights.js`, styles at the end
of `main.css` (`fl-` classes). It calls the Worker's `/flights` route through
`LOT.worker(path)`; the SerpApi key lives only in the Worker (`SERPAPI_KEY`).

- Pick rules: nonstop first, then United unless another nonstop is $75+ cheaper
  (`EDGE`). Basic economy is excluded, except on international flights, where
  Google doesn't support it (`ABROAD` airports), and the page says so.
- Never more than one stop (`STOPS`). "Nonstop only" starts ticked and filters
  results already on the page, so flipping it doesn't use a search.
- Buy or wait (`advise`): points for Google's price level, today's price against
  its own last 60 days, and Google's published booking windows (`WINDOWS`,
  refresh yearly). A judgment call, not a forecast, and the page says so. History
  comes from the Worker's `/price-check`, one extra search per direction. Google
  only gives it for one airport pair with basic economy included. Without it the
  call falls back to timing only.
- One way, round trip or multi-city (up to 6 flights, `LEGS`). Multi-city keeps
  its flights after the first in `more`, each leaving from the stop before it.
- Price watch: the list lives in the Worker's KV (`FLIGHTS`), not the repo, because
  the repo is public. `scheduled()` rechecks each watch weekly, up to 15 watches,
  two searches each (fares, then price history).
- Price alerts: `scheduled()` writes a lower fare, or advice that just turned to Buy
  now, to `_data/flight_alerts.json` (newest first, last 30). That file is public, so
  no names or emails in it. The Claude cloud task "Flight price alerts" emails new
  ones each morning. Alerts wait in KV (`alerts`) if GitHub is down. The advice rules
  are in both `flights.js` (`advise`) and `worker.js`; change them together.
- "We booked it" edits the trip's markdown through `/gh/` using
  `assets/js/flight-booking.js` (plain text in and out, no DOM). It fills the
  day's "Not booked yet" row, or adds a row or a day, and trims `fly:`.
- Cities are grouped by region (`# name` lines in `CITIES`). Anything outside the
  United States group counts as international (`ABROAD`).
- `main.css` and this page's scripts carry `?v={{ site.time }}` so browsers pick up
  each deploy without a hard refresh.
- City boxes are an autocomplete over a hidden `<select>`, which still holds the
  value. Set the select, then call `changed()`, and the box follows.
- One search covers up to 7 airports per side. Each day in each direction is one
  search against the 250 a month.
- 50 and 100 mile options are straight-line distance from the city's first
  airport, using coordinates in `AIRPORTS` (from OurAirports, trimmed by hand).
- West Palm Beach is `DJT`, not `PBI`, since August 18, 2026.
- "Still to book" links come from `fly:` in trip front matter. Remove it once booked.

## Sign-in (Google via a Cloudflare Worker)

Added Nov 2026 because pasting a GitHub token on every device was a dealbreaker.
`assets/js/lot-auth.js` is the one shared auth layer for admin, shows
quick-add, and contractors: `LOT.user()`, `LOT.gh(path, opts)` (a fetch against
`repos/{repo}/<path>`), `LOT.renderButton(el)`, `LOT.signOut()`, `LOT.onChange()`.

- `CONFIG` filled in: Google Identity Services button > ID token POSTed to the
  Worker's `/login` > Worker verifies it with Google's tokeninfo, checks
  `ALLOWED_EMAILS`, returns a 90-day HMAC-signed session (`lot_user` in
  localStorage). `LOT.gh` then calls `{worker}/gh/contents/...`; the Worker adds
  its own `GITHUB_TOKEN` and sets the commit author to whoever signed in.
- `CONFIG` empty: falls back to the old `lot_token`/`lot_repo` direct-to-GitHub
  path, so nothing breaks before setup.

Worker rules worth keeping: only `contents/...` paths, only GET/PUT, fixed repo,
CORS limited to `ALLOWED_ORIGINS`. Sessions are re-checked against
`ALLOWED_EMAILS` on every request so removing someone is immediate. Setup steps
are in `worker/README.md`; `worker/` is excluded from Jekyll. Tested with the
Worker run in Node against mocked Google/GitHub and a fake GIS script in
Playwright (both configured and fallback modes); not yet run against the real
services until the user finishes setup.

## Verified

**The admin save round-trip works.** Confirmed 2026-07-31: the user logged a
real show (Goose, MSG, June 19) from `/adventures/admin/` with their own
token, and it landed as a real commit on `main`. Covers connect, ghGet/ghPut,
and the prepend-into-markers logic, at least for the "Log a show" form; the
memory/day/new-trip/edit-page forms share the same helpers so there's no
reason to think they'd behave differently, but only "Log a show" has
actually been exercised by a human with a token.

## Ideas not yet built

- Photo albums for Portugal and the other trips, once links exist.
- A custom domain (`landersontour.com` looked available).
- Filling in `vegas-2026`.
- Letting the admin page edit an existing trip's front matter. Right now
  dates and titles can only be fixed by editing the file, which is why the
  Isbell trip needed a manual rename.

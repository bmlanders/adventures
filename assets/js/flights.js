// Flight search for /flights/. Fares come from the Worker's /flights route
// (Google Flights via SerpApi), so searching needs the Google sign-in.
(function () {
  const EDGE = 75;   // another airline's nonstop has to save this much to beat United
  const STOPS = 1;   // never show anything with more stops than this
  const MAX = 7;     // airports per side in one search

  // code, latitude, longitude, name. Airports with regular airline service.
  const AIRPORTS = Object.fromEntries(`ABE 40.65 -75.44 Allentown
ABQ 35.04 -106.61 Albuquerque
ACA 16.76 -99.75 Acapulco
ACY 39.46 -74.58 Atlantic City
AEP -34.56 -58.42 Aeroparque
AKL -37.01 174.79 Auckland
ALB 42.75 -73.8 Albany
AMA 35.22 -101.71 Amarillo
AMS 52.31 4.76 Amsterdam
ANC 61.18 -149.99 Anchorage
ANU 17.14 -61.79 Antigua
ARN 59.65 17.93 Stockholm
ASE 39.22 -106.87 Aspen
ATH 37.94 23.94 Athens
ATL 33.64 -84.43 Atlanta
ATW 44.26 -88.52 Appleton
AUA 12.5 -70.01 Aruba
AUS 30.2 -97.66 Austin
AVL 35.44 -82.54 Asheville
AZA 33.31 -111.65 Mesa
AZO 42.23 -85.55 Kalamazoo
BCN 41.3 2.08 Barcelona
BDA 32.36 -64.68 Bermuda
BDL 41.94 -72.69 Hartford
BER 52.36 13.5 Berlin
BGI 13.07 -59.49 Barbados
BGR 44.81 -68.83 Bangor
BHM 33.56 -86.75 Birmingham
BIL 45.81 -108.54 Billings
BJX 20.99 -101.48 Leon
BKK 13.68 100.75 Bangkok
BLI 48.79 -122.54 Bellingham
BMI 40.48 -88.92 Bloomington
BNA 36.12 -86.68 Nashville
BOG 4.7 -74.15 Bogota
BOI 43.56 -116.22 Boise
BOM 19.09 72.87 Mumbai
BOS 42.36 -71.01 Boston
BRO 25.91 -97.43 Brownsville
BRU 50.9 4.48 Brussels
BTR 30.53 -91.15 Baton Rouge
BTV 44.47 -73.15 Burlington
BUD 47.43 19.26 Budapest
BUF 42.94 -78.73 Buffalo
BUR 34.2 -118.36 Burbank
BWI 39.18 -76.67 Baltimore
BZE 17.54 -88.3 Belize City
BZN 45.78 -111.15 Bozeman
CAE 33.94 -81.12 Columbia
CAK 40.92 -81.44 Akron
CDG 49.01 2.55 Charles de Gaulle
CHA 35.04 -85.2 Chattanooga
CHS 32.9 -80.04 Charleston
CID 41.88 -91.71 Cedar Rapids
CLE 41.41 -81.85 Cleveland
CLT 35.21 -80.94 Charlotte
CMH 40.0 -82.89 Columbus
COS 38.81 -104.7 Colorado Springs
COU 38.82 -92.22 Columbia
CPH 55.62 12.66 Copenhagen
CPT -33.97 18.6 Cape Town
CRP 27.77 -97.5 Corpus Christi
CTG 10.44 -75.51 Cartagena
CUN 21.04 -86.87 Cancun
CUR 12.19 -68.96 Curacao
CUZ -13.54 -71.94 Cusco
CVG 39.05 -84.67 Cincinnati
CZM 20.51 -86.93 Cozumel
DAB 29.18 -81.06 Daytona Beach
DAL 32.84 -96.85 Love Field
DAY 39.9 -84.22 Dayton
DCA 38.85 -77.04 Reagan
DEL 28.56 77.1 New Delhi
DEN 39.86 -104.67 Denver
DFW 32.9 -97.04 DFW
DJT 26.68 -80.1 West Palm Beach
DPS -8.75 115.17 Bali
DRO 37.15 -107.75 Durango
DSM 41.53 -93.66 Des Moines
DTW 42.21 -83.35 Detroit
DUB 53.43 -6.26 Dublin
DXB 25.25 55.37 Dubai
ECP 30.36 -85.8 Panama City Beach
EDI 55.95 -3.37 Edinburgh
EGE 39.64 -106.92 Vail
ELP 31.81 -106.38 El Paso
EUG 44.12 -123.21 Eugene
EVV 38.04 -87.53 Evansville
EWR 40.69 -74.17 Newark
EYW 24.56 -81.76 Key West
EZE -34.82 -58.54 Ezeiza
FAR 46.92 -96.82 Fargo
FAT 36.78 -119.72 Fresno
FCA 48.31 -114.26 Kalispell
FCO 41.8 12.25 Rome
FDF 14.59 -61.0 Martinique
FLL 26.07 -80.15 Fort Lauderdale
FLR 43.81 11.2 Florence
FNT 42.97 -83.74 Flint
FRA 50.03 8.56 Frankfurt
FSD 43.59 -96.74 Sioux Falls
FWA 40.98 -85.19 Fort Wayne
GCM 19.29 -81.36 Grand Cayman
GDL 20.52 -103.31 Guadalajara
GEG 47.62 -117.53 Spokane
GIG -22.81 -43.25 Galeao
GJT 39.13 -108.53 Grand Junction
GLA 55.87 -4.43 Glasgow
GND 12.0 -61.79 Grenada
GNV 29.69 -82.27 Gainesville
GPT 30.41 -89.07 Gulfport
GRB 44.48 -88.13 Green Bay
GRR 42.88 -85.52 Grand Rapids
GRU -23.43 -46.47 Guarulhos
GSO 36.1 -79.94 Greensboro
GSP 34.9 -82.22 Greenville
GUA 14.58 -90.53 Guatemala City
GVA 46.24 6.11 Geneva
HDN 40.48 -107.22 Steamboat
HHH 32.22 -80.7 Hilton Head Island
HKG 22.31 113.91 Hong Kong
HND 35.55 139.79 Haneda
HNL 21.32 -157.93 Honolulu
HOU 29.65 -95.28 Hobby
HPN 41.07 -73.71 White Plains
HRL 26.23 -97.65 Harlingen
HSV 34.64 -86.77 Huntsville
HUX 15.78 -96.26 Huatulco
IAD 38.94 -77.46 Dulles
IAH 29.98 -95.34 Intercontinental
ICN 37.47 126.45 Seoul
ICT 37.65 -97.43 Wichita
IDA 43.51 -112.07 Idaho Falls
ILM 34.27 -77.91 Wilmington
IND 39.72 -86.29 Indianapolis
ISP 40.8 -73.1 Long Island
IST 41.27 28.73 Istanbul
JAC 43.61 -110.74 Jackson Hole
JAN 32.31 -90.08 Jackson
JAX 30.49 -81.69 Jacksonville
JFK 40.64 -73.78 JFK
KEF 63.99 -22.61 Reykjavik
KIN 17.94 -76.79 Kingston
KOA 19.74 -156.05 Kona
LAN 42.78 -84.59 Lansing
LAP 24.07 -110.36 La Paz
LAS 36.08 -115.15 Las Vegas
LAX 33.94 -118.41 Los Angeles
LBB 33.66 -101.82 Lubbock
LEX 38.04 -84.61 Lexington
LFT 30.21 -91.99 Lafayette
LGA 40.78 -73.87 LaGuardia
LGB 33.82 -118.15 Long Beach
LGW 51.15 -0.19 Gatwick
LHR 51.47 -0.46 Heathrow
LIH 21.97 -159.34 Kauai
LIM -12.02 -77.11 Lima
LIN 45.45 9.28 Linate
LIR 10.59 -85.54 Liberia
LIS 38.78 -9.14 Lisbon
LIT 34.73 -92.22 Little Rock
LTO 25.99 -111.35 Loreto
MAD 40.49 -3.57 Madrid
MAF 31.94 -102.2 Midland
MBJ 18.5 -77.91 Montego Bay
MCI 39.3 -94.71 Kansas City
MCO 28.43 -81.31 Orlando
MDE 6.16 -75.42 Medellin
MDT 40.19 -76.76 Harrisburg
MDW 41.79 -87.75 Midway
MEL -37.67 144.84 Melbourne
MEM 35.04 -89.98 Memphis
MEX 19.44 -99.07 Mexico City
MFE 26.18 -98.24 McAllen
MHT 42.93 -71.44 Manchester
MIA 25.8 -80.29 Miami
MID 20.93 -89.65 Merida
MKE 42.95 -87.9 Milwaukee
MLB 28.1 -80.64 Melbourne
MLI 41.45 -90.51 Moline
MOB 30.69 -88.24 Mobile
MRY 36.59 -121.84 Monterey
MSN 43.14 -89.34 Madison
MSO 46.92 -114.09 Missoula
MSP 44.88 -93.22 Minneapolis
MSY 29.99 -90.26 New Orleans
MTJ 38.51 -107.89 Montrose
MTY 25.78 -100.11 Monterrey
MUC 48.35 11.79 Munich
MXP 45.63 8.73 Malpensa
MYR 33.68 -78.93 Myrtle Beach
MZT 23.16 -106.26 Mazatlan
NAP 40.89 14.29 Naples
NAS 25.04 -77.47 Nassau
NCE 43.66 7.22 Nice
NLU 19.74 -99.02 Felipe Angeles
NRT 35.77 140.39 Narita
OAK 37.72 -122.22 Oakland
OAX 17.0 -96.73 Oaxaca
OGG 20.9 -156.43 Maui
OKC 35.39 -97.6 Oklahoma City
OMA 41.3 -95.89 Omaha
ONT 34.06 -117.6 Ontario
OPO 41.25 -8.68 Porto
ORD 41.98 -87.9 O'Hare
ORF 36.9 -76.2 Norfolk
ORY 48.73 2.36 Orly
OSL 60.19 11.1 Oslo
PDX 45.59 -122.6 Portland
PGD 26.92 -81.99 Punta Gorda
PHF 37.13 -76.49 Newport News
PHL 39.87 -75.24 Philadelphia
PHX 33.44 -112.01 Phoenix
PIA 40.66 -89.69 Peoria
PIE 27.91 -82.69 St. Pete
PIT 40.49 -80.23 Pittsburgh
PLS 21.77 -72.27 Providenciales
PNS 30.47 -87.19 Pensacola
POS 10.6 -61.34 Port of Spain
PPT -17.55 -149.61 Tahiti
PRG 50.1 14.26 Prague
PSC 46.26 -119.12 Pasco
PSP 33.83 -116.51 Palm Springs
PTY 9.07 -79.38 Panama City
PUJ 18.57 -68.36 Punta Cana
PVD 41.73 -71.43 Providence
PVR 20.68 -105.25 Puerto Vallarta
PWM 43.65 -70.31 Portland
PXM 15.88 -97.09 Puerto Escondido
QRO 20.62 -100.19 Queretaro
RAK 31.6 -8.04 Marrakesh
RAP 44.05 -103.06 Rapid City
RDM 44.25 -121.15 Redmond
RDU 35.88 -78.79 Raleigh
RIC 37.51 -77.32 Richmond
RNO 39.5 -119.77 Reno
ROA 37.33 -79.98 Roanoke
ROC 43.12 -77.67 Rochester
RSW 26.53 -81.75 Fort Myers
RTB 16.32 -86.52 Roatan
SAF 35.62 -106.09 Santa Fe
SAL 13.44 -89.06 San Salvador
SAN 32.73 -117.19 San Diego
SAT 29.53 -98.47 San Antonio
SAV 32.13 -81.2 Savannah
SBA 34.43 -119.84 Santa Barbara
SBN 41.71 -86.32 South Bend
SCL -33.39 -70.79 Santiago
SDF 38.17 -85.74 Louisville
SDQ 18.43 -69.67 Santo Domingo
SEA 47.45 -122.31 Seattle
SFB 28.77 -81.23 Sanford
SFO 37.62 -122.37 San Francisco
SGF 37.25 -93.39 Springfield
SHV 32.44 -93.83 Shreveport
SIN 1.35 103.99 Singapore
SJC 37.36 -121.93 San Jose
SJD 23.15 -109.72 Los Cabos
SJO 9.99 -84.21 San Jose
SJU 18.44 -66.0 San Juan
SKB 17.31 -62.72 St. Kitts
SLC 40.79 -111.98 Salt Lake City
SLU 14.02 -60.99 Castries
SMF 38.7 -121.59 Sacramento
SNA 33.68 -117.87 Orange County
SNN 52.7 -8.92 Shannon
SRQ 27.39 -82.55 Sarasota
STL 38.75 -90.37 St. Louis
STT 18.34 -64.97 St. Thomas
STX 17.7 -64.8 St. Croix
SUN 43.5 -114.3 Sun Valley
SVD 13.16 -61.15 St. Vincent
SXM 18.04 -63.11 St. Maarten
SYD -33.95 151.18 Sydney
SYR 43.11 -76.11 Syracuse
TLH 30.4 -84.35 Tallahassee
TLV 32.01 34.89 Tel Aviv
TOL 41.59 -83.81 Toledo
TPA 27.98 -82.53 Tampa
TQO 20.17 -87.66 Tulum
TTN 40.28 -74.81 Trenton
TUL 36.2 -95.89 Tulsa
TUS 32.12 -110.94 Tucson
TVC 44.74 -85.58 Traverse City
TYS 35.81 -83.99 Knoxville
UIO -0.13 -78.35 Quito
UVF 13.73 -60.95 Hewanorra
VCE 45.51 12.35 Venice
VIE 48.11 16.57 Vienna
VPS 30.48 -86.52 Destin
VRB 27.66 -80.42 Vero Beach
XNA 36.28 -94.31 NW Arkansas
YHZ 44.88 -63.51 Halifax
YOW 45.32 -75.67 Ottawa
YQB 46.79 -71.39 Quebec
YTZ 43.63 -79.4 Toronto Island
YUL 45.47 -73.74 Montreal
YVR 49.19 -123.18 Vancouver
YYC 51.12 -114.01 Calgary
YYZ 43.68 -79.63 Pearson
ZIH 17.6 -101.46 Zihuatanejo
ZRH 47.46 8.55 Zurich`.split('\n').map(l => {
    const [code, lat, lng, ...name] = l.split(' ');
    return [code, { code, lat: +lat, lng: +lng, name: name.join(' ') }];
  }));
  // city | its airports, main one first. "# name" starts a group in the dropdown.
  const CITIES = `Home (Chicago + Michigan)|ORD MDW SBN GRR AZO
# United States
Albuquerque|ABQ
Asheville|AVL
Aspen|ASE
Atlanta|ATL
Atlantic City|ACY PHL
Austin|AUS
Baltimore|BWI
Billings|BIL
Birmingham|BHM
Boise|BOI
Boston|BOS
Bozeman|BZN
Buffalo|BUF
Charleston|CHS
Charlotte|CLT
Chicago|ORD MDW
Cincinnati|CVG
Cleveland|CLE
Columbus|CMH
Dallas|DFW DAL
Denver|DEN
Des Moines|DSM
Detroit|DTW
Fort Lauderdale|FLL MIA
Fort Myers|RSW
Grand Rapids|GRR
Hartford|BDL
Honolulu|HNL
Houston|IAH HOU
Indianapolis|IND
Jackson Hole|JAC
Jacksonville|JAX
Kalamazoo|AZO
Kansas City|MCI
Kauai|LIH
Key West|EYW
Las Vegas|LAS
Los Angeles|LAX BUR SNA
Louisville|SDF
Madison|MSN
Maui|OGG
Memphis|MEM
Miami|MIA FLL
Milwaukee|MKE
Minneapolis|MSP
Myrtle Beach|MYR
Nashville|BNA
New Orleans|MSY
New York|LGA EWR JFK
Norfolk|ORF
Oklahoma City|OKC
Omaha|OMA
Orlando|MCO
Palm Springs|PSP
Pensacola / Destin|VPS PNS
Philadelphia|PHL
Phoenix|PHX
Pittsburgh|PIT
Portland, ME|PWM
Portland, OR|PDX
Raleigh|RDU
Reno / Tahoe|RNO
Richmond|RIC
Sacramento|SMF
Salt Lake City|SLC
San Antonio|SAT
San Diego|SAN
San Francisco|SFO OAK SJC
San Jose, CA|SJC
San Juan|SJU
Santa Fe|SAF ABQ
Sarasota|SRQ
Savannah|SAV
Seattle|SEA
South Bend|SBN
St. Louis|STL
Tampa|TPA
Traverse City|TVC
Tucson|TUS
Tulsa|TUL
Vail|EGE
Washington, DC|DCA IAD
West Palm Beach|DJT
# Mexico
Acapulco|ACA
Cabo San Lucas / Los Cabos|SJD
Cancun / Playa del Carmen|CUN
Cozumel|CZM
Guadalajara|GDL
Huatulco|HUX
La Paz|LAP
Loreto|LTO
Mazatlan|MZT
Merida|MID
Mexico City|MEX NLU
Monterrey|MTY
Oaxaca|OAX
Puerto Escondido|PXM
Puerto Vallarta / Punta Mita|PVR
San Miguel de Allende / Leon|BJX QRO
Tulum|TQO
Zihuatanejo / Ixtapa|ZIH
# Caribbean
Antigua|ANU
Aruba|AUA
Barbados|BGI
Bermuda|BDA
Cayman Islands / Grand Cayman|GCM
Curacao|CUR
Grenada|GND
Jamaica / Montego Bay|MBJ
Kingston|KIN
Martinique|FDF
Nassau / Bahamas|NAS
Punta Cana|PUJ
Santo Domingo|SDQ
St. Kitts|SKB
St. Lucia|UVF SLU
St. Maarten|SXM
St. Vincent|SVD
Trinidad|POS
Turks and Caicos / Providenciales|PLS
# Central and South America
Belize|BZE
Bogota|BOG
Buenos Aires|EZE AEP
Cartagena|CTG
Liberia, Costa Rica|LIR
San Jose, Costa Rica|SJO
Cusco|CUZ
Guatemala City|GUA
Lima|LIM
Medellin|MDE
Panama City, Panama|PTY
Quito|UIO
Rio de Janeiro|GIG
Roatan|RTB
San Salvador|SAL
Santiago|SCL
Sao Paulo|GRU
# Canada
Calgary / Banff|YYC
Halifax|YHZ
Montreal|YUL
Ottawa|YOW
Quebec City|YQB
Toronto|YYZ YTZ
Vancouver|YVR
# Europe
Amsterdam|AMS
Athens|ATH
Barcelona|BCN
Berlin|BER
Brussels|BRU
Budapest|BUD
Copenhagen|CPH
Dublin|DUB
Edinburgh|EDI
Florence|FLR
Frankfurt|FRA
Geneva|GVA
Glasgow|GLA
Lisbon|LIS
London|LHR LGW
Madrid|MAD
Milan|MXP LIN
Munich|MUC
Naples|NAP
Nice|NCE
Oslo|OSL
Paris|CDG ORY
Porto|OPO
Prague|PRG
Reykjavik / Iceland|KEF
Rome|FCO
Shannon|SNN
Stockholm|ARN
Venice|VCE
Vienna|VIE
Zurich|ZRH
# Everywhere else
Auckland|AKL
Bali|DPS
Bangkok|BKK
Cape Town|CPT
Delhi|DEL
Dubai|DXB
Hong Kong|HKG
Istanbul|IST
Marrakech|RAK
Melbourne, Australia|MEL
Mumbai|BOM
Seoul|ICN
Singapore|SIN
Sydney|SYD
Tahiti|PPT
Tel Aviv|TLV
Tokyo|HND NRT`.split('\n').reduce((all, l) => {
    if (l[0] === '#') all.group = l.slice(2);
    else { const [name, codes] = l.split('|'); all.push({ name, codes: codes.split(' '), group: all.group }); }
    return all;
  }, []);
  const HOME = CITIES[0].name;
  // Google can't filter out basic economy on international flights.
  const ABROAD = CITIES.filter(c => c.group && c.group !== 'United States').flatMap(c => c.codes);

  const $ = id => document.getElementById('fl-' + id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('lot_flights_' + k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('lot_flights_' + k, JSON.stringify(v)); } catch (e) {} },
  };

  // ---- dates and times ----
  const parts = s => s.split('-').map(Number);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => iso(new Date());
  const shift = (s, k) => { const [y, m, d] = parts(s); return iso(new Date(y, m - 1, d + k)); };
  const nice = s => { const [y, m, d] = parts(s); return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };
  const hour = h => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM');
  const clock = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
  const dur = m => `${Math.floor(m / 60)}h ${m % 60}m`;

  // ---- airports ----
  const miles = (a, b) => {
    const r = Math.PI / 180, p = AIRPORTS[a], q = AIRPORTS[b];
    const h = Math.sin((p.lat - q.lat) * r / 2) ** 2 + Math.cos(p.lat * r) * Math.cos(q.lat * r) * Math.sin((p.lng - q.lng) * r / 2) ** 2;
    return Math.round(7918 * Math.asin(Math.sqrt(h)));
  };
  const cityOf = side => CITIES.find(c => c.name === $(side).value) || CITIES[0];
  const radius = { from: 0, to: 0 };
  // The city's own airports, then everything inside the radius of the main one, nearest first.
  function nearby(side) {
    const c = cityOf(side), main = c.codes[0], r = c.name === HOME ? 0 : radius[side];
    const extra = Object.keys(AIRPORTS).filter(a => !c.codes.includes(a) && miles(main, a) <= r).sort((a, b) => miles(main, a) - miles(main, b));
    return c.codes.concat(extra);
  }
  function drawAirports(side, picked) {
    const c = cityOf(side), all = nearby(side), home = c.name === HOME;
    const on = picked || all.slice(0, MAX);
    const seg = home ? '' : `<div class="ct-seg fl-radius" role="group" aria-label="How far from ${esc(c.name)}">${[[0, 'Main only'], [50, '50 miles'], [100, '100 miles']]
      .map(([v, t]) => `<button type="button" data-r="${v}" class="${radius[side] === v ? 'on' : ''}" aria-pressed="${radius[side] === v}">${t}</button>`).join('')}</div>`;
    const none = radius[side] && all.length === c.codes.length && !home ? `<div class="hint">No other major airports within ${radius[side]} miles.</div>` : '';
    const far = radius[side] && !home ? `<div class="hint">Straight-line miles from ${esc(c.codes[0])}.${all.length > MAX ? ` Pick up to ${MAX} at a time.` : ''}</div>` : '';
    $(side + '-a').innerHTML = seg + all.map(a =>
      `<label class="fl-chip"><input type="checkbox" value="${a}" ${on.includes(a) ? 'checked' : ''}>${a} ${esc(AIRPORTS[a].name)}${!home && a !== c.codes[0] ? ` <span class="ct-opt">${miles(c.codes[0], a)} mi</span>` : ''}</label>`).join('') + (none || far);
  }
  // Airports for a multi-city stop: what's ticked up top if it's the same city,
  // otherwise the city's own plus any inside its radius.
  function stopAirports(o, s) {
    if (s.to === o.from) return o.fa;
    if (s.to === o.to) return o.ta;
    const c = CITIES.find(x => x.name === s.to) || CITIES[0], main = c.codes[0], r = c.name === HOME ? 0 : +s.near;
    return c.codes.concat(Object.keys(AIRPORTS).filter(a => !c.codes.includes(a) && miles(main, a) <= r).sort((a, b) => miles(main, a) - miles(main, b))).slice(0, MAX);
  }
  const ticked = side => [...$(side + '-a').querySelectorAll('input:checked')].map(e => e.value);

  // ---- form ----
  const FIELDS = ['d1', 'a1', 'b1', 'd2', 'a2', 'b2', 'n'];
  const FLEX = ['e1', 'l1', 'e2', 'l2'];  // a day earlier / later, per direction
  const BLANK = { from: HOME, to: 'Nashville', d1: '', a1: 0, b1: 24, d2: '', a2: 0, b2: 24, n: 1, e1: false, l1: false, e2: false, l2: false, ns: true, rf: 0, rt: 0 };
  // ---- city autocomplete ----
  // Each city <select> stays as the value everything else reads. This hides it
  // behind a text box that suggests as you type.
  const plain = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f.']/g, '');
  const LOOKUP = CITIES.map(c => ({ c, names: c.name.split(/ \/ | \(|\)/).filter(Boolean).map(plain), codes: c.codes.map(plain), air: c.codes.map(a => plain(AIRPORTS[a].name)), group: plain(c.group || '') }));
  function suggest(text) {
    const q = plain(text).trim();
    if (!q) return CITIES.slice();
    const word = n => n.startsWith(q) || n.split(/[\s,+-]+/).some(w => w.startsWith(q));
    const score = x => x.codes.includes(q) ? 0 : x.names.some(n => n.startsWith(q)) ? 1 : x.names.some(word) ? 2 : x.air.some(word) || x.codes.some(a => a.startsWith(q)) ? 3
      : word(x.group) ? 4 : q.length > 2 && x.names.some(n => n.includes(q)) ? 5 : 9;
    return LOOKUP.map(x => ({ c: x.c, s: score(x) })).filter(x => x.s < 9).sort((a, b) => a.s - b.s || a.c.name.localeCompare(b.c.name)).map(x => x.c);
  }
  function autocomplete(sel) {
    const id = sel.id + '-in', box = document.createElement('div');
    box.className = 'fl-ac';
    box.innerHTML = `<input type="text" id="${id}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-list" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="City or airport code"><div class="fl-ac-list" id="${id}-list" role="listbox" hidden></div>`;
    sel.after(box); sel.hidden = true;
    document.querySelector(`label[for="${sel.id}"]`).htmlFor = id;
    const input = box.firstChild, list = box.lastChild;
    let hits = [], at = 0;
    const sync = () => { if (document.activeElement !== input || list.hidden) input.value = sel.value; };
    const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
    const mark = scroll => {
      [...list.querySelectorAll('[role=option]')].forEach((o, i) => { o.setAttribute('aria-selected', i === at); if (i === at && scroll) o.scrollIntoView({ block: 'nearest' }); });
      if (hits.length) input.setAttribute('aria-activedescendant', `${id}-${at}`); else input.removeAttribute('aria-activedescendant');
    };
    const open = text => {
      hits = suggest(text); at = text ? 0 : Math.max(0, hits.findIndex(c => c.name === sel.value));
      let group = '';
      list.innerHTML = hits.map((c, i) => {
        const head = !text && c.group && c.group !== group ? `<div class="fl-ac-head" role="presentation">${esc(group = c.group)}</div>` : '';
        return `${head}<div role="option" id="${id}-${i}" data-i="${i}"><span>${esc(c.name)}</span><small>${esc(c.codes.join(', '))}${text && c.group && c.group !== 'United States' ? ' &middot; ' + esc(c.group) : ''}</small></div>`;
      }).join('') || '<div class="fl-ac-none">No match. Try a nearby bigger city or an airport code.</div>';
      list.hidden = false; list.scrollTop = 0; input.setAttribute('aria-expanded', 'true'); mark(!text);
    };
    let typed = false;
    const take = c => { typed = false; close(); input.value = c.name; if (sel.value !== c.name) { sel.value = c.name; sel.dispatchEvent(new Event('change', { bubbles: true })); } };
    input.onfocus = () => { typed = false; input.select(); open(''); };
    input.onclick = () => { if (list.hidden) { input.select(); open(''); } };
    input.oninput = () => { typed = true; open(input.value.trim()); };
    input.onchange = e => e.stopPropagation(); // only a picked city counts as a change
    input.onblur = () => { if (typed && input.value.trim() && hits[at]) take(hits[at]); close(); input.value = sel.value; }; // going straight to Search takes the highlighted city
    input.onkeydown = e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (list.hidden) return open('');
        if (hits.length) { at = (at + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; typed = true; mark(true); }
      } else if (e.key === 'Enter') { if (!list.hidden) { e.preventDefault(); if (hits[at]) take(hits[at]); } }
      else if (e.key === 'Tab') { if (!list.hidden && typed && input.value.trim() && hits[at]) take(hits[at]); }
      else if (e.key === 'Escape' && !list.hidden) { e.stopPropagation(); typed = false; close(); input.value = sel.value; }
    };
    list.onmousedown = e => e.preventDefault(); // keep the box focused while clicking or scrolling
    list.onclick = e => { const o = e.target.closest('[data-i]'); if (o) { take(hits[o.dataset.i]); input.blur(); } };
    sel.sync = sync; sync();
  }

  const LEGS = 6;        // most flights in one multi-city trip
  let mode = 'round';    // one | round | multi
  let more = [];         // multi-city legs after the first
  const stop = (to, date) => ({ to, date: date || '', lo: 0, hi: 24, near: 0, early: false, late: false });
  const times = (first, lo, hi) => `<option value="${first}">Any time</option>` + Array.from({ length: hi - lo + 1 }, (_, k) => `<option value="${lo + k}">${hour(lo + k)}</option>`).join('');
  const cityOptions = `<option>${esc(HOME)}</option>` + [...new Set(CITIES.slice(1).map(c => c.group))]
    .map(g => `<optgroup label="${esc(g)}">${CITIES.filter(c => c.group === g).map(c => `<option>${esc(c.name)}</option>`).join('')}</optgroup>`).join('');
  function drawMore() {
    $('more').innerHTML = (mode === 'multi' ? more : []).map((s, i) => `<fieldset class="fl-leg" data-i="${i}">
      <legend>Flight ${i + 2}</legend>
      <div class="fl-two">
        <div><label for="fl-m${i}-to">Then to</label><select id="fl-m${i}-to" data-k="to">${cityOptions}</select></div>
        <div><label for="fl-m${i}-near">Airports</label><select id="fl-m${i}-near" data-k="near"><option value="0">Main only</option><option value="50">Within 50 miles</option><option value="100">Within 100 miles</option></select></div>
      </div>
      <div class="hint" id="fl-m${i}-hint"></div>
      <div class="fl-three">
        <div class="fl-date"><label for="fl-m${i}-date">Leave</label><input type="date" id="fl-m${i}-date" data-k="date"></div>
        <div><label for="fl-m${i}-lo">Not before</label><select id="fl-m${i}-lo" data-k="lo">${times(0, 5, 22)}</select></div>
        <div><label for="fl-m${i}-hi">Not after</label><select id="fl-m${i}-hi" data-k="hi">${times(24, 6, 23)}</select></div>
      </div>
      <div class="fl-chips">
        <label class="fl-chip"><input type="checkbox" data-k="early">Check a day earlier</label>
        <label class="fl-chip"><input type="checkbox" data-k="late">Check a day later</label>
        ${more.length > 1 ? `<button type="button" class="ct-link" data-drop="${i}">Remove</button>` : ''}
      </div>
    </fieldset>`).join('');
    $('more').querySelectorAll('[data-k]').forEach(e => {
      const v = more[e.closest('[data-i]').dataset.i][e.dataset.k];
      if (e.type === 'checkbox') e.checked = v; else e.value = String(v);
    });
    $('more').querySelectorAll('select[data-k=to]').forEach(autocomplete);
    $('add').hidden = more.length >= LEGS - 1;
  }
  function setMode(m) {
    mode = m;
    if (m === 'multi' && !more.length) { more = [stop($('from').value, $('d2').value)]; }
    $('mode').querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.v === m); b.setAttribute('aria-pressed', b.dataset.v === m); });
    $('ret').hidden = m !== 'round'; $('multi').hidden = m !== 'multi';
    $('d2').disabled = m !== 'round'; // a hidden date can't be allowed to block the search
    drawMore();
  }
  function read() {
    const o = { mode, more: more.map(s => ({ ...s })), from: $('from').value, to: $('to').value, fa: ticked('from'), ta: ticked('to'), rf: radius.from, rt: radius.to };
    FLEX.forEach(k => { o[k] = $(k).checked; });
    o.ns = $('ns').checked;
    FIELDS.forEach(k => { o[k] = $(k).value; });
    return o;
  }
  function fill(o) {
    o = { ...BLANK, ...o };
    $('from').value = o.from; $('to').value = o.to;
    radius.from = +o.rf || 0; radius.to = +o.rt || 0;
    drawAirports('from', o.fa); drawAirports('to', o.ta);
    FIELDS.forEach(k => { $(k).value = String(o[k]); });
    FLEX.forEach(k => { $(k).checked = !!o[k]; });
    $('ns').checked = !!o.ns;
    more = (o.more || []).map(s => ({ ...stop(HOME), ...s }));
    setMode(o.mode || (o.d1 && !o.d2 ? 'one' : 'round'));
    changed();
  }
  function plan(o) {
    const legs = [];
    const add = (name, date, a, b, lo, hi, early, late, first) => legs.push({ name, date, a, b, lo: +lo, hi: +hi,
      days: [...(early && shift(date, -1) >= first ? [shift(date, -1)] : []), date, ...(late ? [shift(date, 1)] : [])] });
    if (!o.d1) return legs;
    const short = c => c.replace(/ [(\/].*/, '');
    add(o.mode === 'one' ? 'One way' : o.mode === 'multi' ? `Flight 1: ${short(o.from)} to ${short(o.to)}` : 'Outbound', o.d1, o.fa, o.ta, o.a1, o.b1, o.e1, o.l1, today());
    if (o.mode === 'round' && o.d2) add('Return', o.d2, o.ta, o.fa, o.a2, o.b2, o.e2, o.l2, o.d1);
    if (o.mode === 'multi') {
      let at = { to: o.to, air: o.ta, date: o.d1 };
      o.more.forEach((s, k) => {
        const air = stopAirports(o, s);
        if (s.date) add(`Flight ${k + 2}: ${short(at.to)} to ${short(s.to)}`, s.date, at.air, air, s.lo, s.hi, s.early, s.late, at.date);
        at = { to: s.to, air, date: s.date || at.date };
      });
    }
    return legs;
  }
  function changed() {
    const o = read(), k = plan(o).reduce((s, l) => s + l.days.length + 1, 0); // + 1 for the price check
    $('cost').textContent = k ? `Uses ${k} of our 250 free searches a month.` : '';
    store.set('form', o);
    form.querySelectorAll('select').forEach(x => x.sync && x.sync());
    let from = o.ta, date = o.d1;
    if (mode === 'multi') o.more.forEach((s, i) => {
      const air = stopAirports(o, s), same = s.to === o.from || s.to === o.to;
      $(`m${i}-hint`).textContent = `From ${from.join(', ')} to ${air.join(', ')}`;
      $(`m${i}-near`).disabled = same || s.to === HOME;
      $(`m${i}-date`).min = date || today();
      from = air; date = s.date || date;
    });
    $('d2').min = o.d1 || today();
  }
  const say = (t, err) => { $('msg').textContent = t || ''; $('msg').className = 'status-msg' + (err ? ' err' : ' ok'); };

  // "Nashville 2/11 after 3pm, back 2/13 before 8pm, 2 people" -> form values
  const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  function understand(text) {
    const t = ' ' + text.toLowerCase() + ' ', o = {}, notes = [];
    const found = [];
    CITIES.slice(1).forEach(c => c.name.toLowerCase().split(' / ').map(n => n.split(',')[0]).forEach(n => {
      const at = t.search(new RegExp('[^a-z]' + n.replace(/\./g, '\\.?') + '[^a-z]'));
      if (at >= 0) found.push({ name: c.name, at, len: n.length });
    }));
    CITIES.slice(1).forEach(c => c.codes.forEach(a => { const m = text.match(new RegExp('\\b' + a + '\\b')); if (m && c.codes[0] === a) found.push({ name: c.name, at: m.index + 1, len: 3 }); }));
    // "Portland" fits two cities; an exact state wins, otherwise the first listed
    const states = found.filter(f => f.name.includes(',') && new RegExp('[ ,]' + f.name.split(', ')[1].toLowerCase() + '[ ,]').test(t));
    found.sort((a, b) => a.at - b.at || states.includes(b) - states.includes(a));
    const isFrom = f => /from\s*$/.test(t.slice(0, f.at + 1));
    const from = found.find(isFrom), to = found.find(f => !isFrom(f) && (!from || f.name !== from.name));
    if (from) o.from = from.name;
    if (to) o.to = to.name; else if (from && /home/.test(t)) o.to = HOME;
    const dates = [];
    const re = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})\b/g;
    for (let m; (m = re.exec(t));) {
      const mo = m[1] ? +m[1] : MONTHS.indexOf(m[4]) + 1, d = +(m[2] || m[5]);
      let y = m[3] ? +m[3] + (m[3].length === 2 ? 2000 : 0) : new Date().getFullYear();
      let s = iso(new Date(y, mo - 1, d));
      if (!m[3] && s < today()) s = iso(new Date(y + 1, mo - 1, d));
      if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) dates.push({ s, at: m.index });
    }
    // "for two nights" stands in for the next date
    const COUNT = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 };
    const nights = [...t.matchAll(/\b(a|one|two|three|four|five|six|seven|\d{1,2})\s+nights?\b/g)].map(m => COUNT[m[1]] || +m[1]);
    const days = dates.map(d => d.s);
    if (days.length === 1) nights.forEach(k => days.push(shift(days[days.length - 1], k)));
    if (days[0]) o.d1 = days[0];
    // two or more places means multi-city, in the order they were typed
    const stops = found.filter((f, i) => !isFrom(f) && (!from || f.name !== from.name) && found.findIndex(g => g.at === f.at || g.name === f.name) === i);
    const home = t.search(/\bhome\b(?!.*\bhome\b)/);
    const multi = stops.length > 1;
    if (multi) {
      if (home > stops[stops.length - 1].at) stops.push({ name: from ? from.name : HOME, at: home });
      o.mode = 'multi';
      o.more = stops.slice(1, LEGS).map((s, i) => stop(s.name, days[i + 1]));
      if (o.more.some(s => !s.date)) notes.push('Add the missing dates.');
    } else if (days[1]) o.d2 = days[1];
    if (/\bone[- ]way\b/.test(t)) { o.mode = 'one'; delete o.d2; delete o.more; }
    const tm = /\b(after|before|by|past)\s+(\d{1,2})(?::\d\d)?\s*(am|pm|a|p)?\b(?!\/)|\b(after|before|by)\s+(noon)\b/g;
    for (let m; (m = tm.exec(t));) {
      let h = m[5] ? 12 : +m[2]; if (h > 12 && m[3] || h > 23) continue;
      if (!m[5]) { if (/^p/.test(m[3] || '') || (!m[3] && h < 8)) h = h % 12 + 12; else if (/^a/.test(m[3] || '')) h = h % 12; }
      const late = /after|past/.test(m[1] || m[4]);
      const leg = o.more ? Math.max(1, stops.filter(s => s.at < m.index).length) : dates[1] && m.index > dates[1].at ? 2 : 1;
      if (h < (late ? 5 : 6) || h > (late ? 22 : 23)) continue;
      if (o.more && leg > 1) { if (o.more[leg - 2]) o.more[leg - 2][late ? 'lo' : 'hi'] = h; } else o[(late ? 'a' : 'b') + leg] = h;
    }
    const n = t.match(/\b([1-6]|two|three|four|five|six)\s+(?:people|travelers|tickets|seats|of us|adults)/);
    if (n) o.n = +n[1] || ['two', 'three', 'four', 'five', 'six'].indexOf(n[1]) + 2;
    const mi = t.match(/within\s+(50|100)\s*mi/);
    if (mi) o.rt = +mi[1];
    if (/flexible|day either|give or take/.test(t)) { o.e1 = o.l1 = o.e2 = o.l2 = true; (o.more || []).forEach(s => { s.early = s.late = true; }); }
    if (!o.to) notes.push("I didn't spot a city from the list.");
    if (!o.d1) notes.push("I didn't spot a date.");
    return { o, notes };
  }

  // ---- fares ----
  function parse(data) {
    const seen = new Set(), out = [];
    [...(data.best_flights || []), ...(data.other_flights || [])].forEach(x => {
      const s = x.flights || [], a = s[0], z = s[s.length - 1];
      if (!a || !Number.isFinite(x.price) || s.length - 1 > STOPS) return;
      const f = {
        price: x.price, airlines: [...new Set(s.map(q => q.airline))], no: s.map(q => q.flight_number).join(', '),
        from: a.departure_airport.id, to: z.arrival_airport.id, dep: a.departure_airport.time, arr: z.arrival_airport.time,
        mins: x.total_duration || 0, stops: s.length - 1,
        via: (x.layovers || []).map(l => `${dur(l.duration || 0)} in ${l.id}`).join(', '),
        late: s.some(q => q.often_delayed_by_over_30_min),
      };
      const key = f.no + f.dep + f.from;
      if (!seen.has(key)) { seen.add(key); out.push(f); }
    });
    return out;
  }
  async function fetchFares(leg, date) {
    const intl = [...leg.a, ...leg.b].some(a => ABROAD.includes(a)) ? '&intl=1' : '';
    const data = await LOT.worker(`flights?from=${leg.a.join(',')}&to=${leg.b.join(',')}&date=${date}${intl}`);
    if (data.service) throw new Error('The sign-in Worker needs its flights update first. See worker/README.md.');
    if (data.error && !/any results|no results/i.test(data.error)) throw new Error(data.error);
    return parse(data);
  }

  // ---- ranking: nonstop first, then United unless EDGE is beaten ----
  const united = f => f.airlines.includes('United');
  const worth = f => f.price + f.mins * 0.2;
  const cheapest = l => l.slice().sort((a, b) => a.price - b.price || a.mins - b.mins)[0];
  const nicest = l => l.slice().sort((a, b) => worth(a) - worth(b))[0];
  const inWindow = (leg, l) => l.filter(f => { const h = +f.dep.slice(11, 13) + f.dep.slice(14, 16) / 60; return h >= leg.lo && h <= leg.hi; });
  // One day's flights we'd actually take. The checkbox filters what we already
  // have, so flipping it after a search doesn't use another one.
  const flights = (leg, d, any) => ((leg.fares[d] || {}).list || []).filter(f => f.stops <= (!any && $('ns').checked ? 0 : STOPS));
  function best(list) {
    const ns = list.filter(f => !f.stops), pool = ns.length ? ns : list;
    if (!pool.length) return null;
    const u = nicest(pool.filter(united)), other = cheapest(pool.filter(f => !united(f)));
    if (!u) return nicest(pool);
    return other && u.price - other.price >= EDGE ? nicest(pool.filter(f => !united(f) && u.price - f.price >= EDGE)) : u;
  }
  function why(p, list) {
    if (p.stops) return 'No nonstop fits, so this is the best connection.';
    const o = cheapest(list.filter(f => !f.stops && !united(f))), u = cheapest(list.filter(f => !f.stops && united(f)));
    if (united(p)) return o && o.price < p.price ? `Nonstop on United, within $75 of the cheapest nonstop (${o.airlines[0]}, $${o.price}).` : 'Nonstop on United, and no nonstop is cheaper.';
    return u ? `Nonstop, and $${u.price - p.price} less than United's best nonstop.` : 'Best nonstop. United has none that fits.';
  }

  // ---- buy now or wait ----
  // Google's booking windows, in days before departure (Google Flights, 2026,
  // five years of fares): cheapest range hi..lo, cheapest day best.
  // blog.google/products-and-platforms/products/search/holiday-travel-trends-2026/
  const WINDOWS = {
    us: { hi: 57, best: 39, lo: 22, what: 'US flights' },
    xmas: { hi: 67, best: 56, lo: 33, what: 'Christmas week flights' },
    abroad: { hi: 133, best: 89, lo: 50, what: 'International flights' },
  };
  const abroad = f => ABROAD.includes(f.from) || ABROAD.includes(f.to);
  const windowFor = f => abroad(f) ? WINDOWS.abroad : /-12-(2\d|3[01])/.test(f.dep) ? WINDOWS.xmas : WINDOWS.us;
  const until = d => { const [y, m, k] = parts(d), [a, b, c] = parts(today()); return Math.round((Date.UTC(y, m - 1, k) - Date.UTC(a, b - 1, c)) / 864e5); };
  const tipKey = f => [f.from, f.to, f.dep.slice(0, 10), f.stops ? 1 : 0].join('|');

  // Google's price_insights -> the few numbers we use
  function trend(data) {
    const p = data && data.price_insights, h = ((p && p.price_history) || []).map(x => x[1]).filter(Number.isFinite);
    if (!p || !Number.isFinite(p.lowest_price)) return null;
    const enough = h.length > 13;
    return { now: p.lowest_price, level: p.price_level, range: p.typical_price_range || null, min: enough ? Math.min(...h) : null, max: enough ? Math.max(...h) : null };
  }
  // A rough guide, not a forecast: points for each sign the price has room to fall.
  function advise(f, t) {
    const day = f.dep.slice(0, 10), left = until(day), w = windowFor(f), out = abroad(f), why = [], late = left < w.lo;
    let pts = late ? -3 : !out && left > w.best ? 1 : 0;
    if (t) {
      const low = /low/.test(t.level), high = /high/.test(t.level);
      pts += high ? 2 : low ? -2 : 0;
      why.push(`Google's cheapest ${f.stops ? 'flight' : 'nonstop'} from ${f.from} is $${t.now}, ${low ? 'low' : high ? 'high' : 'normal'} for this route${t.range ? ` (usually $${t.range[0]} to $${t.range[1]})` : ''}.`);
      if (t.min != null) {
        if (t.max <= t.min * 1.05) why.push('It has barely moved in two months.');
        else if (t.now <= t.min * 1.03) { pts -= 1; why.push("That's about the lowest it's been in two months."); }
        else { if (t.now >= t.min * 1.15) pts += 1; why.push(`It's been as low as $${t.min} in the past two months.`); }
      }
    }
    if (late) why.push(`${w.what} are usually cheapest ${w.lo} to ${w.hi} days out, and this one leaves in ${left}.`);
    else if (out) why.push(`${w.what} rarely drop much, so Google says to book as soon as you can.`);
    else if (left > w.best) why.push(`${w.what} are usually cheapest about ${w.best} days out, around ${nice(shift(day, -w.best))}.`);
    else why.push(`${w.what} are usually cheapest ${w.lo} to ${w.hi} days out, and you're in that window.`);
    const wait = pts > 0;
    if (wait) why.push(`Buy by ${nice(shift(day, -w.lo))} either way.`);
    else if (united(f)) why.push('If it drops after you buy, United usually lets you switch and keep the difference as a credit.');
    return { cls: wait ? 'wait' : 'buy', head: pts > 1 ? 'Wait to buy' : wait ? 'Fine to wait' : 'Buy now', odds: pts > 1 ? 'Good chance it drops' : wait ? 'Some chance it drops' : 'Not likely to drop', why: why.join(' ') };
  }
  async function checkPrice(f) {
    const v = view, k = tipKey(f);
    v.tips = v.tips || {};
    if (v.tips[k]) return;
    v.tips[k] = { busy: true }; draw();
    try {
      const data = await LOT.worker(`price-check?from=${f.from}&to=${f.to}&date=${f.dep.slice(0, 10)}&nonstop=${f.stops ? 0 : 1}`);
      if (data.service) throw new Error('the Worker needs its latest update.');
      const t = trend(data);
      v.tips[k] = { t, note: t ? '' : 'Google has no price history for this one, so this is timing only.' };
    } catch (x) { v.tips[k] = { note: `Timing only. No price history: ${x.message}` }; }
    if (view === v) { draw(); store.set('last', v); }
  }
  function tip(f, i) {
    const got = (view.tips || {})[tipKey(f)], a = advise(f, got && got.t);
    const foot = !got ? `Timing only. <button type="button" class="ct-link" data-tip="${i}">Check price history</button> (1 search)` : got.busy ? 'Checking the price history&hellip;' : esc(got.note);
    return `<div class="fl-tip ${a.cls}"><strong>${a.head}</strong> <span>${a.odds}</span><p>${esc(a.why)}</p>${foot ? `<p class="hint">${foot}</p>` : ''}</div>`;
  }

  // ---- links out ----
  const google = f => 'https://www.google.com/travel/flights?q=' + encodeURIComponent(`one way flights from ${f.from} to ${f.to} on ${f.dep.slice(0, 10)}`);
  function book(f, n) {
    const d = f.dep.slice(0, 10), only = f.airlines.length === 1;
    if (only && united(f)) return ['United', `https://www.united.com/en/us/fsr/choose-flights?f=${f.from}&t=${f.to}&d=${d}&tt=1&sc=7&px=${n}&taxng=1&newHP=True&clm=7&st=bestmatches&tqp=R`];
    if (only && f.airlines[0] === 'Southwest') return ['Southwest', `https://www.southwest.com/air/booking/select-depart.html?adultPassengersCount=${n}&departureDate=${d}&destinationAirportCode=${f.to}&fareType=USD&originationAirportCode=${f.from}&passengerType=ADULT&tripType=oneway`];
    return ['Google Flights', google(f)];
  }

  // ---- results ----
  const when = f => { const k = Math.round((new Date(f.arr.slice(0, 10)) - new Date(f.dep.slice(0, 10))) / 864e5); return `${clock(f.dep.slice(11))} – ${clock(f.arr.slice(11))}${k ? ` +${k} day` : ''}`; };
  const how = f => `${f.from} to ${f.to}, ${f.stops ? `${f.stops} stop${f.stops > 1 ? 's' : ''}${f.via ? ', ' + f.via : ''}` : 'nonstop'}, ${dur(f.mins)}`;
  const link = (u, t, cls) => `<a ${cls ? `class="${cls}" ` : ''}href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
  function row(f, n, title, i) {
    const [b, u] = book(f, n);
    return `<li><div><b>${esc(title || f.airlines.join(' + '))}</b>${title ? esc(f.airlines.join(' + ')) + ', ' : ''}${esc(when(f))}<br>${esc(how(f))}</div><div class="fl-amt"><b>$${f.price}</b>${link(u, b)}${i == null ? '' : `<br><button type="button" class="ct-link" data-choose="${i}" data-f="${esc(flightKey(f))}">Choose</button>`}</div></li>`;
  }
  function none(leg, d, day) {
    const one = inWindow(leg, flights(leg, d, true)).length, s = n => n === 1 ? '' : 's';
    const other = day.length ? ` ${day.length} ${$('ns').checked ? 'nonstop' : 'flight'}${s(day.length)} at other times.` : '';
    if ($('ns').checked && one) return `No nonstops ${day.length ? 'in that time window' : 'this day'}.${other}<br><button type="button" class="ct-link" data-one>Show ${one} one-stop flight${s(one)}</button>`;
    return day.length ? `Nothing leaves in that time window.${other}` : 'Nothing with one stop or fewer. Try more airports or another day.';
  }
  // The flight we're going with: the one someone chose from the list, or our pick.
  const flightKey = f => [f.no, f.dep, f.from].join('|');
  const choose = (leg, list) => (leg.pick && list.find(f => flightKey(f) === leg.pick)) || best(list);
  const pickOf = leg => choose(leg, inWindow(leg, flights(leg, leg.sel || leg.date)));
  // ---- what you can do with a pick ----
  const picks = [...document.querySelectorAll('#fl-trips a')]; // the "Still to book" links
  let watches = null; // null until the Worker has told us
  const watched = f => (watches || []).find(w => w.flight.no === f.no && w.date === f.dep.slice(0, 10) && w.flight.from === f.from);
  function acts(f, i) {
    const done = (view.booked || {})[flightKey(f)];
    if (done) return `<p><b>Booked.</b> It'll be on <a href="${esc(done)}">the trip page</a> in a minute or two.</p>`;
    return `<div class="fl-acts">${watched(f) ? '<span>Watching the price</span>' : `<button type="button" class="ct-link" data-watch="${i}">Watch this price</button>`}<button type="button" class="ct-link" data-book="${i}">We booked it</button></div>`;
  }

  // Price watch. The Worker keeps the list and rechecks each one weekly.
  const day = s => new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  function drawWatches() {
    const list = (watches || []).filter(w => w.date >= today());
    $('watches').innerHTML = !list.length ? '' : `<div class="section-rule" style="margin-top:0;"><span class="eyebrow">Watching</span></div><ul class="fl-list fl-watch">${list.map(w => {
      const h = w.history, last = h[h.length - 1], seen = h.filter(x => x.price), now = seen[seen.length - 1], prev = seen[seen.length - 2], first = seen[0];
      const diff = prev ? now.price - prev.price : 0, f = { dep: w.flight.dep, from: w.flight.from, to: w.flight.to };
      const by = shift(w.date, -windowFor(f).lo), stale = Date.now() - Date.parse(w.checked) > 10 * 864e5;
      const move = !last.price ? `Not listed on ${day(last.at)}. It was $${now.price}.` : !prev ? `Watching since ${day(first.at)}. First recheck in about a week.`
        : `${diff ? `<b class="${diff < 0 ? 'down' : 'up'}">${diff < 0 ? 'Down' : 'Up'} $${Math.abs(diff)}</b> since ${day(prev.at)}` : `No change since ${day(prev.at)}`}${seen.length > 2 ? `, $${first.price} when we started` : ''}.`;
      const low = last.low && last.low < (last.price || Infinity) ? ` Cheapest that fits: ${esc(last.lowBy)}, $${last.low}.` : '';
      return `<li><div><b>${esc(w.flight.airline)}, ${esc(w.flight.from)} to ${esc(w.flight.to)}</b>${esc(nice(w.date))}, ${esc(clock(w.flight.dep.slice(11)))}<br>${move}${low} ${by > today() ? `Buy by ${esc(nice(by))}.` : 'Fares usually climb from here, so buy soon.'}${stale ? ' <br>The weekly check looks stuck. See worker/README.md.' : ''}</div>
        <div class="fl-amt"><b>${last.price ? '$' + last.price : '&ndash;'}</b><button type="button" class="ct-link" data-find="${esc(w.id)}">Search</button><br><button type="button" class="ct-link" data-unwatch="${esc(w.id)}">Remove</button></div></li>`;
    }).join('')}</ul>`;
  }
  async function loadWatches() {
    watches = null;
    if (LOT.google && LOT.user()) try { watches = (await LOT.worker('watches')).watches || null; } catch (e) { /* not set up yet: the button says why */ }
    drawWatches(); draw();
  }
  async function addWatch(leg, f) {
    say('Adding it to the watch list.');
    try {
      const r = await LOT.worker('watches', { method: 'POST', body: JSON.stringify({
        from: leg.a.join(','), to: leg.b.join(','), date: f.dep.slice(0, 10), lo: leg.lo, hi: leg.hi, stops: f.stops, price: f.price, intl: [...leg.a, ...leg.b].some(a => ABROAD.includes(a)),
        flight: { no: f.no, airline: f.airlines.join(' + '), from: f.from, to: f.to, dep: f.dep, arr: f.arr } }) });
      if (!r.watch) throw new Error('The Worker needs its latest update first. See worker/README.md.');
      watches = [...(watches || []).filter(w => w.id !== r.watch.id), r.watch].sort((a, b) => a.date.localeCompare(b.date));
      say('Watching. We recheck it once a week, about 9 searches a month, and email if it gets cheaper or it\'s time to buy.'); drawWatches(); draw();
    } catch (e) { say(e.message, true); alertNear(leg, e.message); }
  }
  // The form is off screen when you're down in the results, so say it there too.
  function alertNear(leg, text) {
    const el = $('legs').children[view.legs.indexOf(leg)], at = el && el.querySelector('.fl-acts');
    if (at) at.insertAdjacentHTML('beforeend', `<span class="status-msg err" style="margin:0;">${esc(text)}</span>`);
  }
  async function unwatch(id) {
    await LOT.worker('watches?id=' + encodeURIComponent(id), { method: 'DELETE' });
    watches = (watches || []).filter(w => w.id !== id); drawWatches(); draw();
  }

  // Text for the group
  async function share(picks, total, n) {
    const place = a => a === 'ORD' || a === 'MDW' ? 'Chicago' : (CITIES.slice(1).find(c => c.codes[0] === a) || { name: AIRPORTS[a].name }).name.replace(/ \/.*/, '');
    const text = picks.map(f => `${nice(f.dep.slice(0, 10))}: ${place(f.from)} to ${place(f.to)}\n${f.airlines.join(' + ')} ${f.no}\n${f.from} ${clock(f.dep.slice(11))} to ${f.to} ${clock(f.arr.slice(11))}, ${f.stops ? '1 stop' : 'nonstop'}, $${f.price}`).join('\n\n')
      + `\n\n$${total} per person${n > 1 ? `, about $${total * n} for ${n}` : ''}. Prices as of ${day(view.at)}.`;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(text); $('share').textContent = 'Copied'; } catch (e) { window.prompt('Copy this:', text); }
  }

  // We booked it: writes the flight onto the trip page through the Worker
  let booking = null;
  function openBook(f) {
    booking = f;
    const d = f.dep.slice(0, 10), days = x => (Date.parse(d) - Date.parse(x)) / 864e5;
    const link = picks.find(a => !a.hidden && [a.dataset.out, a.dataset.back].some(x => x && Math.abs(days(x)) <= 1));
    const near = [...$('book-trip').options].filter(o => o.dataset.start && days(o.dataset.start) >= -2 && days(o.dataset.start) <= 10).sort((a, b) => days(a.dataset.start) - days(b.dataset.start))[0];
    $('book-trip').value = link ? link.dataset.trip : near ? near.value : '';
    $('book-what').textContent = `${f.airlines.join(' + ')} ${f.no}, ${nice(d)}. ${f.from} ${clock(f.dep.slice(11))} to ${f.to} ${clock(f.arr.slice(11))}.`;
    $('book-msg').textContent = ''; $('book').classList.remove('hidden'); $('book-trip').focus();
  }
  const closeBook = () => $('book').classList.add('hidden');
  async function saveBook(e) {
    e.preventDefault();
    const f = booking, url = $('book-trip').value, slug = url.replace(/\/$/, '').split('/').pop(), date = f.dep.slice(0, 10);
    const tell = (t, err) => { $('book-msg').textContent = t; $('book-msg').className = 'status-msg ' + (err ? 'err' : 'ok'); };
    if (!/^[\w-]+$/.test(slug)) return tell('Pick a trip.', true);
    $('book-go').disabled = true; tell('Saving.');
    try {
      const path = `contents/_trips/${slug}.md`, get = await LOT.gh(`${path}?ref=main&t=${Date.now()}`);
      if (!get.ok) throw new Error(`Couldn't open that trip page (${get.status}).`);
      const file = await get.json();
      const text = new TextDecoder().decode(Uint8Array.from(atob(file.content.replace(/\s/g, '')), c => c.charCodeAt(0)));
      const out = LOT_BOOK.book(text, { date, no: f.no, from: f.from, to: f.to, stops: f.stops, dep: clock(f.dep.slice(11)), arr: clock(f.arr.slice(11)), plus: f.arr.slice(0, 10) > date });
      if (out.text !== text) {
        let bin = ''; new TextEncoder().encode(out.text).forEach(b => { bin += String.fromCharCode(b); });
        const put = await LOT.gh(path, { method: 'PUT', body: JSON.stringify({ message: `Booked ${f.no}, ${f.from} to ${f.to}, ${date}`, content: btoa(bin), sha: file.sha, branch: 'main' }) });
        if (!put.ok) throw new Error(put.status === 409 ? 'That page just changed. Try again.' : `Save failed (${put.status}).`);
      }
      (view.booked = view.booked || {})[flightKey(f)] = document.querySelector('.site-header .brand').getAttribute('href').replace(/\/$/, '') + url;
      const a = out.hit && picks.find(x => x.dataset.trip === url && [x.dataset.out, x.dataset.back].some(k => k && Math.abs(Date.parse(k) - Date.parse(date)) <= 864e5));
      if (a && out.left) { Object.assign(a.dataset, { from: out.left.from || '', to: out.left.to || '', out: out.left.out, back: '' }); a.textContent = out.left.label; }
      else if (a) a.hidden = true;
      $('trips').hidden = !picks.some(x => !x.hidden);
      store.set('last', view); draw(); closeBook();
      const w = watched(f); if (w) unwatch(w.id).catch(() => {});
    } catch (x) { tell(x.message, true); } finally { $('book-go').disabled = false; }
  }

  let view = null;
  function draw() {
    if (!view) { $('sum').innerHTML = $('legs').innerHTML = ''; return; }
    const n = +view.o.n || 1, picks = []; // one flight per leg
    $('legs').innerHTML = view.legs.map((leg, i) => {
      const sel = leg.sel || leg.date, err = (leg.fares[sel] || {}).err, day = flights(leg, sel), list = inWindow(leg, day), p = choose(leg, list);
      picks.push(p);
      const strip = leg.days.length > 1 ? `<div class="fl-days">${leg.days.map(d => { const r = leg.fares[d], b = best(inWindow(leg, flights(leg, d)));
        return `<button type="button" data-leg="${i}" data-day="${d}" aria-pressed="${d === sel}">${esc(nice(d))}<b>${b ? '$' + b.price : r && r.err ? 'Failed' : 'None'}</b></button>`; }).join('')}</div>` : '';
      const head = `<section><div class="eyebrow">${esc(leg.name || (i ? 'Return' : 'Outbound'))}</div><h2>${esc(nice(sel))}</h2>${strip}`;
      if (!p) return `${head}<div class="ct-empty" style="margin-top:14px;">${err ? esc(err) : none(leg, sel, day)}</div></section>`;

      const save = [];
      const offer = (l, label) => { const f = cheapest(l.filter(x => p.price - x.price >= 25)); if (f && !save.some(s => s[0] === f)) save.push([f, `Save $${p.price - f.price} ${label}`]); };
      offer(list.filter(f => !f.stops), 'on another nonstop');
      offer(list.filter(f => f.stops && f.mins <= p.mins + 180), 'with a stop');
      offer(day.filter(f => !list.includes(f) && f.stops <= p.stops), 'at another time');
      leg.days.filter(d => d !== sel).forEach(d => offer(inWindow(leg, flights(leg, d)).filter(f => f.stops <= p.stops), `on ${nice(d)}`));

      const rank = f => f.price - (united(f) ? EDGE : 0);
      const rest = list.filter(f => f !== p).sort((a, b) => (a.stops > 0) - (b.stops > 0) || rank(a) - rank(b) || a.dep.localeCompare(b.dep));
      const shown = leg.all ? rest : rest.slice(0, 8), [b, u] = book(p, n);
      return `${head}
        <div class="day-block fl-pick">
          <div class="fl-top"><h3>${esc(p.airlines.join(' + '))}</h3><div class="fl-price">$${p.price}</div></div>
          <p><b>${esc(when(p))}</b><br>${esc(how(p))}<br>${esc(p.no)}${p.late ? '. Often 30+ minutes late.' : ''}</p>
          <p>${p === best(list) ? esc(why(p, list)) : `Your choice. <button type="button" class="ct-link" data-choose="${i}" data-f="">Back to our pick</button>`}</p>
          ${tip(p, i)}
          <div class="fl-links">${link(u, 'Check on ' + b, 'btn')}${b === 'Google Flights' ? '' : link(google(p), 'Google Flights', 'btn secondary')}</div>
          ${acts(p, i)}
        </div>
        ${save.length ? `<div class="section-rule"><span class="eyebrow">Ways to save</span></div><ul class="fl-list save">${save.map(([f, t]) => row(f, n, t, list.includes(f) ? i : null)).join('')}</ul>` : ''}
        ${rest.length ? `<div class="section-rule"><span class="eyebrow">Other flights, nonstops first</span></div><ul class="fl-list">${shown.map(f => row(f, n, '', i)).join('')}</ul>${rest.length > shown.length ? `<button type="button" class="ct-toggle" data-all="${i}">Show all ${rest.length}</button>` : ''}` : ''}
      </section>`;
    }).join('');

    const ok = picks.length && picks.every(Boolean), total = ok ? picks.reduce((s, f) => s + f.price, 0) : 0;
    const city = s => esc(s.replace(/ [(\/].*/, ''));
    const route = [view.o.from, view.o.to, ...(view.o.mode === 'multi' ? view.o.more.map(s => s.to) : [])];
    const back = view.o.mode === 'multi' ? route.length > 2 && route[route.length - 1] === route[0] : picks.length > 1;
    const end = picks[picks.length - 1], notes = [];
    if (ok && back && picks[0].from !== end.to) notes.push(`Heads up: out of ${picks[0].from}, back into ${end.to}.`);
    if (ok) picks.slice(1).forEach((f, i) => { if (picks[i].to !== f.from) notes.push(`Lands at ${picks[i].to}, but leaves from ${f.from}.`); });
    const heads = notes.map(x => ` <strong>${esc(x)}</strong>`).join('');
    $('sum').innerHTML = ok ? `<strong>${route.map(city).join(' to ')}: $${total} per person</strong>${n > 1 ? `, about $${total * n} for ${n}` : ''}.${heads} <button type="button" class="ct-link" id="fl-share">Copy to text</button><br><span class="hint">Checked ${esc(new Date(view.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}. ${view.legs.some(l => [...l.a, ...l.b].some(a => ABROAD.includes(a))) ? 'International fares can include basic economy, so check the fare type.' : 'No basic economy, carry-on included.'} Pick the window or aisle seat when you book. Buy or wait is a rough guide. Its price history covers the cheapest ticket, basic economy included, so it can run below the fare here.</span>` : '';
    if (ok) $('share').onclick = () => share(picks, total, n);
  }

  async function search(e) {
    e.preventDefault();
    const o = read(), legs = plan(o);
    if (!LOT.google || !LOT.user()) return say('Sign in with Google above to search.', true);
    if (!o.fa.length || !o.ta.length) return say('Tick at least one airport at each end.', true);
    if (o.fa.length > MAX || o.ta.length > MAX) return say(`Pick up to ${MAX} airports at each end.`, true);
    if (o.fa.some(a => o.ta.includes(a))) return say('The same airport is ticked on both ends. Untick one.', true);
    if (!o.d1 || o.d1 < today()) return say('Pick a departure date from today on.', true);
    if (mode === 'round' && !o.d2) return say('Pick a return date, or switch to One way.', true);
    if (mode === 'round' && o.d2 < o.d1) return say('The return is before you leave.', true);
    if (mode === 'multi') {
      const gap = o.more.findIndex(s => !s.date), back = o.more.findIndex((s, i) => s.date < (i ? o.more[i - 1].date : o.d1));
      if (gap >= 0) return say(`Pick a date for flight ${gap + 2}.`, true);
      if (back >= 0) return say(`Flight ${back + 2} leaves before flight ${back + 1}.`, true);
      const same = legs.findIndex(l => l.a.some(a => l.b.includes(a)));
      if (same >= 0) return say(`Flight ${same + 1} starts and ends in the same place.`, true);
    }

    const total = legs.reduce((s, l) => s + l.days.length, 0); let done = 0, failed = '';
    const tick = () => say(`Searching, ${done} of ${total} done. This can take up to a minute.`);
    $('go').disabled = true; tick();
    try {
      await Promise.all(legs.flatMap(l => { l.fares = {}; return l.days.map(async d => {
        try { l.fares[d] = { list: await fetchFares(l, d) }; } catch (x) { failed = x.message; l.fares[d] = { list: [], err: x.message }; }
        done++; tick();
      }); }));
      if (legs.every(l => l.days.every(d => l.fares[d].err))) return say(failed, true);
      view = { o, legs, at: Date.now() };
      draw(); store.set('last', view);
      legs.map(pickOf).filter(Boolean).forEach(checkPrice);
      say(failed ? 'Part of that search failed: ' + failed : '', !!failed);
      $('results').scrollIntoView();
    } finally { $('go').disabled = false; }
  }

  // ---- sign-in ----
  function account() {
    const u = LOT.user(), ok = LOT.google && u;
    $('connect').innerHTML = ok ? `Searching as <strong>${esc(u.name)}</strong> &middot; <button type="button" class="ct-link" id="fl-out">sign out</button>` : 'Sign in to search. Only Brendan and Jen can use it.';
    $('gbtn').hidden = !!ok;
    if (ok) $('out').onclick = () => LOT.signOut();
    else LOT.renderButton($('gbtn'), m => say(m, true)).catch(e => say(e.message, true));
  }

  // ---- wire up ----
  $('from').innerHTML = $('to').innerHTML = cityOptions;
  [$('from'), $('to')].forEach(autocomplete);
  [1, 2].forEach(i => {
    $('a' + i).innerHTML = times(0, 5, 22); $('b' + i).innerHTML = times(24, 6, 23);
  });
  ['from', 'to'].forEach(side => {
    $(side).onchange = () => { drawAirports(side); changed(); };
    $(side + '-a').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; radius[side] = +b.dataset.r; drawAirports(side); changed(); };
  });
  $('ns').onchange = draw;
  $('mode').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { setMode(b.dataset.v); changed(); } };
  $('more').onchange = e => { const k = e.target.dataset.k; if (k) more[e.target.closest('[data-i]').dataset.i][k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; };
  $('more').onclick = e => { const b = e.target.closest('[data-drop]'); if (b) { more.splice(+b.dataset.drop, 1); drawMore(); changed(); } };
  // A new stop goes in before the flight home, if there is one.
  $('add').onclick = () => {
    const home = more.length && more[more.length - 1].to === $('from').value, at = more.length - (home ? 1 : 0);
    more.splice(at, 0, stop(CITIES[1].name));
    drawMore(); changed(); $(`m${at}-to-in`).focus();
  };
  $('d1').min = $('d2').min = today();
  const form = document.getElementById('search');
  form.addEventListener('change', changed);
  form.onsubmit = search;
  const typed = () => {
    if (!$('ask').value.trim()) return;
    const { o, notes } = understand($('ask').value);
    fill({ to: $('to').value, ns: $('ns').checked, ...o });
    say(notes.length ? notes.join(' ') : 'Filled in. Check it over, then search.', notes.length > 0);
  };
  $('fill').onclick = typed;
  $('ask').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); typed(); } };
  $('legs').onclick = e => {
    const b = e.target.closest('[data-day],[data-all],[data-one],[data-tip],[data-choose],[data-watch],[data-book]'); if (!b) return;
    const legOf = k => view.legs[b.dataset[k]];
    if (b.dataset.watch) return void addWatch(legOf('watch'), pickOf(legOf('watch')));
    if (b.dataset.book) return openBook(pickOf(legOf('book')));
    if (b.dataset.choose) { legOf('choose').pick = b.dataset.f; draw(); store.set('last', view); return $('legs').children[b.dataset.choose].scrollIntoView({ block: 'nearest' }); }
    if (b.dataset.tip) return void checkPrice(pickOf(view.legs[b.dataset.tip]));
    if ('one' in b.dataset) { $('ns').checked = false; changed(); return draw(); }
    if (b.dataset.day) { const l = view.legs[b.dataset.leg]; l.sel = b.dataset.day; l.all = false; l.pick = ''; } else view.legs[b.dataset.all].all = true;
    draw();
  };
  picks.forEach(a => {
    a.hidden = a.dataset.out < today();
    a.onclick = e => { e.preventDefault(); fill({ from: a.dataset.from || HOME, to: a.dataset.to || HOME, d1: a.dataset.out, d2: a.dataset.back, ns: $('ns').checked }); say(''); };
  });
  $('trips').hidden = !picks.some(a => !a.hidden);

  const saved = store.get('form', null);
  fill(saved && [saved.from, saved.to, ...(saved.more || []).map(m => m.to)].every(n => CITIES.some(c => c.name === n)) && (!saved.d1 || saved.d1 >= today()) ? saved : {});
  view = store.get('last', null);
  if (view && view.o.d1 < today()) view = null;
  draw();
  document.body.appendChild($('book')); // fixed boxes inside main end up under the footer
  $('book-f').onsubmit = saveBook;
  $('book-x').onclick = closeBook;
  $('book').onclick = e => { if (e.target === $('book')) closeBook(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeBook(); });
  $('watches').onclick = e => {
    const b = e.target.closest('[data-find],[data-unwatch]'); if (!b) return;
    if (b.dataset.unwatch) return void unwatch(b.dataset.unwatch).catch(x => say(x.message, true));
    const w = watches.find(x => x.id === b.dataset.find), a = w.from.split(','), z = w.to.split(',');
    const city = c => (CITIES.find(x => x.codes.includes(c[0])) || CITIES[0]).name;
    fill({ mode: 'one', from: city(a), to: city(z), fa: a, ta: z, d1: w.date, a1: w.lo, b1: w.hi, ns: !w.stops });
    form.scrollIntoView();
  };
  LOT.onChange(() => { account(); loadWatches(); });
  account(); loadWatches();
})();

// Static reference data and business rules shared by the API.
const AP = { CMB: 'Colombo (CMB)', LHE: 'Lahore (LHE)', KHI: 'Karachi (KHI)', ISB: 'Islamabad (ISB)', DAC: 'Dhaka (DAC)', COK: 'Kochi (COK)', DXB: 'Dubai (DXB)', DOH: 'Doha (DOH)', LHR: 'London (LHR)', MAA: 'Chennai (MAA)', SIN: 'Singapore (SIN)', MLE: 'Malé (MLE)', BKK: 'Bangkok (BKK)' };
const DEST = { LHE: { p: 64000, h: 3.6 }, KHI: { p: 60000, h: 3.2 }, ISB: { p: 66000, h: 3.9 }, DAC: { p: 52000, h: 2.6 }, COK: { p: 34000, h: 1.1 }, DXB: { p: 78000, h: 4.6 }, DOH: { p: 72000, h: 4.4 }, LHR: { p: 245000, h: 11.2 }, MAA: { p: 38000, h: 1.4 }, SIN: { p: 86000, h: 3.8 }, MLE: { p: 52000, h: 1.3 }, BKK: { p: 69000, h: 3.4 } };
const AIR = [
  { n: 'SriLankan Airlines', c: 'UL', d: '08:40', r: '22:15', m: 1.0 },
  { n: 'Emirates', c: 'EK', d: '03:55', r: '20:30', m: 1.12 },
  { n: 'Qatar Airways', c: 'QR', d: '09:50', r: '19:45', m: 0.93 },
  { n: 'FitsAir', c: '8D', d: '13:10', r: '17:20', m: 0.86 },
  { n: 'IndiGo', c: '6E', d: '00:35', r: '11:05', m: 0.79 }
];
// Routes that do not touch Colombo: Gulf-to-home corridors. Price in LKR before market conversion, hours of flying.
const CORRIDORS = { 'DOH-LHE': { p: 76000, h: 3.4 }, 'DOH-KHI': { p: 68000, h: 2.6 }, 'DOH-ISB': { p: 79000, h: 3.6 }, 'DOH-DAC': { p: 96000, h: 5.2 }, 'DOH-COK': { p: 72000, h: 4.4 }, 'DOH-MAA': { p: 74000, h: 4.6 }, 'DXB-LHE': { p: 70000, h: 3.2 }, 'DXB-KHI': { p: 60000, h: 2.2 }, 'DXB-DAC': { p: 90000, h: 4.8 }, 'DXB-COK': { p: 64000, h: 4.0 } };
// Airports where a Serendi driver can meet a flight, and the market each belongs to.
// UTC offset of each airport, for local departure times.
const AIRPORT_TZ = { CMB: '+05:30', COK: '+05:30', MAA: '+05:30', LHE: '+05:00', KHI: '+05:00', ISB: '+05:00', MLE: '+05:00', DAC: '+06:00', DOH: '+03:00', DXB: '+04:00', LHR: '+00:00', SIN: '+08:00', BKK: '+07:00' };
const AIRPORT_PLACE = { CMB: ['LK', 'BIA'], LHE: ['PK', 'Lahore airport'], KHI: ['PK', 'Karachi airport'], ISB: ['PK', 'Islamabad airport'], DAC: ['BD', 'Dhaka airport'], COK: ['IN', 'Kochi airport'], MAA: ['IN', 'Chennai airport'] };
// Markets. Each runs in its own currency. Fixed fees in Settings are written in LKR and converted to each market through the USD rates, times the market's price level.
const COUNTRIES = {
  LK: { cc: 'LK', tuk: 'Tuk', tz: 'Asia/Colombo', n: 'Sri Lanka', flag: '🇱🇰', cur: 'LKR', sym: 'Rs', unit: 10, center: [6.90, 79.86], zoom: 12, home: 'Colombo 03', langs: ['en', 'si', 'ta'], services: ['flights', 'hotels', 'food', 'rides', 'catering', 'rentals', 'delivery', 'pharmacy'], pay: ['card', 'qr', 'wallet', 'cash'], cities: 'Colombo, Kandy, Galle', rentLocs: ['Bandaranaike Intl. Airport (BIA)', 'Delivered to your Colombo hotel', 'Kandy city', 'Galle'], rentDocs: [['licence', 'Home country driving licence'], ['idp', 'International Driving Permit (1949 Geneva)'], ['aa', 'AA Ceylon recognition permit']] },
  PK: { cc: 'PK', tuk: 'Rickshaw', tz: 'Asia/Karachi', n: 'Pakistan', flag: '🇵🇰', cur: 'PKR', sym: 'PKR', unit: 10, center: [31.50, 74.33], zoom: 12, home: 'Gulberg, Lahore', langs: ['en', 'ur'], services: ['flights', 'hotels', 'food', 'rides', 'catering', 'rentals', 'delivery', 'pharmacy'], pay: ['card', 'jazzcash', 'easypaisa', 'cash'], cities: 'Lahore, Karachi, Islamabad', rentLocs: ['Lahore airport (LHE)', 'Gulberg, Lahore', 'Karachi airport (KHI)', 'Clifton, Karachi', 'Islamabad airport (ISB)', 'Blue Area, Islamabad'], rentDocs: [['licence', 'Pakistani or home country driving licence'], ['idp', 'International Driving Permit (visitors only)']] },
  BD: { cc: 'BD', tuk: 'CNG', tz: 'Asia/Dhaka', n: 'Bangladesh', flag: '🇧🇩', cur: 'BDT', sym: '৳', unit: 5, center: [23.79, 90.41], zoom: 12, home: 'Gulshan, Dhaka', langs: ['en', 'bn'], services: ['flights', 'hotels', 'food', 'rides', 'catering', 'rentals', 'delivery', 'pharmacy'], pay: ['card', 'bkash', 'nagad', 'cash'], cities: 'Dhaka, Chattogram', rentLocs: ['Dhaka airport (DAC)', 'Gulshan, Dhaka', 'Agrabad, Chattogram'], rentDocs: [['licence', 'Bangladeshi or home country driving licence'], ['idp', 'International Driving Permit (visitors only)']] },
  IN: { cc: 'IN', tuk: 'Auto', tz: 'Asia/Kolkata', n: 'India', flag: '🇮🇳', cur: 'INR', sym: '₹', unit: 5, center: [9.98, 76.30], zoom: 12, home: 'MG Road, Kochi', langs: ['en', 'hi', 'ta'], services: ['flights', 'hotels', 'food', 'rides', 'catering', 'rentals', 'delivery', 'pharmacy'], pay: ['card', 'upi', 'cash'], cities: 'Kochi, Chennai', rentLocs: ['Kochi airport (COK)', 'MG Road, Kochi', 'Chennai airport (MAA)', 'T Nagar, Chennai'], rentDocs: [['licence', 'Indian or home country driving licence'], ['idp', 'International Driving Permit (visitors only)']] }
};
// Currencies a customer abroad can pay with by card (pay from the Gulf for family at home).
const ABROAD = ['QAR', 'AED', 'SAR', 'KWD', 'OMR', 'USD', 'GBP'];
const PAY_LABEL = { card: 'Card', qr: 'LankaQR', wallet: 'Serendi Wallet', cash: 'Cash', jazzcash: 'JazzCash', easypaisa: 'Easypaisa', bkash: 'bKash', nagad: 'Nagad', upi: 'UPI', abroad: 'Card from abroad' };
const FLIGHT_ADDONS = { pickup: ['Airport rides with a Serendi driver', 4900, 'leg'], ins: ['Travel insurance', 3200, 'pax'], bag: ['Extra 10 kg baggage', 9500, 'once'] };
const RIDES = [
  { k: 'tuk', n: 'Tuk', p: 450, seats: '3 seats', eta: 3, vehicle: 'tuk' },
  { k: 'flex', n: 'Flex', p: 650, seats: '4 seats, compact', eta: 5, vehicle: 'car' },
  { k: 'car', n: 'Car', p: 800, seats: '4 seats', eta: 4, vehicle: 'car' },
  { k: 'van', n: 'Van', p: 1300, seats: '8 seats', eta: 9, vehicle: 'van' }
];
const SIZES = [['Document', 0], ['Small, up to 5 kg', 150], ['Medium, up to 15 kg', 450], ['Large, up to 40 kg', 1100]];
const SPEEDS = [['Express, 2 hours (Colombo)', 950], ['Same day', 550], ['Next day, island-wide', 420]];
const OCCASIONS = ['Wedding', 'Homecoming', 'Almsgiving (Dana)', 'Birthday', 'Corporate', 'Avurudu', 'Iftar', 'Christmas'];
const STYLES = [['Buffet', 1], ['Rice and curry', 0.85], ['Lamprais and box meals', 0.7], ['Western', 1.2]];
const DRIVER_DAY = 4500;
const CDW_DAY = 1500;

// Status flow per service. The first status is the one a new order starts in.
const FLOWS = {
  flights: ['booked', 'ticketed', 'completed'],
  hotels: ['pending', 'confirmed', 'checked_in', 'completed'],
  food: ['placed', 'accepted', 'preparing', 'ready', 'picked_up', 'delivered'],
  rides: ['requested', 'accepted', 'arrived', 'on_trip', 'completed'],
  catering: ['booked', 'confirmed', 'tasting', 'completed'],
  rentals: ['booked', 'confirmed', 'handed_over', 'returned'],
  delivery: ['placed', 'accepted', 'picked_up', 'delivered'],
  pharmacy: ['paid', 'packing', 'ready', 'picked_up', 'delivered']
};
const FINAL = ['completed', 'delivered', 'returned'];
const STATUS_LABEL = {
  booked: 'Booked', ticketed: 'E-ticket issued', completed: 'Completed', pending: 'Waiting for the hotel', confirmed: 'Confirmed',
  checked_in: 'Checked in', placed: 'Order placed', accepted: 'Accepted', preparing: 'Being prepared', ready: 'Ready for pickup',
  picked_up: 'Picked up', delivered: 'Delivered', requested: 'Finding a driver', arrived: 'Driver has arrived', on_trip: 'On the trip',
  tasting: 'Menu tasting done', paid: 'Paid, sent to the pharmacy', packing: 'Being packed', handed_over: 'Vehicle handed over', returned: 'Returned', cancelled: 'Cancelled', rejected: 'Declined'
};
// Who may move an order from one status to the next. Accepting a driver job is a separate endpoint.
const TRANS = {
  flights: [['booked', 'ticketed', ['admin', 'agent'], 'Issue e-ticket'], ['ticketed', 'completed', ['admin', 'agent'], 'Mark as flown']],
  hotels: [['pending', 'confirmed', ['partner', 'admin'], 'Accept booking'], ['pending', 'rejected', ['partner', 'admin'], 'Decline'], ['confirmed', 'checked_in', ['partner', 'admin'], 'Check guest in'], ['checked_in', 'completed', ['partner', 'admin'], 'Check guest out']],
  food: [['placed', 'accepted', ['partner', 'admin'], 'Accept order'], ['placed', 'rejected', ['partner', 'admin'], 'Decline'], ['accepted', 'preparing', ['partner', 'admin'], 'Start cooking'], ['preparing', 'ready', ['partner', 'admin'], 'Ready for pickup'], ['ready', 'picked_up', ['driver', 'admin'], 'Picked up food'], ['picked_up', 'delivered', ['driver', 'admin'], 'Delivered']],
  rides: [['accepted', 'arrived', ['driver', 'admin'], 'I have arrived'], ['arrived', 'on_trip', ['driver', 'admin'], 'Start trip'], ['on_trip', 'completed', ['driver', 'admin'], 'End trip']],
  catering: [['booked', 'confirmed', ['partner', 'admin'], 'Confirm event'], ['booked', 'rejected', ['partner', 'admin'], 'Decline'], ['confirmed', 'tasting', ['partner', 'admin'], 'Tasting done'], ['tasting', 'completed', ['partner', 'admin'], 'Event delivered']],
  rentals: [['booked', 'confirmed', ['partner', 'admin'], 'Confirm vehicle'], ['booked', 'rejected', ['partner', 'admin'], 'Decline'], ['confirmed', 'handed_over', ['partner', 'admin'], 'Hand over keys'], ['handed_over', 'returned', ['partner', 'admin'], 'Vehicle returned']],
  delivery: [['accepted', 'picked_up', ['driver', 'admin'], 'Parcel collected'], ['picked_up', 'delivered', ['driver', 'admin'], 'Delivered']],
  pharmacy: [['paid', 'packing', ['partner', 'admin'], 'Start packing'], ['paid', 'rejected', ['partner', 'admin'], 'Decline'], ['packing', 'ready', ['partner', 'admin'], 'Ready for pickup'], ['ready', 'picked_up', ['driver', 'admin'], 'Picked up medicines'], ['picked_up', 'delivered', ['driver', 'admin'], 'Delivered']]
};

// Known places for the demo. Pickup and drop-off text is matched to these to place it on the map.
const PLACES = [
  ['Bandaranaike Intl. Airport (BIA)', 7.1800, 79.8840, ['airport', 'bia', 'katunayake', 'bandaranaike']],
  ['Colombo Fort', 6.9344, 79.8428, ['fort', 'colombo 1', 'colombo 01']],
  ['Pettah', 6.9366, 79.8510, ['pettah', 'colombo 11']],
  ['Colombo 07, Cinnamon Gardens', 6.9100, 79.8650, ['colombo 7', 'colombo 07', 'cinnamon']],
  ['Colombo 03, Kollupitiya', 6.9110, 79.8510, ['colombo 3', 'colombo 03', 'kollupitiya', 'galle road', 'galle face']],
  ['Bambalapitiya', 6.8890, 79.8560, ['bambalapitiya', 'colombo 4', 'colombo 04']],
  ['Wellawatte', 6.8740, 79.8600, ['wellawatte', 'colombo 6', 'colombo 06']],
  ['Borella', 6.9150, 79.8770, ['borella', 'colombo 8', 'colombo 08']],
  ['Dehiwala', 6.8510, 79.8650, ['dehiwala']],
  ['Mount Lavinia', 6.8390, 79.8630, ['mount lavinia', 'mt lavinia']],
  ['Nugegoda', 6.8720, 79.8890, ['nugegoda']],
  ['Rajagiriya', 6.9100, 79.8950, ['rajagiriya']],
  ['Battaramulla', 6.9000, 79.9180, ['battaramulla']],
  ['Kotte', 6.8900, 79.9020, ['kotte']],
  ['Maharagama', 6.8480, 79.9260, ['maharagama']],
  ['Wattala', 6.9900, 79.8920, ['wattala']],
  ['Negombo', 7.2080, 79.8380, ['negombo']],
  ['Kandy', 7.2906, 80.6337, ['kandy']],
  ['Galle', 6.0535, 80.2210, ['galle']],
  ['Kurunegala', 7.4863, 80.3623, ['kurunegala']],
  ['Ella', 6.8667, 81.0466, ['ella']]
].map(p => [...p, 'LK']).concat([
  // Pakistan
  ['Gulberg, Lahore', 31.5204, 74.3487, ['gulberg', 'lahore'], 'PK'],
  ['Model Town, Lahore', 31.4840, 74.3270, ['model town'], 'PK'],
  ['DHA, Lahore', 31.4730, 74.4040, ['dha lahore', 'defence lahore'], 'PK'],
  ['Johar Town, Lahore', 31.4697, 74.2728, ['johar town'], 'PK'],
  ['Anarkali, Lahore', 31.5680, 74.3100, ['anarkali', 'mall road'], 'PK'],
  ['Lahore airport (LHE)', 31.5216, 74.4036, ['lahore airport', 'allama iqbal', 'lhe'], 'PK'],
  ['Clifton, Karachi', 24.8138, 67.0300, ['clifton', 'karachi'], 'PK'],
  ['Saddar, Karachi', 24.8556, 67.0270, ['saddar'], 'PK'],
  ['Gulshan-e-Iqbal, Karachi', 24.9180, 67.0970, ['gulshan-e-iqbal', 'gulshan e iqbal'], 'PK'],
  ['Karachi airport (KHI)', 24.9065, 67.1608, ['karachi airport', 'jinnah', 'khi'], 'PK'],
  ['Blue Area, Islamabad', 33.7100, 73.0600, ['blue area', 'islamabad'], 'PK'],
  ['F-7, Islamabad', 33.7200, 73.0550, ['f-7', 'f7'], 'PK'],
  ['Islamabad airport (ISB)', 33.5490, 72.8250, ['islamabad airport', 'isb'], 'PK'],
  // Bangladesh
  ['Gulshan, Dhaka', 23.7925, 90.4078, ['gulshan', 'dhaka'], 'BD'],
  ['Banani, Dhaka', 23.7937, 90.4066, ['banani'], 'BD'],
  ['Dhanmondi, Dhaka', 23.7461, 90.3742, ['dhanmondi'], 'BD'],
  ['Mirpur, Dhaka', 23.8223, 90.3654, ['mirpur'], 'BD'],
  ['Uttara, Dhaka', 23.8759, 90.3795, ['uttara'], 'BD'],
  ['Motijheel, Dhaka', 23.7330, 90.4172, ['motijheel'], 'BD'],
  ['Dhaka airport (DAC)', 23.8433, 90.3978, ['dhaka airport', 'shahjalal', 'dac'], 'BD'],
  ['Agrabad, Chattogram', 22.3260, 91.8120, ['agrabad', 'chattogram', 'chittagong'], 'BD'],
  // India
  ['MG Road, Kochi', 9.9700, 76.2850, ['mg road', 'kochi', 'ernakulam'], 'IN'],
  ['Fort Kochi', 9.9650, 76.2420, ['fort kochi'], 'IN'],
  ['Edappally, Kochi', 10.0260, 76.3080, ['edappally'], 'IN'],
  ['Kakkanad, Kochi', 10.0150, 76.3410, ['kakkanad'], 'IN'],
  ['Kochi airport (COK)', 10.1520, 76.4019, ['kochi airport', 'cochin airport', 'cok', 'nedumbassery'], 'IN'],
  ['T Nagar, Chennai', 13.0418, 80.2341, ['t nagar', 'chennai'], 'IN'],
  ['Anna Nagar, Chennai', 13.0850, 80.2101, ['anna nagar'], 'IN'],
  ['Adyar, Chennai', 13.0012, 80.2565, ['adyar'], 'IN'],
  ['Chennai airport (MAA)', 12.9941, 80.1709, ['chennai airport', 'maa', 'meenambakkam'], 'IN']
]);
function geocode(text, cc = 'LK') {
  const s = String(text || '').toLowerCase(); const list = PLACES.filter(p => p[4] === cc);
  const home = (COUNTRIES[cc] || COUNTRIES.LK).home.toLowerCase();
  // The longest matching keyword wins, so "Lahore airport" beats "Lahore" and "Fort Kochi" beats "Kochi".
  let hit = null, best = 0; for (const p of list) for (const k of p[3]) if (s.includes(k) && k.length > best) { hit = p; best = k.length; }
  hit = hit || list.find(p => p[0].toLowerCase() === home) || list[0] || PLACES[4];
  let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 1000;
  return { lat: +(hit[1] + (h % 20 - 10) * 0.0004).toFixed(5), lng: +(hit[2] + (Math.floor(h / 20) % 20 - 10) * 0.0004).toFixed(5), place: hit[0] };
}
function km(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return null;
  const R = 6371, r = x => x * Math.PI / 180; const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const SERVICE_PARTNER = { hotels: 'hotel', food: 'restaurant', catering: 'caterer', rentals: 'rental', pharmacy: 'pharmacy' };
// Shop-style services: the partner prepares the order and a rider collects it.
const SHOP = ['food', 'pharmacy'];
// Demo list of controlled and psychotropic medicines that are never delivered through the app. Confirm the real list with the NMRA.
const CONTROLLED = ['tramadol', 'morphine', 'codeine', 'pethidine', 'fentanyl', 'oxycodone', 'methadone', 'buprenorphine', 'diazepam', 'alprazolam', 'lorazepam', 'clonazepam', 'midazolam', 'nitrazepam', 'zolpidem', 'phenobarbital', 'ketamine', 'methylphenidate'];

const DEFAULT_SETTINGS = {
  commission: { flights: 0, hotels: 0.15, food: 0.18, rides: 0.11, catering: 0.10, rentals: 0.15, delivery: 0.15, pharmacy: 0.08 },
  fees: { flight_service: 1500, food_service: 60, cod_fee: 100, cancel_credit: 200, late_credit: 150 },
  pass_price: 549,
  usd_rate: 300,
  support_target_min: 3,
  max_hours: 10,
  rx_valid_days: 30,
  // Food and pharmacy delivery: customer pays base + per km (road distance about 1.3 x straight line); rider gets a share, never below the minimum.
  delivery_pricing: { base: 100, per_km: 30, road_factor: 1.3, rider_share: 0.85, min_rider_pay: 150, max_km: 25 },
  small_order: { threshold: 1500, fee: 100 },
  // Rider pay requests: asks within auto_pct of the offer are agreed instantly if Serendi still makes at least min_profit.
  negotiation: { auto_pct: 0.2, min_profit: 0, ttl_min: 3, max_multiple: 2 },
  dispatch: { auto: 1, wait_sec: 20 },
  airport: { early_h: 3.5, return_factor: 1.9 },
  // Demo exchange rates: units of each currency per 1 US dollar. Edit in Settings; replace with a live rate feed before launch.
  fx: { LKR: 300, PKR: 280, BDT: 122, INR: 88, QAR: 3.64, AED: 3.67, SAR: 3.75, KWD: 0.31, OMR: 0.385, USD: 1, GBP: 0.79 },
  // Price level per market, 1 = the same as Sri Lanka after currency conversion.
  market_scale: { LK: 1, PK: 1, BD: 1, IN: 1 },
  // 1 = the market is open in the app.
  markets_on: { LK: 1, PK: 1, BD: 1, IN: 1 },
  // Ride fare = base + per km x road km + per minute x minutes, never below the minimum, times the busy-time multiplier.
  ride_pricing: { tuk_base: 80, tuk_km: 75, tuk_min: 3, tuk_minfare: 200, flex_base: 120, flex_km: 90, flex_min: 4, flex_minfare: 300, car_base: 150, car_km: 110, car_min: 5, car_minfare: 400, van_base: 250, van_km: 160, van_min: 6, van_minfare: 700, surge: 1, surge_cap: 2 }
};

module.exports = { AIRPORT_TZ, COUNTRIES, ABROAD, PAY_LABEL, CORRIDORS, AIRPORT_PLACE, SHOP, CONTROLLED, PLACES, geocode, km, AP, DEST, AIR, FLIGHT_ADDONS, RIDES, SIZES, SPEEDS, OCCASIONS, STYLES, DRIVER_DAY, CDW_DAY, FLOWS, FINAL, STATUS_LABEL, TRANS, SERVICE_PARTNER, DEFAULT_SETTINGS };

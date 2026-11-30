// Static reference data and business rules shared by the API.
const AP = { CMB: 'Colombo (CMB)', DXB: 'Dubai (DXB)', DOH: 'Doha (DOH)', LHR: 'London (LHR)', MAA: 'Chennai (MAA)', SIN: 'Singapore (SIN)', MLE: 'Malé (MLE)', BKK: 'Bangkok (BKK)' };
const DEST = { DXB: { p: 78000, h: 4.6 }, DOH: { p: 72000, h: 4.4 }, LHR: { p: 245000, h: 11.2 }, MAA: { p: 38000, h: 1.4 }, SIN: { p: 86000, h: 3.8 }, MLE: { p: 52000, h: 1.3 }, BKK: { p: 69000, h: 3.4 } };
const AIR = [
  { n: 'SriLankan Airlines', c: 'UL', d: '08:40', r: '22:15', m: 1.0 },
  { n: 'Emirates', c: 'EK', d: '03:55', r: '20:30', m: 1.12 },
  { n: 'Qatar Airways', c: 'QR', d: '09:50', r: '19:45', m: 0.93 },
  { n: 'FitsAir', c: '8D', d: '13:10', r: '17:20', m: 0.86 },
  { n: 'IndiGo', c: '6E', d: '00:35', r: '11:05', m: 0.79 }
];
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
];
function geocode(text) {
  const s = String(text || '').toLowerCase();
  const hit = PLACES.find(p => p[3].some(k => s.includes(k))) || PLACES[4];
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
  // Ride fare = base + per km x road km + per minute x minutes, never below the minimum, times the busy-time multiplier.
  ride_pricing: { tuk_base: 80, tuk_km: 75, tuk_min: 3, tuk_minfare: 200, flex_base: 120, flex_km: 90, flex_min: 4, flex_minfare: 300, car_base: 150, car_km: 110, car_min: 5, car_minfare: 400, van_base: 250, van_km: 160, van_min: 6, van_minfare: 700, surge: 1, surge_cap: 2 }
};

module.exports = { SHOP, CONTROLLED, PLACES, geocode, km, AP, DEST, AIR, FLIGHT_ADDONS, RIDES, SIZES, SPEEDS, OCCASIONS, STYLES, DRIVER_DAY, CDW_DAY, FLOWS, FINAL, STATUS_LABEL, TRANS, SERVICE_PARTNER, DEFAULT_SETTINGS };

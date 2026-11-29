// Static reference data and business rules shared by the API.
const AP = { CMB: 'Colombo (CMB)', DXB: 'Dubai (DXB)', DOH: 'Doha (DOH)', LHR: 'London (LHR)', MAA: 'Chennai (MAA)', SIN: 'Singapore (SIN)', MLE: 'Malé (MLE)', BKK: 'Bangkok (BKK)' };
const DEST = { DXB: { p: 78000, h: 4.6 }, DOH: { p: 72000, h: 4.4 }, LHR: { p: 245000, h: 11.2 }, MAA: { p: 38000, h: 1.4 }, SIN: { p: 86000, h: 3.8 }, MLE: { p: 52000, h: 1.3 }, BKK: { p: 69000, h: 3.4 } };
const AIR = [
  { n: 'SriLankan Airlines', c: 'UL', d: '08:40', m: 1.0 },
  { n: 'Emirates', c: 'EK', d: '03:55', m: 1.12 },
  { n: 'Qatar Airways', c: 'QR', d: '09:50', m: 0.93 },
  { n: 'FitsAir', c: '8D', d: '13:10', m: 0.86 },
  { n: 'IndiGo', c: '6E', d: '00:35', m: 0.79 }
];
const FLIGHT_ADDONS = { pickup: ['Airport ride to or from BIA', 4900, 'once'], ins: ['Travel insurance', 3200, 'pax'], bag: ['Extra 10 kg baggage', 9500, 'once'] };
const RIDES = [
  { n: 'Tuk', p: 1850, seats: '3 seats', eta: 3, vehicle: 'tuk' },
  { n: 'Flex', p: 2600, seats: '4 seats, compact', eta: 5, vehicle: 'car' },
  { n: 'Car', p: 3900, seats: '4 seats', eta: 4, vehicle: 'car' },
  { n: 'Van', p: 5600, seats: '8 seats', eta: 9, vehicle: 'van' }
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
  delivery: ['placed', 'accepted', 'picked_up', 'delivered']
};
const FINAL = ['completed', 'delivered', 'returned'];
const STATUS_LABEL = {
  booked: 'Booked', ticketed: 'E-ticket issued', completed: 'Completed', pending: 'Waiting for the hotel', confirmed: 'Confirmed',
  checked_in: 'Checked in', placed: 'Order placed', accepted: 'Accepted', preparing: 'Being prepared', ready: 'Ready for pickup',
  picked_up: 'Picked up', delivered: 'Delivered', requested: 'Finding a driver', arrived: 'Driver has arrived', on_trip: 'On the trip',
  tasting: 'Menu tasting done', handed_over: 'Vehicle handed over', returned: 'Returned', cancelled: 'Cancelled', rejected: 'Declined'
};
// Who may move an order from one status to the next. Accepting a driver job is a separate endpoint.
const TRANS = {
  flights: [['booked', 'ticketed', ['admin', 'agent'], 'Issue e-ticket'], ['ticketed', 'completed', ['admin', 'agent'], 'Mark as flown']],
  hotels: [['pending', 'confirmed', ['partner', 'admin'], 'Accept booking'], ['pending', 'rejected', ['partner', 'admin'], 'Decline'], ['confirmed', 'checked_in', ['partner', 'admin'], 'Check guest in'], ['checked_in', 'completed', ['partner', 'admin'], 'Check guest out']],
  food: [['placed', 'accepted', ['partner', 'admin'], 'Accept order'], ['placed', 'rejected', ['partner', 'admin'], 'Decline'], ['accepted', 'preparing', ['partner', 'admin'], 'Start cooking'], ['preparing', 'ready', ['partner', 'admin'], 'Ready for pickup'], ['ready', 'picked_up', ['driver', 'admin'], 'Picked up food'], ['picked_up', 'delivered', ['driver', 'admin'], 'Delivered']],
  rides: [['accepted', 'arrived', ['driver', 'admin'], 'I have arrived'], ['arrived', 'on_trip', ['driver', 'admin'], 'Start trip'], ['on_trip', 'completed', ['driver', 'admin'], 'End trip']],
  catering: [['booked', 'confirmed', ['partner', 'admin'], 'Confirm event'], ['booked', 'rejected', ['partner', 'admin'], 'Decline'], ['confirmed', 'tasting', ['partner', 'admin'], 'Tasting done'], ['tasting', 'completed', ['partner', 'admin'], 'Event delivered']],
  rentals: [['booked', 'confirmed', ['partner', 'admin'], 'Confirm vehicle'], ['booked', 'rejected', ['partner', 'admin'], 'Decline'], ['confirmed', 'handed_over', ['partner', 'admin'], 'Hand over keys'], ['handed_over', 'returned', ['partner', 'admin'], 'Vehicle returned']],
  delivery: [['accepted', 'picked_up', ['driver', 'admin'], 'Parcel collected'], ['picked_up', 'delivered', ['driver', 'admin'], 'Delivered']]
};
const SERVICE_PARTNER = { hotels: 'hotel', food: 'restaurant', catering: 'caterer', rentals: 'rental' };

const DEFAULT_SETTINGS = {
  commission: { flights: 0, hotels: 0.15, food: 0.18, rides: 0.11, catering: 0.10, rentals: 0.15, delivery: 0.15 },
  fees: { flight_service: 1500, food_delivery: 150, food_service: 60, cod_fee: 100, cancel_credit: 200, driver_food_pay: 250, late_credit: 150 },
  pass_price: 549,
  usd_rate: 300,
  support_target_min: 3
};

module.exports = { AP, DEST, AIR, FLIGHT_ADDONS, RIDES, SIZES, SPEEDS, OCCASIONS, STYLES, DRIVER_DAY, CDW_DAY, FLOWS, FINAL, STATUS_LABEL, TRANS, SERVICE_PARTNER, DEFAULT_SETTINGS };

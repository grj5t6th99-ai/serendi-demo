// Demo data: sample Sri Lankan businesses, drivers and customers. All names and prices are fictional samples.
const { q, one } = require('./db');
const { DEFAULT_SETTINGS, AIR, AP, DEST, RIDES } = require('./catalog');
const RX = require('./rx');
const crypto = require('crypto');

const HOTELS = [
  ['Lagoon Breeze Villa', 'Negombo', 'sea', 18500, 4.6, '20 min from the airport', ['Pool', 'Free airport drop', 'Breakfast']],
  ['Hill Mist Bungalow', 'Ella', 'hill', 22000, 4.8, 'Tea estate views', ['Breakfast', 'Fireplace', 'Hiking guide']],
  ['Fort Courtyard House', 'Galle', 'fort', 31000, 4.7, 'Inside Galle Fort', ['Courtyard pool', 'Breakfast', 'Bicycles']],
  ['Lion Rock Eco Lodge', 'Sigiriya', 'rock', 26500, 4.5, 'View of the rock', ['Safari desk', 'Breakfast', 'Pool']],
  ['Marine Drive Suites', 'Colombo', 'city', 24000, 4.4, 'Business district', ['Gym', 'Meeting room', 'Free Wi-Fi']],
  ['Temple Lake Residence', 'Kandy', 'hill', 19500, 4.6, 'Walk to the lake', ['Breakfast', 'Free Wi-Fi', 'Parking']],
  ['Nilaveli Sands', 'Trincomalee', 'sea', 21000, 4.5, 'On the beach', ['Beachfront', 'Snorkel trips', 'Breakfast']],
  ['Nallur Garden Stay', 'Jaffna', 'garden', 12500, 4.7, 'Family-run homestay', ['Home-cooked dinner', 'Bicycles', 'Free Wi-Fi']]
];
const ROOMS = [['Standard double', 1], ['Deluxe with view', 1.35], ['Family room', 1.6]];
const RESTAURANTS = [
  ["Amma's Kitchen", 'Colombo', 'Wellawatte', 'Jaffna Tamil', '25–35 min', 4.8, true, 18, [['Jaffna crab curry', 2400], ['String hoppers (10) and sothi', 650], ['Mutton varai', 1450], ['Vadai (2)', 240]]],
  ['Kottu Lab', 'Colombo', 'Bambalapitiya', 'Kottu', '20–30 min', 4.6, false, 36, [['Chicken cheese kottu', 1650], ['Egg kottu', 1100], ['Dolphin kottu', 1900], ['Iced Milo', 450]]],
  ['Hoppers & Co', 'Colombo', 'Colombo 7', 'Hoppers', '25–40 min', 4.7, true, 44, [['Egg hopper', 220], ['Plain hoppers (4)', 480], ['Lunu miris', 150], ['Chicken curry', 1250]]],
  ['Pettah Biryani House', 'Colombo', 'Pettah', 'Biryani', '30–40 min', 4.5, false, 8, [['Chicken biryani', 1350], ['Mutton biryani', 1850], ['Watalappam', 380], ['Faluda', 520]]],
  ['Lamprais Lane', 'Colombo', 'Dehiwala', 'Burgher', '30–45 min', 4.7, true, 28, [['Classic lamprais', 1950], ['Breudher slice', 350], ['Love cake slice', 420], ['Ginger beer', 300]]],
  ['Rice & Curry Corner', 'Colombo', 'Nugegoda', 'Rice & curry', '20–30 min', 4.4, true, 95, [['Rice and curry, fish', 850], ['Rice and curry, vegetable', 650], ['Parippu and papadam', 350], ['Curd and treacle', 420]]]
];
const CATERERS = [
  ['Ceylon Feast Caterers', 'Colombo', 2450, 4.7, ['Service staff', 'Crockery and cutlery', 'Live hopper station']],
  ['Grand Kitchen Events', 'Colombo', 3100, 4.8, ['Staff and stewards', 'Buffet décor', 'Dessert table']],
  ['Nalan Catering', 'Colombo', 2200, 4.6, ['Tamil and Muslim menus', 'Halal kitchen', 'Staff included']]
];
const RENTALS = [
  ['Lanka Wheels', 'Negombo', 'BIA airport desk', 4.6, [['Suzuki Wagon R', 7500, 'Hatchback · 4 seats', false], ['Toyota Axio', 11000, 'Sedan · 4 seats', false], ['Toyota KDH', 18000, 'Van · 9 seats', false]]],
  ['Tuk Tuk Adventures', 'Colombo', 'Colombo 3', 4.7, [['Bajaj tuk-tuk', 4500, '3 seats · self-drive only', true]]]
];

const PHARMACIES = [
  ['City Care Pharmacy', 'Colombo', 'Colombo 03', 4.8, 'PH/WP/2024/0142', 'Open 24 hours', 1],
  ['Lanka Health Pharmacy', 'Colombo', 'Wellawatte', 4.6, 'PH/WP/2023/0877', '8 am to 10 pm', 0.96],
  ['Kandy Family Pharmacy', 'Kandy', 'Kandy', 4.7, 'PH/CP/2022/0310', '8 am to 9 pm', 0.93]
];
const PRODUCTS = [['Amlodipine 5 mg, 30 tablets', 360, true], ['Metformin 500 mg, 60 tablets', 480, true], ['Atorvastatin 20 mg, 30 tablets', 1050, true], ['Losartan 50 mg, 30 tablets', 690, true], ['Amoxicillin 500 mg, 15 capsules', 540, true], ['Salbutamol inhaler 100 mcg', 1250, true], ['Paracetamol 500 mg, 24 tablets', 120], ['Oral rehydration salts, 5 sachets', 250], ['Vitamin C 1000 mg, 20 tablets', 1450], ['Insect repellent lotion, 100 ml', 950], ['Antiseptic cream, 30 g', 480], ['Digital thermometer', 1850], ['Sunscreen SPF 50, 50 ml', 2400], ['Adult diapers, 10 pack', 2900]];
// Markets abroad (prices in each country's own currency). All names are fictional samples.
const ABROAD = {
  PK: { cur: 'PKR', fx: 300 / 280, phone: '+92300100',
    restaurants: [
      ['Lahori Karahi House', 'Lahore', 'Gulberg, Lahore', 'Karahi', '30–40 min', 4.7, true, 22, [['Chicken karahi, half', 1650], ['Mutton karahi, half', 2900], ['Garlic naan', 120], ['Sweet lassi', 250]]],
      ['Nihari Corner', 'Lahore', 'Anarkali, Lahore', 'Nihari and paye', '25–35 min', 4.6, true, 31, [['Beef nihari', 850], ['Paye', 900], ['Khamiri roti', 60], ['Kheer', 300]]],
      ['Karachi Biryani Point', 'Karachi', 'Saddar, Karachi', 'Biryani', '25–35 min', 4.5, false, 12, [['Chicken biryani', 550], ['Beef biryani', 650], ['Raita', 80], ['Zarda', 250]]],
      ['Lahore Chai Khana', 'Lahore', 'DHA, Lahore', 'Breakfast and chai', '15–25 min', 4.4, false, 52, [['Halwa puri', 450], ['Chana with kulcha', 350], ['Aloo paratha', 220], ['Doodh patti', 120]]],
      ['Burns Road Kebab Co', 'Karachi', 'Gulshan-e-Iqbal, Karachi', 'BBQ', '30–40 min', 4.5, false, 40, [['Chicken tikka', 550], ['Seekh kebab (4)', 700], ['Bun kebab', 250], ['Rabri', 300]]],
      ['Margalla Pulao House', 'Islamabad', 'Blue Area, Islamabad', 'Pulao kebab', '25–35 min', 4.6, true, 15, [['Pulao kebab, single', 650], ['Chapli kebab', 380], ['Shami kebab (2)', 260], ['Kheer', 220]]]
    ],
    hotels: [
      ['Walled City Haveli', 'Lahore', 'fort', 18000, 4.7, 'Old Lahore, near the Badshahi Mosque', ['Rooftop dining', 'Breakfast', 'Guided walk']],
      ['Gulberg Grand Suites', 'Lahore', 'city', 22000, 4.5, 'Near MM Alam Road', ['Breakfast', 'Free Wi-Fi', 'Parking']],
      ['Clifton Sea View Hotel', 'Karachi', 'sea', 26000, 4.4, 'Near Sea View beach', ['Sea view', 'Gym', 'Breakfast']],
      ['Margalla Hills Lodge', 'Islamabad', 'hill', 24000, 4.6, 'At the foot of the Margalla Hills', ['Breakfast', 'Hiking guide', 'Parking']]
    ],
    rentals: [
      ['Lahore Car Rentals', 'Lahore', 'Lahore airport (LHE)', 4.6, [['Suzuki Alto', 6000, 'Hatchback · 4 seats', false], ['Toyota Corolla', 11000, 'Sedan · 4 seats', false], ['Toyota Hiace', 18000, 'Van · 12 seats', false]]],
      ['Karachi Rent-a-Car', 'Karachi', 'Clifton, Karachi', 4.4, [['Suzuki Cultus', 7000, 'Hatchback · 4 seats', false], ['Honda Civic', 13000, 'Sedan · 4 seats', false]]],
      ['Capital Drive', 'Islamabad', 'Blue Area, Islamabad', 4.5, [['Honda City', 10000, 'Sedan · 4 seats', false], ['Toyota Fortuner', 22000, 'SUV · 7 seats', false]]]
    ],
    pharmacies: [['Shifa Care Pharmacy', 'Lahore', 'Model Town, Lahore', 4.7, 'DRAP L-2023-114', 'Open 24 hours'], ['Al-Noor Pharmacy', 'Karachi', 'Clifton, Karachi', 4.6, 'DRAP K-2022-208', '9 am to 11 pm'], ['Capital Care Pharmacy', 'Islamabad', 'F-7, Islamabad', 4.6, 'DRAP I-2024-031', '8 am to midnight']],
    products: [['Amlodipine 5 mg, 30 tablets', 450, true], ['Metformin 500 mg, 60 tablets', 380, true], ['Losartan 50 mg, 30 tablets', 620, true], ['Amoxicillin 500 mg, 15 capsules', 600, true], ['Paracetamol 500 mg, 20 tablets', 90], ['ORS sachets, pack of 10', 250], ['Vitamin C 1000 mg, 30 tablets', 850], ['Digital thermometer', 650], ['Baby diapers, 40 pack', 2400]],
    caterers: [['Shaadi Feast Caterers', 'Lahore', 2200, 4.8, ['Waiters', 'Live BBQ station', 'Tent and crockery']], ['Karachi Dawat Caterers', 'Karachi', 1900, 4.6, ['Waiters', 'Biryani in deg', 'Crockery']], ['Margalla Events Kitchen', 'Islamabad', 2600, 4.7, ['Service staff', 'Live tandoor', 'Dessert counter']]],
    drivers: [['+923001110001', 'Imran Ali', 'bike', 'LEB-4417', 31.5150, 74.3440, false], ['+923002220001', 'Usman Tariq', 'car', 'LEA-2290', 31.5230, 74.3520, true], ['+923002220002', 'Bilal Ahmed', 'bike', 'LEC-7781', 31.4880, 74.3300, true], ['+923002220003', 'Zeeshan Haider', 'tuk', 'LRR-1120', 31.5600, 74.3150, true], ['+923002220004', 'Faraz Khan', 'car', 'KHI-5532', 24.8150, 67.0350, true], ['+923002220005', 'Kamran Shah', 'bike', 'KHB-8873', 24.8600, 67.0300, true], ['+923002220006', 'Naveed Iqbal', 'tuk', 'KHR-3381', 24.9170, 67.0960, true], ['+923002220007', 'Hamza Raza', 'car', 'ICT-9921', 33.7120, 73.0610, true], ['+923002220008', 'Adeel Abbasi', 'bike', 'ICT-4410', 33.7210, 73.0560, true]] },
  BD: { cur: 'BDT', fx: 300 / 122, phone: '+88017100',
    restaurants: [
      ['Dhaka Kacchi Ghor', 'Dhaka', 'Dhanmondi, Dhaka', 'Kacchi biryani', '30–45 min', 4.7, true, 18, [['Kacchi biryani', 380], ['Morog polao', 320], ['Borhani', 80], ['Firni', 90]]],
      ['Bhorta Bari', 'Dhaka', 'Gulshan, Dhaka', 'Bengali home food', '25–35 min', 4.6, true, 27, [['Rice with five bhortas', 260], ['Ilish fry', 650], ['Dal', 60], ['Mishti doi', 120]]],
      ['Old Dhaka Tehari Ghor', 'Dhaka', 'Motijheel, Dhaka', 'Old Dhaka', '30–40 min', 4.5, true, 9, [['Beef tehari', 220], ['Chicken roast', 250], ['Bakarkhani (4)', 60], ['Lassi', 80]]],
      ['Uttara Fuchka Corner', 'Dhaka', 'Uttara, Dhaka', 'Street food', '20–30 min', 4.4, false, 48, [['Fuchka (8)', 80], ['Chotpoti', 70], ['Chicken roll', 120], ['Borhani', 60]]],
      ['Mezban Bari', 'Chattogram', 'Agrabad, Chattogram', 'Chittagonian mezban', '30–45 min', 4.7, true, 24, [['Mezbani beef', 350], ['Kala bhuna', 380], ['Plain rice', 40], ['Doi', 90]]]
    ],
    hotels: [
      ['Gulshan Lake Residency', 'Dhaka', 'city', 9500, 4.5, 'Gulshan diplomatic area', ['Breakfast', 'Gym', 'Free Wi-Fi']],
      ['Banani Boutique Inn', 'Dhaka', 'garden', 7500, 4.4, 'Walk to Banani cafés', ['Breakfast', 'Free Wi-Fi', 'Airport pickup']],
      ['Agrabad Harbour Hotel', 'Chattogram', 'city', 8000, 4.3, 'Business district, near the port', ['Breakfast', 'Meeting room', 'Parking']],
      ["Cox's Bazar Sands Resort", "Cox's Bazar", 'sea', 12000, 4.6, 'On the beach', ['Beachfront', 'Pool', 'Breakfast']]
    ],
    rentals: [
      ['Dhaka Car Hire', 'Dhaka', 'Dhaka airport (DAC)', 4.5, [['Toyota Axio', 4500, 'Sedan · 4 seats', false], ['Toyota Noah', 6500, 'Van · 7 seats', false], ['Toyota Hiace', 8000, 'Van · 11 seats', false]]],
      ['Port City Rentals', 'Chattogram', 'Agrabad, Chattogram', 4.4, [['Toyota Premio', 5000, 'Sedan · 4 seats', false], ['Toyota Noah', 7000, 'Van · 7 seats', false]]]
    ],
    pharmacies: [['Shastho Pharmacy', 'Dhaka', 'Mirpur, Dhaka', 4.6, 'DGDA DH-2022-0912', '8 am to midnight'], ['Gulshan Medicine Corner', 'Dhaka', 'Gulshan, Dhaka', 4.7, 'DGDA DH-2024-1120', 'Open 24 hours'], ['Port City Pharmacy', 'Chattogram', 'Agrabad, Chattogram', 4.5, 'DGDA CT-2023-0451', '9 am to 11 pm']],
    products: [['Amlodipine 5 mg, 30 tablets', 120, true], ['Metformin 500 mg, 60 tablets', 180, true], ['Losartan 50 mg, 30 tablets', 240, true], ['Amoxicillin 500 mg, 15 capsules', 210, true], ['Paracetamol 500 mg, 20 tablets', 40], ['ORS sachets, pack of 10', 60], ['Vitamin C 1000 mg, 30 tablets', 320], ['Digital thermometer', 350], ['Baby diapers, 40 pack', 1200]],
    caterers: [['Biye Bari Caterers', 'Dhaka', 950, 4.7, ['Waiters', 'Kacchi in deg', 'Decorated buffet']], ['Dhaka Royal Events', 'Dhaka', 1300, 4.8, ['Service staff', 'Stage décor', 'Dessert table']], ['Chatgaiya Mezban Caterers', 'Chattogram', 800, 4.6, ['Mezbani beef', 'Servers', 'Tent']]],
    drivers: [['+8801711100001', 'Rahim Uddin', 'bike', 'DHA-11-2231', 23.7950, 90.4100, true], ['+8801711100002', 'Sohel Rana', 'car', 'DHA-GA-4410', 23.7480, 90.3760, true], ['+8801711100003', 'Jamal Hossain', 'tuk', 'DHA-TH-7712', 23.8200, 90.3680, true], ['+8801711100004', 'Tanvir Ahmed', 'bike', 'DHA-HA-8890', 23.7930, 90.4060, true], ['+8801711100005', 'Mizanur Rahman', 'car', 'CTG-GA-1121', 22.3270, 91.8130, true], ['+8801711100006', 'Abul Kalam', 'tuk', 'CTG-TH-5512', 22.3300, 91.8100, true]] },
  IN: { cur: 'INR', fx: 300 / 88, phone: '+91940000',
    restaurants: [
      ['Malabar Meals', 'Kochi', 'MG Road, Kochi', 'Kerala', '25–35 min', 4.7, true, 33, [['Kerala meals', 180], ['Malabar chicken biryani', 260], ['Appam and stew', 160], ['Palada payasam', 70]]],
      ['Chennai Tiffin Centre', 'Chennai', 'T Nagar, Chennai', 'South Indian tiffin', '20–30 min', 4.6, true, 41, [['Masala dosa', 90], ['Idli and vada', 70], ['Filter coffee', 40], ['Chettinad chicken', 280]]],
      ['Mattancherry Biryani House', 'Kochi', 'Fort Kochi', 'Kochi biryani', '30–40 min', 4.6, true, 19, [['Mutton biryani', 320], ['Chicken 65', 220], ['Pathiri (3)', 60], ['Lime juice', 50]]],
      ['Kakkanad Seafood Shack', 'Kochi', 'Kakkanad, Kochi', 'Kerala seafood', '30–45 min', 4.5, true, 26, [['Karimeen pollichathu', 420], ['Prawn roast', 380], ['Fish curry meals', 220], ['Kerala parotta (2)', 50]]],
      ['Anna Nagar Chettinad Mess', 'Chennai', 'Anna Nagar, Chennai', 'Chettinad', '25–35 min', 4.6, true, 37, [['Chettinad chicken biryani', 260], ['Mutton chukka', 320], ['Kothu parotta', 180], ['Jigarthanda', 90]]],
      ['Adyar Veg Kitchen', 'Chennai', 'Adyar, Chennai', 'South Indian veg', '20–30 min', 4.5, false, 55, [['Mini meals', 150], ['Ghee roast dosa', 120], ['Pongal', 90], ['Filter coffee', 40]]]
    ],
    hotels: [
      ['Fort Kochi Heritage Bungalow', 'Kochi', 'fort', 6500, 4.7, 'Colonial house near the Chinese fishing nets', ['Breakfast', 'Bicycles', 'Free Wi-Fi']],
      ['Backwater Residency', 'Kochi', 'sea', 5200, 4.4, 'Backwater view, near MG Road', ['Breakfast', 'Gym', 'Parking']],
      ['Munnar Tea Hills Resort', 'Munnar', 'hill', 7800, 4.8, 'Tea estate views, 4 hours from Kochi', ['Breakfast', 'Plantation walk', 'Bonfire']],
      ['T Nagar Business Inn', 'Chennai', 'city', 4200, 4.3, 'Shopping district', ['Free Wi-Fi', 'Breakfast', 'Meeting room']],
      ['Besant Nagar Beach Stay', 'Chennai', 'sea', 5800, 4.5, 'Near the beach', ['Breakfast', 'Rooftop', 'Free Wi-Fi']]
    ],
    rentals: [
      ['Kerala Self Drive', 'Kochi', 'Kochi airport (COK)', 4.6, [['Maruti Swift', 1800, 'Hatchback · 4 seats', false], ['Toyota Innova Crysta', 4500, 'MPV · 7 seats', false], ['Tempo Traveller', 6500, 'Van · 12 seats', false]]],
      ['Chennai Cars and Cabs', 'Chennai', 'Chennai airport (MAA)', 4.5, [['Hyundai Verna', 2600, 'Sedan · 4 seats', false], ['Mahindra XUV700', 4200, 'SUV · 7 seats', false]]]
    ],
    pharmacies: [['Kerala MediCare', 'Kochi', 'Edappally, Kochi', 4.7, 'KL-ERN 20B-4411', '8 am to 11 pm'], ['Fort Kochi Pharmacy', 'Kochi', 'Fort Kochi', 4.5, 'KL-ERN 20B-5120', '9 am to 10 pm'], ['Chennai Health Pharmacy', 'Chennai', 'T Nagar, Chennai', 4.6, 'TN-CHN 20B-7781', 'Open 24 hours']],
    products: [['Amlodipine 5 mg, 30 tablets', 45, true], ['Metformin 500 mg, 60 tablets', 60, true], ['Losartan 50 mg, 30 tablets', 95, true], ['Amoxicillin 500 mg, 15 capsules', 110, true], ['Paracetamol 500 mg, 15 tablets', 30], ['ORS sachets, pack of 10', 50], ['Vitamin C 1000 mg, 30 tablets', 220], ['Digital thermometer', 250], ['Baby diapers, 40 pack', 900]],
    caterers: [['Kalyana Sadya Caterers', 'Kochi', 450, 4.8, ['Banana-leaf sadya', 'Servers', 'Payasam counter']], ['Chennai Kalyana Virundhu', 'Chennai', 550, 4.7, ['Banana-leaf feast', 'Servers', 'Sweet counter']], ['Kochi Grand Events', 'Kochi', 700, 4.6, ['North and South Indian menus', 'Service staff', 'Live counters']]],
    drivers: [['+919400100001', 'Arun Nair', 'car', 'KL-07-CD-4521', 9.9720, 76.2900, true], ['+919400100002', 'Vishnu Menon', 'tuk', 'KL-07-AU-2231', 10.0250, 76.3050, true], ['+919400100003', 'Anoop Thomas', 'bike', 'KL-07-BX-7781', 9.9650, 76.2450, true], ['+919400100004', 'Karthik Raman', 'car', 'TN-09-CA-1190', 13.0420, 80.2350, true], ['+919400100005', 'Senthil Kumar', 'tuk', 'TN-09-AU-5521', 13.0850, 80.2100, true], ['+919400100006', 'Prakash Iyer', 'bike', 'TN-07-BZ-3310', 13.0020, 80.2560, true], ['+919400100007', 'Joseph Varghese', 'van', 'KL-07-TV-8811', 9.9700, 76.2850, true]] }
};

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd() * a.length)];

async function run() {
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) await q('INSERT INTO settings(key,value) VALUES($1,$2) ON CONFLICT (key) DO NOTHING', [k, JSON.stringify(v)]);

  const partnerIds = { hotel: [], restaurant: [], caterer: [], rental: [] };
  let pn = 1;
  const addPartnerUser = async (pid, name) => q('INSERT INTO users(phone,name,role,partner_id) VALUES($1,$2,$3,$4)', ['+9477100' + String(pn++).padStart(4, '0'), name, 'partner', pid]);

  let s = 0;
  for (const [n, city, sc, p, r, tag, am] of HOTELS) {
    const pr = await one('INSERT INTO partners(type,name,city,area,rating,meta) VALUES($1,$2,$3,$4,$5,$6) RETURNING id', ['hotel', n, city, city, r, { sc, tag, am }]);
    partnerIds.hotel.push(pr.id);
    for (const [rn, m] of ROOMS) await q('INSERT INTO items(partner_id,kind,name,price,sort,meta) VALUES($1,$2,$3,$4,$5,$6)', [pr.id, 'room', rn, Math.round(p * m / 100) * 100, s++, { note: 'Free cancellation until 48 hours before' }]);
    await addPartnerUser(pr.id, n + ' front desk');
  }
  for (const [n, city, area, cu, t, r, local, h, menu] of RESTAURANTS) {
    const pr = await one('INSERT INTO partners(type,name,city,area,rating,meta) VALUES($1,$2,$3,$4,$5,$6) RETURNING id', ['restaurant', n, city, area, r, { cu, t, local, h }]);
    partnerIds.restaurant.push(pr.id);
    for (const [mn, mp] of menu) await q('INSERT INTO items(partner_id,kind,name,price,sort) VALUES($1,$2,$3,$4,$5)', [pr.id, 'menu', mn, mp, s++]);
    await addPartnerUser(pr.id, n + ' manager');
  }
  for (const [n, city, pp, r, inc] of CATERERS) {
    const pr = await one('INSERT INTO partners(type,name,city,area,rating,meta) VALUES($1,$2,$3,$4,$5,$6) RETURNING id', ['caterer', n, city, city, r, { inc }]);
    partnerIds.caterer.push(pr.id);
    await q('INSERT INTO items(partner_id,kind,name,price,sort,meta) VALUES($1,$2,$3,$4,$5,$6)', [pr.id, 'package', 'Standard menu, per plate', pp, s++, { inc }]);
    await addPartnerUser(pr.id, n + ' events team');
  }
  for (const [n, city, area, r, vs] of RENTALS) {
    const pr = await one('INSERT INTO partners(type,name,city,area,rating,meta) VALUES($1,$2,$3,$4,$5,$6) RETURNING id', ['rental', n, city, area, r, {}]);
    partnerIds.rental.push(pr.id);
    for (const [vn, vp, k, self] of vs) await q('INSERT INTO items(partner_id,kind,name,price,sort,meta) VALUES($1,$2,$3,$4,$5,$6)', [pr.id, 'vehicle', vn, vp, s++, { k, self }]);
    await addPartnerUser(pr.id, n + ' counter');
  }

  for (const [n, city, area, r, lic, hours, m] of PHARMACIES) {
    const pr = await one('INSERT INTO partners(type,name,city,area,rating,meta) VALUES($1,$2,$3,$4,$5,$6) RETURNING id', ['pharmacy', n, city, area, r, { licence: 'NMRA ' + lic, hours, pharmacist: 'Registered pharmacist on duty' }]);
    for (const [pn2, pp, rxq] of PRODUCTS) await q('INSERT INTO items(partner_id,kind,name,price,sort,meta) VALUES($1,$2,$3,$4,$5,$6)', [pr.id, 'product', pn2, Math.round(pp * m / 10) * 10, s++, { rx_required: !!rxq }]);
    await addPartnerUser(pr.id, n + ' pharmacist');
  }
  const nimal = await one("INSERT INTO users(phone,name,role,wallet,points,pass) VALUES('+94770000001','Nimal Perera','customer',18500,2340,false) RETURNING id");
  const sarah = await one("INSERT INTO users(phone,name,role,wallet,points) VALUES('+447700900123','Sarah Collins','customer',0,0) RETURNING id");
  const extra = [];
  for (const [ph, nm] of [['+94770000002', 'Dilani Fernando'], ['+94770000003', 'Mohamed Rizan'], ['+94770000004', 'Tharshan Kumar'], ['+94770000005', 'Kavindi Jayasinghe']]) extra.push((await one('INSERT INTO users(phone,name,role,wallet,points) VALUES($1,$2,$3,5000,800) RETURNING id', [ph, nm, 'customer'])).id);
  const drivers = [];
  for (const [ph, nm, v, pl, la, ln, hrs] of [['+94772000001', 'Ruwan Perera', 'car', 'CAB-4521', 6.9050, 79.8560, 2.5], ['+94772000002', 'Kasun Silva', 'bike', 'BCD-2231', 6.8800, 79.8590, 3], ['+94772000003', 'Fathima Rizwan', 'tuk', 'QA-7781', 6.9180, 79.8700, 1.5], ['+94772000004', 'Suresh Rajan', 'van', 'PE-3390', 6.8700, 79.8880, 4]]) {
    const d = await one('INSERT INTO users(phone,name,role,vehicle,plate,lat,lng,loc_at) VALUES($1,$2,$3,$4,$5,$6,$7,now()) RETURNING id', [ph, nm, 'driver', v, pl, la, ln]); drivers.push(d.id);
    await q("INSERT INTO driver_shifts(driver_id,started_at,ended_at) VALUES($1, now() - make_interval(mins => $2), now() - interval '20 minutes')", [d.id, Math.round(hrs * 60) + 20]);
  }
  // Simulated drivers that keep the fleet map busy. They move around Colombo and complete jobs the admin assigns them.
  for (const [ph, nm, v, pl, la, ln, hrs] of [['+94773000001', 'Nuwan Bandara', 'tuk', 'WP-QB-4410', 6.9120, 79.8530, 6.2], ['+94773000002', 'Ishara Madushan', 'car', 'CAD-1190', 6.8920, 79.8600, 3.4], ['+94773000003', 'Rizwan Hameed', 'car', 'CBA-7720', 6.9300, 79.8480, 11.3], ['+94773000004', 'Pradeep Kumara', 'tuk', 'WP-QD-2281', 6.8720, 79.8880, 8.1], ['+94773000005', 'Sanjeewa Silva', 'van', 'PH-5521', 6.9100, 79.8950, 2.1], ['+94773000006', 'Anushka Peris', 'bike', 'BHK-3301', 6.8740, 79.8610, 5.5], ['+94773000007', 'Kumaran Selvam', 'car', 'CBE-6610', 6.8510, 79.8660, 9.6], ['+94773000008', 'Chamara Jayasuriya', 'bike', 'BJD-9012', 6.9150, 79.8770, 1.2], ['+94773000009', 'Dilshan Fernando', 'car', 'CAF-3388', 7.1750, 79.8800, 4.7]]) {
    const d = await one('INSERT INTO users(phone,name,role,vehicle,plate,lat,lng,loc_at,online,sim) VALUES($1,$2,$3,$4,$5,$6,$7,now(),true,true) RETURNING id', [ph, nm, 'driver', v, pl, la, ln]); drivers.push(d.id);
    await q('INSERT INTO driver_shifts(driver_id,started_at) VALUES($1, now() - make_interval(mins => $2))', [d.id, Math.round(hrs * 60)]);
  }
  await q("INSERT INTO users(phone,name,role) VALUES('+94770000900','Operations Admin','admin'),('+94770000901','GTZ Travel Desk','agent')");

  // Markets abroad: partners, drivers, and a customer in Doha who orders for his family in Lahore.
  const abroadIds = {};
  for (const [cc, A] of Object.entries(ABROAD)) {
    let k = 1; const pu = async (pid, name) => q('INSERT INTO users(phone,name,role,partner_id,country) VALUES($1,$2,$3,$4,$5)', [A.phone + String(k++).padStart(4, '0'), name, 'partner', pid, cc]);
    const ids = abroadIds[cc] = { restaurant: [], pharmacy: [], drivers: [] };
    for (const [n, city, area, cu, t, r, local, h, menu] of A.restaurants) {
      const pr = await one('INSERT INTO partners(type,name,city,area,rating,meta,country) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id', ['restaurant', n, city, area, r, { cu, t, local, h }, cc]); ids.restaurant.push(pr.id);
      for (const [mn, mp] of menu) await q('INSERT INTO items(partner_id,kind,name,price,sort) VALUES($1,$2,$3,$4,$5)', [pr.id, 'menu', mn, mp, s++]);
      await pu(pr.id, n + ' manager');
    }
    for (const [n, city, area, r, lic, hours] of A.pharmacies) {
      const pr = await one('INSERT INTO partners(type,name,city,area,rating,meta,country) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id', ['pharmacy', n, city, area, r, { licence: lic, hours, pharmacist: 'Registered pharmacist on duty' }, cc]); ids.pharmacy.push(pr.id);
      for (const [pn2, pp, rxq] of A.products) await q('INSERT INTO items(partner_id,kind,name,price,sort,meta) VALUES($1,$2,$3,$4,$5,$6)', [pr.id, 'product', pn2, pp, s++, { rx_required: !!rxq }]);
      await pu(pr.id, n + ' pharmacist');
    }
    const rd = cc === 'PK' ? 100 : 50;
    for (const [n, city, sc, p, r, tag, am] of A.hotels || []) {
      const pr = await one('INSERT INTO partners(type,name,city,area,rating,meta,country) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id', ['hotel', n, city, city, r, { sc, tag, am }, cc]); (ids.hotel = ids.hotel || []).push(pr.id);
      for (const [rn, m] of ROOMS) await q('INSERT INTO items(partner_id,kind,name,price,sort,meta) VALUES($1,$2,$3,$4,$5,$6)', [pr.id, 'room', rn, Math.round(p * m / rd) * rd, s++, { note: 'Free cancellation until 48 hours before' }]);
      await pu(pr.id, n + ' front desk');
    }
    for (const [n, city, area, r, vs] of A.rentals || []) {
      const pr = await one('INSERT INTO partners(type,name,city,area,rating,meta,country) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id', ['rental', n, city, area, r, {}, cc]); (ids.rental = ids.rental || []).push(pr.id);
      for (const [vn, vp, k, self] of vs) await q('INSERT INTO items(partner_id,kind,name,price,sort,meta) VALUES($1,$2,$3,$4,$5,$6)', [pr.id, 'vehicle', vn, vp, s++, { k, self }]);
      await pu(pr.id, n + ' counter');
    }
    for (const [n, city, pp, r, inc] of A.caterers) {
      const pr = await one('INSERT INTO partners(type,name,city,area,rating,meta,country) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id', ['caterer', n, city, city, r, { inc }, cc]);
      await q('INSERT INTO items(partner_id,kind,name,price,sort,meta) VALUES($1,$2,$3,$4,$5,$6)', [pr.id, 'package', 'Standard menu, per plate', pp, s++, { inc }]);
      await pu(pr.id, n + ' events team');
    }
    for (const [ph, nm, v, pl, la, ln, sim] of A.drivers) {
      const d = await one('INSERT INTO users(phone,name,role,vehicle,plate,lat,lng,loc_at,online,sim,country) VALUES($1,$2,$3,$4,$5,$6,$7,now(),$8,$8,$9) RETURNING id', [ph, nm, 'driver', v, pl, la, ln, sim, cc]); ids.drivers.push(d.id);
      if (sim) await q('INSERT INTO driver_shifts(driver_id,started_at) VALUES($1, now() - make_interval(mins => $2))', [d.id, 60 + Math.floor(rnd() * 300)]);
      else await q("INSERT INTO driver_shifts(driver_id,started_at,ended_at) VALUES($1, now() - interval '3 hours', now() - interval '30 minutes')", [d.id]);
    }
  }
  const locals = {};
  for (const [cc, ph, nm] of [['PK', '+923331234567', 'Ayesha Khan'], ['BD', '+8801812345678', 'Nusrat Jahan'], ['IN', '+919847012345', 'Priya Menon']]) locals[cc] = (await one('INSERT INTO users(phone,name,role,wallet,points,country) VALUES($1,$2,$3,0,300,$4) RETURNING id', [ph, nm, 'customer', cc])).id;
  const asif = await one("INSERT INTO users(phone,name,role,wallet,points,country,lang) VALUES('+97455500101','Asif Mahmood','customer',0,640,'QA','en') RETURNING id");
  await q("INSERT INTO family(customer_id,name,relation,address,country,phone) VALUES($1,'Shahnaz Begum','Mother','Model Town, Lahore, House 42','PK','+923004561122'),($1,'Bilal Mahmood','Brother','Clifton, Karachi, Block 5','PK','+923217788990'),($1,'Asif Mahmood','Me','West Bay, Doha','PK',NULL)", [asif.id]);


  // History so the dashboards are not empty: completed orders over the last 14 days.
  const customers = [nimal.id, sarah.id, ...extra];
  const settings = DEFAULT_SETTINGS;
  const mk = async (o, daysAgo) => {
    const created = new Date(Date.now() - daysAgo * 864e5 - Math.floor(rnd() * 8) * 36e5);
    const shop = ['food', 'pharmacy'].includes(o.service), ride = ['rides', 'delivery'].includes(o.service);
    const profit = ride ? o.amount - (o.driver_pay || 0) : shop ? (o.commission || 0) + (o.fee || 0) - (o.driver_pay || 0) : (o.commission || 0);
    const cc = o.country || 'LK'; const cur = cc === 'LK' ? 'LKR' : ABROAD[cc].cur; const fx = cc === 'LK' ? 1 : ABROAD[cc].fx;
    const row = await one(`INSERT INTO orders(service,customer_id,partner_id,driver_id,status,title,sub,amount,commission,driver_pay,pay_method,paid,details,created_at,updated_at,profit,country,currency,fx,pay_currency,pay_amount)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true,$12,$13,$13,$14,$15,$16,$17,$18,$19) RETURNING id`, [o.service, o.customer, o.partner || null, o.driver || null, o.status, o.title, o.sub, o.amount, o.commission || 0, o.driver_pay || 0, o.pay || 'card', o.details || {}, created, profit, cc, cur, fx, o.pay_currency || cur, o.pay_amount ?? o.amount]);
    await q('UPDATE orders SET ref=$1 WHERE id=$2', ['SR' + (482000 + row.id), row.id]);
    await q('INSERT INTO order_events(order_id,status,note,actor,created_at) VALUES($1,$2,$3,$4,$5)', [row.id, o.status, 'Imported history', 'system', created]);
  };
  const menus = await q("SELECT i.*, p.name AS pname FROM items i JOIN partners p ON p.id=i.partner_id WHERE i.kind='menu'");
  const rooms = await q("SELECT i.*, p.name AS pname, p.city FROM items i JOIN partners p ON p.id=i.partner_id WHERE i.kind='room'");
  const prods = await q("SELECT i.*, p.name AS pname FROM items i JOIN partners p ON p.id=i.partner_id WHERE i.kind='product' AND NOT COALESCE((i.meta->>'rx_required')::boolean, false)");
  for (let d = 14; d >= 1; d--) {
    const n = 3 + Math.floor(rnd() * 5);
    for (let k = 0; k < n; k++) {
      const c = pick(customers); const svc = pick(['food', 'food', 'food', 'rides', 'rides', 'rides', 'delivery', 'hotels', 'flights', 'rentals', 'pharmacy', 'pharmacy']);
      if (svc === 'food') { const m = pick(menus); const fee = pick([160, 190, 220, 250, 310]); const amt = Number(m.price) * 2 + fee + 60; await mk({ service: 'food', customer: c, partner: m.partner_id, driver: pick(drivers), status: 'delivered', title: m.pname, sub: '2 × ' + m.name, amount: amt, commission: Math.round(Number(m.price) * 2 * settings.commission.food) + 60, fee, driver_pay: Math.max(150, Math.round(fee * 0.85 / 10) * 10), details: { fee_delivery: fee } }, d); }
      if (svc === 'rides') { const r = pick(RIDES); await mk({ service: 'rides', customer: c, driver: pick(drivers), status: 'completed', title: r.n + ' ride', sub: 'Colombo 03 → ' + pick(['Nugegoda', 'Rajagiriya', 'Mount Lavinia', 'Fort Railway Station', 'BIA Airport']), amount: r.p, commission: Math.round(r.p * settings.commission.rides), driver_pay: Math.round(r.p * (1 - settings.commission.rides)), pay: pick(['card', 'cash', 'wallet']) }, d); }
      if (svc === 'delivery') { const amt = pick([570, 700, 1000, 1400]); await mk({ service: 'delivery', customer: c, driver: pick(drivers), status: 'delivered', title: 'Parcel to ' + pick(['Kandy', 'Galle', 'Kurunegala', 'Negombo']), sub: 'Small, up to 5 kg · Same day', amount: amt, commission: Math.round(amt * 0.15), driver_pay: Math.round(amt * 0.85) }, d); }
      if (svc === 'hotels') { const r = pick(rooms); const amt = Number(r.price) * 2; await mk({ service: 'hotels', customer: c, partner: r.partner_id, status: 'completed', title: r.pname + ', ' + r.city, sub: r.name + ' · 2 nights', amount: amt, commission: Math.round(amt * settings.commission.hotels) }, d); }
      if (svc === 'flights') { const a = pick(AIR); const to = pick(Object.keys(DEST)); const amt = Math.round(DEST[to].p * a.m) + settings.fees.flight_service; await mk({ service: 'flights', customer: c, status: 'completed', title: `CMB → ${to}, ${a.n}`, sub: '1 traveller', amount: amt, commission: settings.fees.flight_service }, d); }
      if (svc === 'pharmacy') { const pr = pick(prods); const sub = Number(pr.price) * 2; const fee = pick([160, 190, 220, 250]); const small = sub < 1500 ? 100 : 0; const amt = sub + fee + small; await mk({ service: 'pharmacy', customer: c, partner: pr.partner_id, driver: pick(drivers), status: 'delivered', title: pr.pname, sub: '2 × ' + pr.name, amount: amt, commission: Math.round(sub * 0.08), fee: fee + small, driver_pay: Math.max(150, Math.round(fee * 0.85 / 10) * 10), details: { fee_delivery: fee, fee_small: small } }, d); }
      if (svc === 'rentals') { await mk({ service: 'rentals', customer: c, partner: partnerIds.rental[0], status: 'returned', title: 'Toyota Axio with driver', sub: '3 days · BIA', amount: (11000 + 4500) * 3, commission: Math.round((11000 + 4500) * 3 * 0.15) }, d); }
    }
  }
  // Order history abroad, in local currency. Some Lahore orders were paid from Doha.
  for (let d = 12; d >= 1; d -= 1) {
    for (const [cc, A] of Object.entries(ABROAD)) {
      if (rnd() < (cc === 'PK' ? 0.15 : 0.45)) continue;
      const ids = abroadIds[cc]; const rest = await one("SELECT p.id, p.name, i.name AS item, i.price FROM partners p JOIN items i ON i.partner_id=p.id WHERE p.id=$1 ORDER BY i.sort LIMIT 1", [pick(ids.restaurant)]);
      const fee = cc === 'IN' ? 40 : cc === 'BD' ? 60 : 150; const amt = Number(rest.price) * 2 + fee;
      const fromAbroad = cc === 'PK' && rnd() < 0.6;
      await mk({ country: cc, service: 'food', customer: fromAbroad ? asif.id : locals[cc], partner: rest.id, driver: pick(ids.drivers), status: 'delivered', title: rest.name, sub: '2 × ' + rest.item, amount: amt, commission: Math.round(Number(rest.price) * 2 * 0.18), fee, driver_pay: Math.round(fee * 0.85), pay: fromAbroad ? 'abroad' : pick(A.cur === 'PKR' ? ['jazzcash', 'easypaisa', 'cash'] : A.cur === 'BDT' ? ['bkash', 'nagad', 'cash'] : ['upi', 'cash']), pay_currency: fromAbroad ? 'QAR' : null, pay_amount: fromAbroad ? +(amt * 3.64 / 280).toFixed(2) : null, details: { fee_delivery: fee, recipient: fromAbroad ? { name: 'Shahnaz Begum', relation: 'Mother' } : null } }, d);
      if (rnd() < 0.5) { const r = pick(RIDES); const amt = Math.round(r.p / A.fx / 10) * 10; await mk({ country: cc, service: 'rides', customer: fromAbroad ? asif.id : locals[cc], driver: pick(ids.drivers), status: 'completed', title: r.n + ' ride', sub: 'City ride', amount: amt, commission: Math.round(amt * 0.11), driver_pay: Math.round(amt * 0.89), pay: 'cash' }, d); }
      if (ids.hotel && rnd() < 0.2) { const rm = await one("SELECT p.id, p.name, p.city, i.name AS room, i.price FROM partners p JOIN items i ON i.partner_id=p.id WHERE p.id=$1 ORDER BY i.sort LIMIT 1", [pick(ids.hotel)]); const amt = Number(rm.price) * 2; await mk({ country: cc, service: 'hotels', customer: locals[cc], partner: rm.id, status: 'completed', title: rm.name + ', ' + rm.city, sub: rm.room + ' · 2 nights', amount: amt, commission: Math.round(amt * 0.15), pay: 'card', details: { nights: 2, room: rm.room } }, d); }
    }
  }
  // Nimal's upcoming trip, matching the customer app home screen.
  const hill = rooms.find(r => r.pname === 'Hill Mist Bungalow');
  await mk({ service: 'hotels', customer: nimal.id, partner: hill.partner_id, status: 'confirmed', title: 'Hill Mist Bungalow, Ella', sub: 'Standard double · 13 to 15 Dec · 2 nights', amount: 44000, commission: 6600, details: { in: '2026-12-13', out: '2026-12-15', room: 'Standard double' } }, 0);
  await mk({ service: 'rentals', customer: nimal.id, partner: partnerIds.rental[0], status: 'confirmed', title: 'Toyota Axio with driver', sub: '13 to 15 Dec · Kandy pickup', amount: 46500, commission: 6975, details: { mode: 'driver', from: '2026-12-13', to: '2026-12-15' } }, 0);
  await q("INSERT INTO wallet_tx(user_id,amount,kind,note) VALUES($1,20000,'topup','LankaQR top-up'),($1,-1500,'payment','Kottu Lab order')", [nimal.id]);
  const mum = await one("INSERT INTO family(customer_id,name,relation,address) VALUES($1,'Kusum Perera','Mother','Kandy, Peradeniya Road') RETURNING id", [nimal.id]);
  await q("INSERT INTO family(customer_id,name,relation,address) VALUES($1,'Nimal Perera','Me','Colombo 03, Galle Road')", [nimal.id]);
  const today = new Date().toISOString().slice(0, 10); const rxDate = new Date(Date.now() - 25 * 864e5).toISOString().slice(0, 10);
  const svg = Buffer.from(RX.svgPrescription('Kusum Perera', rxDate));
  const reading = { is_prescription: true, legible: true, prescriber_name: 'Dr. A. M. Senanayake', prescriber_reg_no: '23456', clinic: 'Lakeside Medical Centre', date: rxDate, patient_name: 'Kusum Perera', patient_age: null, signature_or_stamp: true, signs_of_alteration: false, medicines: [{ name: 'Losartan', strength: '50 mg', dose: '1 tablet daily', duration: '30 days', quantity: '30' }, { name: 'Atorvastatin', strength: '10 mg', dose: '1 tablet at night', duration: '30 days', quantity: '30' }] };
  const ev = RX.evaluate(reading, { today, patient: 'Kusum Perera', validDays: 30 });
  const rx = await one('INSERT INTO prescriptions(customer_id,family_id,patient,mime,file,hash,verdict,reason,checks,reading,source,created_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11, now() - interval \'24 days\') RETURNING id', [nimal.id, mum.id, 'Kusum Perera', 'image/svg+xml', svg, crypto.createHash('sha256').update(svg).digest('hex'), ev.verdict, ev.reason, JSON.stringify(ev.checks), reading, 'demo history']);
  await q("INSERT INTO reminders(customer_id,title,due_on,prescription_id) VALUES($1,'Amma''s blood pressure tablets (Losartan, Atorvastatin)', (now() + interval '3 days')::date, $2)", [nimal.id, rx.id]);
  await q("INSERT INTO support(customer_id,from_role,author,body,created_at) VALUES($1,'customer','Nimal Perera','Can I change my Ella check-in to 2pm?', now() - interval '2 days'),($1,'admin','Serendi support','Done. The bungalow has noted a 2pm check-in for you.', now() - interval '2 days' + interval '2 minutes')", [nimal.id]);
}

module.exports = { run };

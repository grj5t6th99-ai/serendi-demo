# Serendi by Global Travel Zone: live demo

One back end, one database and four apps for the Serendi super app: flights, hotels, food, rides, catering, vehicle rentals, parcel delivery and pharmacy in Sri Lanka, with Pakistan, Bangladesh and India switched on for the demo. Orders placed in the customer app reach the partner, driver and admin apps in real time.

| App | URL | Who uses it |
| --- | --- | --- |
| Demo guide | `/` | Demo script and every demo login |
| Customer app | `/customer/` | Travellers and locals. English, Sinhala, Tamil, Urdu, Bengali, Hindi. Local currency or USD |
| Partner app | `/partner/` | Hotels, restaurants, caterers, rental firms, pharmacies |
| Driver app | `/driver/` | Taxi drivers and delivery riders. Languages of the driver's country |
| Admin console | `/admin/` | Operations team and travel desk agents |

Sign-in code for every number in the demo: **123456**. Each sign-in screen also has one-tap demo accounts.

## What works

- **All 8 services book for real**: prices come from the server, payments by card, LankaQR, wallet or cash (simulated), points earned on every order.
- **Live order flow**: food goes restaurant → rider → customer; rides go driver → customer; hotel, catering and rental bookings wait for the partner to confirm; flights wait for the travel desk to issue the e-ticket.
- **Serendi Promise built in**: locked ride fares; a Rs 200 credit and priority rematch when a driver cancels; a credit when food takes over 45 minutes; an all-in price before ordering; support chat answered from the admin console.
- **Rentals follow Sri Lankan rules**: self-drive needs a licence, an International Driving Permit and an AA Ceylon permit uploaded before payment.
- **Partner tools**: accept or decline orders, move them through each step, change prices, mark items sold out, open or close the restaurant, see earnings and commission.
- **Driver tools**: go online, see and accept jobs, move each job to done, cancel (which triggers the Promise), see earnings.
- **Pharmacy with prescription checking**: the customer uploads a prescription photo or PDF for themselves or a family member. It is read automatically and checked eight ways (is it a prescription, readable, doctor and SLMC number, dated within 30 days, patient name, signature or stamp, no controlled medicines such as tramadol or diazepam, no signs of editing, not already dispensed) and marked Valid, Needs pharmacist review, or Not accepted. Rejected prescriptions cannot be sent. The customer picks up to 5 licensed pharmacies; each gets an instant alert, views the prescription with the check results, and sends a price or declines. The customer compares prices and pays for one; the rider checks the original prescription at the door. Each pharmacy marks which of its products need a prescription (a switch per product). Customers can put any product in the basket; if it holds a prescription-only medicine, checkout asks them to attach a prescription (an earlier one or a new upload) and checks that every marked medicine is on it. Everything else orders straight away, and the pharmacist confirms the prescription before packing. Refill reminders appear on the home screen. The automatic check is a first screen only: a registered pharmacist always makes the final decision.
- **Fleet Control Room** (Admin → Fleet map): every driver on a live map, coloured by status; waiting ride, parcel and food requests as red pins; the three nearest free drivers for each request with distance, arrival time and vehicle match, and one-tap Assign; hours online today, trips and earnings per driver; a rest warning after 10 hours online. Simulated demo drivers move around Colombo, Lahore, Karachi, Dhaka and Kochi and complete the jobs you assign them.
- **Driver location and hours**: the driver app sends its position every few seconds (phone GPS, or a demo position in Colombo), tracks online hours per day, warns after 10 hours, and alerts the driver when operations assigns a job.
- **Ride fares like PickMe and Uber**: base fare + per km × road distance + per minute × trip time, never below a minimum, per vehicle (Tuk, Flex, Car, Van), times a busy-time multiplier with a cap. Kollupitiya to Bambalapitiya is about Rs 620 by car and Rs 400 by tuk. The rides screen shows every vehicle's price for the route before booking, and the price is locked. All rates are editable in Admin → Settings → Ride fares. Airport rides with flights use the same Car or Van fare.
- **Customer live map**: the rides screen shows the route on a map. After booking, the order screen shows a live map with the pickup (A), drop-off (B), the route, the driver's car moving, and the road the driver has taken. It also says how far away the driver is and when they will arrive, then how far is left and the arrival time once the customer is on board. It updates every 4 seconds. Food, pharmacy and parcel orders get the same map once a rider is on the way.
- **Road routes**: distances, times and routes come from the public OSRM road router (`OSRM_URL` to use your own). If the server cannot reach it, the demo falls back to straight-line distance × 1.3. Demo drivers drive along the roads. For launch, use a paid router such as Google Routes or Mapbox, or host OSRM yourself.
- **Return flights**: choose Return or One way. Return fares are priced for the round trip and both legs show on the booking. The travel desk can book return trips too.
- **Airport rides that get a real driver**: the "Airport rides with a Serendi driver" option on a flight books one ride per leg that leaves from or lands at Colombo (home to BIA before departure, BIA to home after landing), at the customer's address. Each ride becomes a pre-booked driver job, gets a driver automatically straight away, and shows the driver's name and car on the flight booking. A van is booked for 5 or more travellers. Cancelling the flight cancels and refunds its airport rides.
- **Automatic dispatch**: like PickMe and Uber, every waiting ride, parcel and food or pharmacy pickup goes to the nearest free driver with the right vehicle if no driver accepts within 20 seconds. Operations can still assign by hand, and can turn this off or change the wait in Admin → Settings.
- **Live trip tracking**: every position a driver sends while on a job is stored against that job. In Admin → Fleet map, *On trips now* lists every driver on a job; *Track* shows the route driven so far, the pickup and drop-off, whether the customer is on board, distance and minutes left, and the last position time. It warns when a driver has not sent a position for 2 minutes. Any ride or delivery in Admin → Orders has *Track live on the map*, or *See the route driven* once it is finished.
- **Delivery priced by distance** (food and pharmacy): base Rs 100 + Rs 30 per road km (straight-line distance × 1.3). The rider gets 85% of that, never below Rs 150. Baskets under Rs 1,500 pay a Rs 100 small order fee. Deliveries over 25 km are refused. Serendi Pass members pay no delivery fee. All of these numbers are editable in Admin → Settings.
- **Profit on every order**: Admin → Orders shows Serendi's profit per order (red when negative). The order panel breaks it down: commission + delivery fee + small order fee − rider pay. The dashboard counts orders that lost money in the last 30 days.
- **Rider pay negotiation**: on any open job a rider can tap *Ask for more* (+Rs 50 to +Rs 500, with a reason such as rain, traffic, long distance, late night, heavy load). Small asks (up to 20% above the offer, if Serendi still makes a profit) are approved instantly. Bigger ones go to Admin → Fleet map → *Rider pay requests*, which shows Serendi's profit before and after; operations can agree, send a counter-offer (the rider accepts or declines it in the app), or decline. Requests expire after 3 minutes. Operations can also *Boost +Rs 50* on a job nobody is taking. The customer's price never changes: any raise comes out of Serendi's margin. Simulated drivers sometimes ask for more, so the panel has something to show in a demo.
- **Four countries**: Sri Lanka (LKR), Pakistan (PKR), Bangladesh (BDT) and India (INR). The customer app has a country switcher; each country has its own cities, restaurants, pharmacies, caterers and drivers, its own payment methods (JazzCash and Easypaisa in Pakistan, bKash and Nagad in Bangladesh, UPI in India, LankaQR in Sri Lanka), its local name for the three-wheeler (Tuk, Rickshaw, CNG, Auto) and its languages, with Urdu shown right to left. Prices are set in each local currency from the Sri Lankan rates through an exchange rate and a per-country scale, both editable in Admin → Settings → Countries and exchange rates, where each country can also be switched off. All eight services run in every country. Each country has its own sample hotels, restaurants, caterers, car rental firms and pharmacies in each of its cities (Pakistan: Lahore, Karachi, Islamabad; Bangladesh: Dhaka, Chattogram, plus a beach resort in Cox's Bazar; India: Kochi, Chennai, plus a hill resort in Munnar), and simulated drivers in each city. Self-drive rentals need the AA Ceylon permit only in Sri Lanka; elsewhere a driving licence is enough, plus an International Driving Permit for visitors. Drivers only see and get jobs in their own country.
- **Pay from abroad for family**: a customer in Qatar (or the UAE, Saudi Arabia, Kuwait, Oman, the UK or the US) adds family members with their country and phone, taps "Order for Shahnaz" on the home screen, and pays by card in their own currency (QAR 25.61 for a PKR 1,970 meal). The order goes to Lahore with the mother as recipient, and she gets SMS updates. Flights have "Fly home from the Gulf" routes (Doha and Dubai to Lahore, Karachi, Islamabad, Dhaka, Kochi and Chennai), with airport rides priced in the local currency.
- **One admin console for every country**: country chips filter the dashboard, orders, partners, drivers and the fleet map. The dashboard has a *Markets* table with orders, sales in local currency, sales and profit in LKR, and orders paid from abroad, per country.
- **Admin console**: live dashboard, all orders with timelines, step and refund controls, travel desk booking for walk-in customers, partners (commission and pause), drivers, customers, support inbox, commission and fee settings, and a reset button.

## Run it on your computer

You need Node.js 18 or newer and PostgreSQL.

```bash
npm install
createdb serendi            # or create the database in pgAdmin
cp .env.example .env        # then edit DATABASE_URL if needed
DATABASE_URL=postgres://postgres:postgres@localhost:5432/serendi npm start
```

Open http://localhost:3000. The first start creates the tables and loads the demo data.

## Put it online for free (Render + Neon)

1. **Database on Neon** (free, does not expire): sign up at neon.com, create a project (region: Singapore), and copy the connection string.
2. **App on Render** (free): sign up at render.com with GitHub, then **New → Blueprint** and pick this repository. Render reads `render.yaml`. Paste the Neon connection string as `DATABASE_URL` (and `ANTHROPIC_API_KEY` if you have one), then **Deploy**.
3. Open the `onrender.com` link. The first start creates the tables and loads the demo data.

The free app sleeps after 15 minutes with no visitors and takes about a minute to wake on the next visit. Open it a minute before a demo.

## Put it online with Railway

1. Push this folder to a new GitHub repository.
2. In Railway: **New Project → Deploy from GitHub repo** and pick the repository.
3. In the same project: **New → Database → PostgreSQL**.
4. Open the app service → **Variables** and add `DATABASE_URL` = `${{Postgres.DATABASE_URL}}`, plus `JWT_SECRET` = any long random text. To read real prescription photos, also add `ANTHROPIC_API_KEY` (from console.anthropic.com).
5. Under **Settings → Networking**, click **Generate Domain**. Open that link.

**Updating an existing deployment:** push the new code to the same GitHub repository and Railway redeploys by itself. New database columns are added automatically. Then press Admin console → Settings → Reset demo once to load the demo fleet drivers. Set `SIM_FLEET=off` to stop the simulated drivers.

To wipe the demo back to the start, use Admin console → Settings → Reset demo, or set `RESET_DEMO=1` for one deploy and then remove it.

## How it is built

- `server/index.js`: Express API, pricing, order rules, live updates with Socket.io
- `server/rx.js`: prescription reading with Claude and the eight checks
- `server/catalog.js`: flights, ride types, parcel prices, status flows and who may move each step
- `server/schema.sql`: PostgreSQL tables
- `server/seed.js`: sample businesses, drivers, customers and two weeks of order history
- `public/shared/`: shared styles and helpers (sign-in, API calls, icons)
- `public/customer`, `public/partner`, `public/driver`, `public/admin`: the four apps

## Before real customers

This is a demo. Before launch you still need NMRA guidance on online dispensing and a controlled-medicine list confirmed with the NMRA, a real payment gateway (PayHere or Payments.lk), SMS one-time passwords, a live flight content provider, real maps and GPS tracking, native iOS and Android apps, privacy and security work for the Personal Data Protection Act, and SLTDA registration. All businesses, prices and fares in the demo are samples.

{
const { icon, esc, dd, api, IC } = SR;
const T = {
en:{market:'Serendi in',forfam:'Who is this for?',me:'Me',payabroad:'Pay from abroad',family:'Family',localfav:'Local favourites',greet:'Ayubowan',where:'Where to, or what to eat?',flights:'Flights',hotels:'Hotels',food:'Food',rides:'Rides',catering:'Catering',rentals:'Rentals',delivery:'Delivery',pass:'Serendi Pass',home:'Home',trips:'Bookings',wallet:'Wallet',account:'Account',offers:'Offers for you',upcoming:'Your next trip',taste:'Taste of Lanka',search:'Search',from:'From',to:'To',date:'Date',pax:'Travellers',book:'Book now',pay:'Pay',add:'Add',total:'Total',checkin:'Check-in',checkout:'Check-out',guests:'Guests',quotes:'Get 3 quotes',pickup:'Pickup',drop:'Drop-off',self:'Self-drive',driver:'With driver',send:'Send a parcel',track:'Track order',balance:'Wallet balance',points:'points',lang:'Language',currency:'Currency',back:'Back',viewall:'View bookings',gohome:'Back to home',cart:'View cart',order:'Place order',choose:'Choose',review:'Review and pay',support:'Help and support',cancel:'Cancel order',signout:'Sign out',myorder:'Order',sendmsg:'Send',typemsg:'Type a message',live:'Live order',pharmacy:'Pharmacy',upload:'Upload prescription'},
si:{market:'රට',forfam:'මෙය කා සඳහාද?',me:'මට',payabroad:'විදේශයේ සිට ගෙවන්න',family:'පවුල',localfav:'දේශීය ප්‍රියතම',greet:'ආයුබෝවන්',where:'කොහෙද යන්නේ, මොනවද කන්නේ?',flights:'ගුවන් ගමන්',hotels:'හෝටල්',food:'ආහාර',rides:'කුලී රථ',catering:'කේටරින්',rentals:'වාහන කුලියට',delivery:'බෙදාහැරීම',pass:'Serendi Pass',home:'මුල් පිටුව',trips:'වෙන්කිරීම්',wallet:'පසුම්බිය',account:'ගිණුම',offers:'ඔබට දීමනා',upcoming:'ඔබේ ඊළඟ ගමන',taste:'ලංකාවේ රසය',search:'සොයන්න',from:'සිට',to:'දක්වා',date:'දිනය',pax:'මගීන්',book:'දැන් වෙන්කරන්න',pay:'ගෙවන්න',add:'එක් කරන්න',total:'මුළු මුදල',checkin:'පැමිණීම',checkout:'පිටවීම',guests:'අමුත්තන්',quotes:'මිල ගණන් 3ක් ගන්න',pickup:'ලබාගන්නා ස්ථානය',drop:'බාරදෙන ස්ථානය',self:'තනිවම පදවන්න',driver:'රියදුරු සමඟ',send:'පාර්සලයක් යවන්න',track:'ඇණවුම ලුහුබඳින්න',balance:'පසුම්බි ශේෂය',points:'ලකුණු',lang:'භාෂාව',currency:'මුදල් ඒකකය',back:'ආපසු',viewall:'වෙන්කිරීම් බලන්න',gohome:'මුල් පිටුවට',cart:'කරත්තය බලන්න',order:'ඇණවුම කරන්න',choose:'තෝරන්න',review:'පරීක්ෂා කර ගෙවන්න',support:'උදව් සහ සහාය',cancel:'ඇණවුම අවලංගු කරන්න',signout:'ඉවත් වන්න',myorder:'ඇණවුම',sendmsg:'යවන්න',typemsg:'පණිවිඩයක් ලියන්න',live:'සජීවී ඇණවුම',pharmacy:'ෆාමසිය',upload:'බෙහෙත් වට්ටෝරුව උඩුගත කරන්න'},
ta:{market:'நாடு',forfam:'இது யாருக்காக?',me:'எனக்கு',payabroad:'வெளிநாட்டிலிருந்து செலுத்துங்கள்',family:'குடும்பம்',localfav:'உள்ளூர் விருப்பங்கள்',greet:'வணக்கம்',where:'எங்கே போகலாம், என்ன சாப்பிடலாம்?',flights:'விமானங்கள்',hotels:'ஹோட்டல்கள்',food:'உணவு',rides:'டாக்ஸி',catering:'கேட்டரிங்',rentals:'வாகன வாடகை',delivery:'டெலிவரி',pass:'Serendi Pass',home:'முகப்பு',trips:'முன்பதிவுகள்',wallet:'வாலட்',account:'கணக்கு',offers:'உங்களுக்கான சலுகைகள்',upcoming:'உங்கள் அடுத்த பயணம்',taste:'இலங்கையின் சுவை',search:'தேடு',from:'புறப்படும் இடம்',to:'சேருமிடம்',date:'தேதி',pax:'பயணிகள்',book:'இப்போதே முன்பதிவு',pay:'செலுத்து',add:'சேர்',total:'மொத்தம்',checkin:'வருகை',checkout:'வெளியேறுதல்',guests:'விருந்தினர்',quotes:'3 விலைப்புள்ளிகள் பெறுக',pickup:'ஏற்றும் இடம்',drop:'இறக்கும் இடம்',self:'நீங்களே ஓட்டுங்கள்',driver:'ஓட்டுநருடன்',send:'பார்சல் அனுப்புக',track:'ஆர்டரைக் கண்காணி',balance:'வாலட் இருப்பு',points:'புள்ளிகள்',lang:'மொழி',currency:'நாணயம்',back:'பின்',viewall:'முன்பதிவுகளைப் பார்',gohome:'முகப்புக்குச் செல்',cart:'கூடையைப் பார்',order:'ஆர்டர் செய்',choose:'தேர்ந்தெடு',review:'சரிபார்த்து செலுத்து',support:'உதவி மற்றும் ஆதரவு',cancel:'ஆர்டரை ரத்து செய்',signout:'வெளியேறு',myorder:'ஆர்டர்',sendmsg:'அனுப்பு',typemsg:'செய்தியை உள்ளிடவும்',live:'நேரடி ஆர்டர்',pharmacy:'மருந்தகம்',upload:'மருந்துச்சீட்டைப் பதிவேற்று'},
ur:{greet:'خوش آمدید',where:'کہاں جانا ہے، یا کیا کھانا ہے؟',flights:'پروازیں',hotels:'ہوٹل',food:'کھانا',rides:'سواری',catering:'کیٹرنگ',rentals:'کرائے کی گاڑیاں',delivery:'ڈیلیوری',pass:'سیرینڈی پاس',home:'ہوم',trips:'بکنگز',wallet:'والیٹ',account:'اکاؤنٹ',offers:'آپ کے لیے آفرز',upcoming:'آپ کا اگلا سفر',taste:'مقامی ذائقے',search:'تلاش',from:'سے',to:'تک',date:'تاریخ',pax:'مسافر',book:'ابھی بک کریں',pay:'ادائیگی',add:'شامل کریں',total:'کل',checkin:'چیک اِن',checkout:'چیک آؤٹ',guests:'مہمان',quotes:'3 کوٹیشن لیں',pickup:'پک اپ',drop:'ڈراپ آف',self:'خود چلائیں',driver:'ڈرائیور کے ساتھ',send:'پارسل بھیجیں',track:'آرڈر ٹریک کریں',balance:'والیٹ بیلنس',points:'پوائنٹس',lang:'زبان',currency:'کرنسی',back:'واپس',viewall:'بکنگز دیکھیں',gohome:'ہوم پر جائیں',cart:'کارٹ دیکھیں',order:'آرڈر دیں',choose:'منتخب کریں',review:'جائزہ لیں اور ادائیگی کریں',support:'مدد',cancel:'آرڈر منسوخ کریں',signout:'سائن آؤٹ',myorder:'آرڈر',sendmsg:'بھیجیں',typemsg:'پیغام لکھیں',live:'جاری آرڈر',pharmacy:'فارمیسی',upload:'نسخہ اپ لوڈ کریں',market:'ملک',forfam:'یہ کس کے لیے ہے؟',me:'میرے لیے',payabroad:'بیرون ملک سے ادائیگی',family:'گھر والے',localfav:'مقامی پسندیدہ'},
bn:{greet:'স্বাগতম',where:'কোথায় যাবেন, কী খাবেন?',flights:'ফ্লাইট',hotels:'হোটেল',food:'খাবার',rides:'রাইড',catering:'ক্যাটারিং',rentals:'গাড়ি ভাড়া',delivery:'ডেলিভারি',pass:'সেরেন্ডি পাস',home:'হোম',trips:'বুকিং',wallet:'ওয়ালেট',account:'অ্যাকাউন্ট',offers:'আপনার জন্য অফার',upcoming:'আপনার পরের যাত্রা',taste:'দেশি স্বাদ',search:'খুঁজুন',from:'থেকে',to:'পর্যন্ত',date:'তারিখ',pax:'যাত্রী',book:'এখনই বুক করুন',pay:'পেমেন্ট',add:'যোগ করুন',total:'মোট',checkin:'চেক-ইন',checkout:'চেক-আউট',guests:'অতিথি',quotes:'৩টি কোটেশন নিন',pickup:'পিকআপ',drop:'ড্রপ-অফ',self:'নিজে চালাবেন',driver:'ড্রাইভারসহ',send:'পার্সেল পাঠান',track:'অর্ডার ট্র্যাক করুন',balance:'ওয়ালেট ব্যালেন্স',points:'পয়েন্ট',lang:'ভাষা',currency:'মুদ্রা',back:'পিছনে',viewall:'বুকিং দেখুন',gohome:'হোমে ফিরুন',cart:'কার্ট দেখুন',order:'অর্ডার করুন',choose:'বেছে নিন',review:'দেখে পেমেন্ট করুন',support:'সাহায্য',cancel:'অর্ডার বাতিল করুন',signout:'সাইন আউট',myorder:'অর্ডার',sendmsg:'পাঠান',typemsg:'বার্তা লিখুন',live:'চলমান অর্ডার',pharmacy:'ফার্মেসি',upload:'প্রেসক্রিপশন আপলোড করুন',market:'দেশ',forfam:'এটি কার জন্য?',me:'আমার জন্য',payabroad:'বিদেশ থেকে পেমেন্ট',family:'পরিবার',localfav:'স্থানীয় প্রিয়'},
hi:{greet:'नमस्ते',where:'कहाँ जाना है, या क्या खाना है?',flights:'फ़्लाइट',hotels:'होटल',food:'खाना',rides:'राइड',catering:'कैटरिंग',rentals:'किराये की गाड़ी',delivery:'डिलीवरी',pass:'सेरेंडी पास',home:'होम',trips:'बुकिंग',wallet:'वॉलेट',account:'अकाउंट',offers:'आपके लिए ऑफ़र',upcoming:'आपकी अगली यात्रा',taste:'देसी स्वाद',search:'खोजें',from:'से',to:'तक',date:'तारीख',pax:'यात्री',book:'अभी बुक करें',pay:'भुगतान',add:'जोड़ें',total:'कुल',checkin:'चेक-इन',checkout:'चेक-आउट',guests:'मेहमान',quotes:'3 कोटेशन लें',pickup:'पिकअप',drop:'ड्रॉप',self:'खुद चलाएँ',driver:'ड्राइवर के साथ',send:'पार्सल भेजें',track:'ऑर्डर ट्रैक करें',balance:'वॉलेट बैलेंस',points:'पॉइंट',lang:'भाषा',currency:'मुद्रा',back:'वापस',viewall:'बुकिंग देखें',gohome:'होम पर जाएँ',cart:'कार्ट देखें',order:'ऑर्डर करें',choose:'चुनें',review:'देखें और भुगतान करें',support:'सहायता',cancel:'ऑर्डर रद्द करें',signout:'साइन आउट',myorder:'ऑर्डर',sendmsg:'भेजें',typemsg:'संदेश लिखें',live:'चालू ऑर्डर',pharmacy:'फ़ार्मेसी',upload:'पर्चा अपलोड करें',market:'देश',forfam:'यह किसके लिए है?',me:'मेरे लिए',payabroad:'विदेश से भुगतान',family:'परिवार',localfav:'लोकल पसंद'}
};
const SV = [{k:'flights',i:'plane',c:'#4b3fd1'},{k:'hotels',i:'bed',c:'#0b7f88'},{k:'food',i:'bowl',c:'#d9480f'},{k:'rides',i:'car',c:'#1d7a3e'},{k:'catering',i:'cloche',c:'#b0306f'},{k:'rentals',i:'key',c:'#8a5a00'},{k:'delivery',i:'box',c:'#2a5bd7'},{k:'pharmacy',i:'pill',c:'#0f8a6a',b:'New'}];
const TOP = ['home','flights','hotels','food','rides','catering','rentals','delivery','pharmacy','trips','wallet','account','support'];
const TABS = [['home','home'],['trips','ticket'],['wallet','wallet'],['account','user']];
const ENDED = ['completed','delivered','returned','cancelled','rejected'];
const PAYL = {card:'Visa or Mastercard',qr:'LankaQR or mobile wallet',wallet:'Serendi Wallet',cash:'Cash',jazzcash:'JazzCash',easypaisa:'Easypaisa',bkash:'bKash',nagad:'Nagad',upi:'UPI (Google Pay, PhonePe, Paytm)',abroad:'Card from abroad'};
const LANGS = [['en','English'],['si','සිංහල'],['ta','தமிழ்'],['ur','اردو'],['bn','বাংলা'],['hi','हिन्दी']];
const CURSYM = {LKR:'Rs',PKR:'PKR',BDT:'৳',INR:'₹',QAR:'QAR',AED:'AED',SAR:'SAR',KWD:'KWD',OMR:'OMR',USD:'US$',GBP:'£'};
// Default places per market, used when you switch country.
const MKT_DEF = {LK:{addr:'Colombo 03, Galle Road',from:'Colombo 03, Galle Road',to:'Bandaranaike Intl. Airport',pfrom:'Colombo 03',pto:'Kandy',venue:'Colombo',f:['CMB','DXB']},PK:{addr:'Gulberg, Lahore',from:'Model Town, Lahore',to:'Gulberg, Lahore',pfrom:'Gulberg, Lahore',pto:'Clifton, Karachi',venue:'Lahore',f:['DOH','LHE']},BD:{addr:'Gulshan, Dhaka',from:'Dhanmondi, Dhaka',to:'Gulshan, Dhaka',pfrom:'Gulshan, Dhaka',pto:'Agrabad, Chattogram',venue:'Dhaka',f:['DOH','DAC']},IN:{addr:'MG Road, Kochi',from:'Fort Kochi',to:'MG Road, Kochi',pfrom:'MG Road, Kochi',pto:'T Nagar, Chennai',venue:'Kochi',f:['DOH','COK']}};

let CAT = null; const ORD = {}; let MINE = [];
const S = {cc:'LK',mktOpen:false,payCur:'QAR',lang:'en',cur:'LKR',scr:'home',arg:null,stack:[],pay:'card',me:null,
  f:{from:'CMB',to:'DXB',date:'2026-12-14',ret:'2026-12-21',trip:'return',pax:'1'},
  city:'All',hd:{in:'2026-12-20',out:'2026-12-22',g:'2'},roomId:null,
  cu:'All',cart:{pid:null,items:{}},addr:'Colombo 03, Galle Road',
  ride:{v:2,from:'Colombo 03, Galle Road',to:'Bandaranaike Intl. Airport',when:'now'},
  cat:{occ:'Wedding',g:150,sty:0,date:'2027-02-20',venue:'Colombo'},
  rent:{mode:'driver',loc:'Bandaranaike Intl. Airport (BIA)',from:'2026-12-13',to:'2026-12-16'},
  par:{from:'Colombo 03',to:'Kandy',size:1,spd:1,cod:false,amt:'5000'},
  pend:null,quote:null,qerr:'',busy:false,tx:[],msgs:[],fam:[],rxs:[],rems:[],rxFor:null,rxFile:null,rxd:null,rxSel:new Set(),rxAddr:'',famForm:false,pcart:{pid:null,items:{}},rxReturn:false};

const t = k => (T[S.lang] && T[S.lang][k]) || T.en[k] || k;
const MK = () => (CAT && CAT.countries && CAT.countries[S.cc]) || {cc:'LK',n:'Sri Lanka',flag:'🇱🇰',cur:'LKR',sym:'Rs',k:1,services:SV.map(s => s.k),pay:['card','qr','wallet','cash'],home:'Colombo 03'};
// Money in a currency (default: the current market's). "Show in USD" converts with the demo rates.
const money = (n, cur) => { cur = cur || MK().cur; const fx = (CAT && CAT.fx) || {};
  if (S.cur === 'USD' && fx[cur]) return 'US$ ' + Math.max(1, Math.round(n / fx[cur])).toLocaleString('en-US');
  const v = ['QAR','AED','SAR','KWD','OMR','USD','GBP'].includes(cur) ? Number(n).toFixed(2) : Math.round(n).toLocaleString('en-US'); return (CURSYM[cur] || cur) + ' ' + v; };
const inMkt = p => (p.country || 'LK') === S.cc;
const famHere = () => S.fam.filter(f => f.relation !== 'Me' && (f.country || 'LK') === S.cc);
const days = (a,b) => Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 864e5) || 1);
const shift = (s,n) => { const d = new Date(Date.parse(s) + n * 864e5); return isNaN(d) ? s : d.toISOString().slice(0,10); };
const hdr = ttl => `<header class="ah"><button class="ib" data-act="back" aria-label="${t('back')}">${icon('back')}</button><h1>${ttl}</h1></header>`;
const star = r => `<span class="star"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${IC.star}"/></svg>${Number(r).toFixed(1)}</span>`;
const sel = (bind, map, v) => `<select data-bind="${bind}">${Object.entries(map).map(([k,l]) => `<option value="${esc(k)}"${String(k)===String(v)?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
const first = n => String(n || '').split(' ')[0];
let gid = 0;
function scene(k, h){
  const g = 'sg' + (++gid);
  const sky = {sea:['#ffc98a','#ffeacc'],hill:['#cfe6ff','#f4faff'],fort:['#bfe2ff','#eef8ff'],rock:['#ffd59c','#fff1d9'],city:['#d6d0ff','#f6f4ff'],garden:['#d8f0ff','#f5fbff']}[k] || ['#ddd','#fff'];
  let b = '';
  if (k === 'sea') b = `<circle cx="236" cy="66" r="22" fill="#ff9a4d"/><rect y="86" width="320" height="54" fill="#2f86c0"/><path d="M20 98h40M120 104h50M220 96h46" stroke="#9fd0ef" stroke-width="2"/><path d="M0 118Q160 100 320 124V140H0z" fill="#f0d39a"/><path d="M70 128Q76 92 98 60" stroke="#6b4423" stroke-width="5" fill="none"/><g stroke="#2f7a46" stroke-width="5" stroke-linecap="round" fill="none"><path d="M98 60q-22-8-36 6"/><path d="M98 60q-8-20-26-22"/><path d="M98 60q14-18 34-14"/><path d="M98 60q22 0 30 18"/><path d="M98 60q2 18-10 30"/></g>`;
  if (k === 'hill') b = `<circle cx="70" cy="44" r="16" fill="#fff6c9"/><path d="M0 78Q80 38 160 66T320 56V140H0z" fill="#a6d398"/><path d="M0 100Q90 68 180 94T320 88V140H0z" fill="#5aa267"/><path d="M0 122Q100 98 200 118T320 110V140H0z" fill="#2f7d46"/><g stroke="#ffffff" stroke-opacity=".28" stroke-width="2" fill="none"><path d="M20 112q40-10 80-4"/><path d="M150 108q50-12 100-2"/><path d="M60 126q50-8 100 0"/></g>`;
  if (k === 'fort') b = `<rect y="98" width="320" height="42" fill="#3a8fc6"/><path d="M0 90H320V140H0z" fill="#d8c08f"/><g fill="#d8c08f">${[0,40,80,120,160,200,280].map(x => `<rect x="${x}" y="82" width="22" height="10"/>`).join('')}</g><path d="M0 112H320" stroke="#b89d66" stroke-width="2"/><rect x="236" y="30" width="18" height="60" fill="#ffffff" stroke="#c9c2b3"/><path d="M232 30h26l-13-14z" fill="#c0392b"/><rect x="240" y="40" width="10" height="6" fill="#ffd36b"/>`;
  if (k === 'rock') b = `<path d="M118 112L130 50Q170 38 212 50L224 112z" fill="#8b5a3c"/><path d="M170 44Q196 42 212 50L224 112H186z" fill="#6f4530"/><path d="M0 104Q60 90 120 104T240 98T320 106V140H0z" fill="#3e7f4e"/><g fill="#2f6b3f">${[20,60,250,290].map(x => `<circle cx="${x}" cy="108" r="14"/>`).join('')}</g>`;
  if (k === 'city') b = `<rect y="112" width="320" height="28" fill="#5d82d6"/><g fill="#8f86e6">${[[20,70,30],[56,54,26],[88,80,34],[128,62,22],[156,74,30],[196,58,28],[276,66,30]].map(([x,y,w]) => `<rect x="${x}" y="${y}" width="${w}" height="${112-y}"/>`).join('')}</g><path d="M250 112V26" stroke="#4b3fd1" stroke-width="5"/><ellipse cx="250" cy="40" rx="11" ry="8" fill="#ff8a1f"/>`;
  if (k === 'garden') b = `<path d="M0 100Q160 88 320 100V140H0z" fill="#7bb661"/><rect x="120" y="70" width="80" height="40" fill="#f4e3c3"/><path d="M112 72L160 46L208 72z" fill="#c4572e"/><rect x="152" y="86" width="16" height="24" fill="#7a4b2a"/><g stroke="#4b7a2f" stroke-width="4" fill="none"><path d="M40 112Q44 80 60 62"/><path d="M270 112Q266 82 250 66"/></g><g fill="#3f8f4a"><circle cx="60" cy="60" r="16"/><circle cx="250" cy="64" r="16"/></g>`;
  return `<svg class="scene"${h ? ` style="height:${h}px"` : ''} viewBox="0 0 320 140" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="320" height="140" fill="url(#${g})"/>${b}</svg>`;
}
const plate = h => `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="37" fill="hsl(${h} 80% 90%)"/><circle cx="40" cy="40" r="27" fill="#fff" stroke="hsl(${h} 40% 78%)" stroke-width="2"/><circle cx="34" cy="37" r="11" fill="hsl(${h} 78% 52%)"/><circle cx="49" cy="45" r="8" fill="hsl(${h + 25} 70% 42%)"/><circle cx="45" cy="29" r="5" fill="hsl(${(h + 100) % 360} 50% 40%)"/></svg>`;
const map = (moving, pos) => { const p = pos === undefined ? 0.5 : pos; const pts = [[86,182],[140,150],[200,150],[200,60],[300,60],[300,30]]; const seg = Math.min(pts.length - 2, Math.floor(p * (pts.length - 1))); const f = p * (pts.length - 1) - seg; const cx = pts[seg][0] + (pts[seg+1][0] - pts[seg][0]) * f, cy = pts[seg][1] + (pts[seg+1][1] - pts[seg][1]) * f;
  return `<svg class="map" viewBox="0 0 390 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="390" height="220" style="fill:color-mix(in srgb, #4b3fd1 7%, var(--app))"/><path d="M0 0H62Q48 60 58 120T44 220H0z" fill="#8cc4ec"/><g style="stroke:var(--line)" stroke-width="8" fill="none"><path d="M70 0Q90 110 80 220"/><path d="M60 60H390"/><path d="M60 150H390"/><path d="M200 0V220"/><path d="M300 0V220"/></g><path d="M86 180Q90 150 140 150H200V60H300V24" stroke="#4b3fd1" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="${moving ? '0' : '2 9'}"/><circle cx="86" cy="182" r="9" fill="#fff" stroke="#4b3fd1" stroke-width="4"/><path d="M300 30s12-11 12-21a12 12 0 0 0-24 0c0 10 12 21 12 21z" fill="#ff8a1f"/>${moving ? `<circle cx="${cx}" cy="${cy}" r="10" fill="#ff8a1f" stroke="#fff" stroke-width="3"/>` : ''}</svg>`; };
const payOpts = (cash, q) => { const M = MK(); const methods = (q && q.pay_methods) || [...M.pay, 'abroad']; const pc = S.payCur;
 return `<div class="card m16"><b style="display:block;margin-bottom:6px">Payment</b>${methods.filter(k => k !== 'cash' || cash).map(k => `<label class="tg"><input type="radio" name="pm" data-bind="pay" data-rq="1" value="${k}"${S.pay===k?' checked':''}><span class="grow">${k === 'wallet' ? 'Serendi Wallet (' + money(S.me.wallet, 'LKR') + ')' : k === 'cash' ? 'Cash on delivery' : esc(PAYL[k] || k)}${k === 'abroad' ? `<div class="muted">Visa or Mastercard issued anywhere. Charged in your currency.</div>` : ''}</span></label>`).join('')}
${S.pay === 'abroad' ? `<label class="field" style="margin-top:8px"><span>Charge my card in</span>${sel('payCur', Object.fromEntries((CAT.abroad || ['QAR']).map(c => [c, c])), pc)}</label>${q && q.abroad ? `<div class="ln tot" style="margin-top:8px"><span>Your card is charged</span><span>${money(q.abroad.amount, q.abroad.currency)}</span></div><p class="muted" style="margin:4px 0 0;font-size:13px">${money(q.total, q.currency)} at the demo rate. The partner is paid in ${q.currency}.</p>` : ''}` : ''}</div>`; };
const cartCount = () => Object.values(S.cart.items).reduce((a,b) => a + b, 0);
const restaurant = id => CAT.restaurants.find(r => r.id === Number(id));
const LU = x => S.cc === 'LK' ? x : Math.round(x * MK().k / (MK().unit || 10)) * (MK().unit || 10);
const HOTELS = () => CAT.hotels.filter(inMkt), RENTS = () => CAT.rentals.filter(inMkt), RDOCS = () => (CAT.countries[S.cc] || {}).rentDocs || [], RNEED = () => RDOCS().filter(([k]) => S.cc === 'LK' || k === 'licence');
const RESTS = () => CAT.restaurants.filter(inMkt), CATS = () => CAT.caterers.filter(inMkt), PHARMS = () => CAT.pharmacies.filter(inMkt);
const cartSum = () => { const r = restaurant(S.cart.pid); if (!r) return 0; return r.items.reduce((s,i) => s + i.price * (S.cart.items[i.id] || 0), 0); };
const flCor = () => { const F = CAT.flights; return (F.CORRIDORS || {})[S.f.from + '-' + S.f.to] || (F.CORRIDORS || {})[S.f.to + '-' + S.f.from]; };
const flBase = () => { const F = CAT.flights; const c = flCor(); const o = S.f.to !== 'CMB' ? S.f.to : S.f.from; return (c ? c.p : (F.DEST[o] || {p:60000}).p * ((S.f.to !== 'CMB' && S.f.from !== 'CMB') ? 1.4 : 1)) * MK().k; };
const live = () => MINE.filter(o => ['food','rides','delivery'].includes(o.service) && !ENDED.includes(o.status));

const placeList = () => `<datalist id="places">${((CAT.places_by || {})[S.cc] || CAT.places || []).map(p => `<option value="${esc(p)}">`).join('')}</datalist>`;
const SCR = {};
SCR.home = () => { const lv = live(); const trip = MINE.find(o => ['hotels','rentals','flights','catering'].includes(o.service) && !ENDED.includes(o.status));
 return `<div class="hero"><div class="hi"><div><h2>${S.lang === 'en' ? {LK:'Ayubowan',PK:'Assalam-o-alaikum',BD:'Assalamu alaikum',IN:'Namaste'}[S.cc] : t('greet')}, ${esc(first(S.me.name))}</h2><button class="mkt" data-act="mkt" aria-expanded="${S.mktOpen}">${MK().flag} ${t('market')} ${esc(MK().n)} ▾</button></div><button class="tier" data-go="wallet" data-root="1">${icon('crown',15)} ${esc(S.me.tier)}</button></div>
<label class="search">${icon('search',20)}<input id="q" type="search" enterkeyhint="search" placeholder="${t('where')}" aria-label="${t('search')}"></label></div>
${S.mktOpen ? `<div class="card m16 mktlist">${Object.values(CAT.countries).filter(c => c.open).map(c => `<button class="opt${S.cc===c.cc?' on':''}" data-act="setmkt" data-a="${c.cc}"><span style="font-size:26px">${c.flag}</span><span class="grow"><b>${esc(c.n)}</b><span class="muted">${esc(c.cities)} · ${c.cur}</span></span>${S.cc===c.cc ? icon('check',18) : ''}</button>`).join('')}<p class="muted" style="margin:8px 4px 0;font-size:13px">One account and one app in every country. Prices are in each country's currency; pay locally or by card from abroad.</p></div>` : ''}
${famHere().length && S.cc !== 'LK' ? `<div class="card m16 fam">${icon('heart',20)}<div class="grow"><b>Order for ${esc(famHere().map(f => first(f.name)).join(' and '))} in ${esc(MK().n)}</b><div class="muted">Pay from ${S.me.country === 'QA' ? 'Qatar' : 'abroad'} by card. They get the order and live updates by SMS.</div><div class="chips wrap" style="padding:8px 0 0">${['food','pharmacy','rides','catering'].filter(k => MK().services.includes(k)).map(k => `<button class="chip" data-act="forfam" data-a="${k}">${icon(SV.find(x => x.k === k).i,14)} ${t(k)}</button>`).join('')}</div></div></div>` : ''}
${lv.slice(0,2).map(o => `<button class="banner" data-go="order" data-a="${o.id}"><span class="av" style="background:rgba(255,255,255,.5);color:#2a1300">${icon(SR.SVC[o.service].i,22)}</span><span class="grow"><b>${t('live')}: ${esc(o.status_label)}</b>${esc(o.title)} · ${esc(o.ref)}</span>${icon('back',18)}</button>`).join('')}
${S.rems.filter(r => r.days_left <= 7).slice(0,1).map(r => `<button class="banner" style="background:#0f8a6a;color:#fff" data-go="${r.prescription_id ? 'rx' : 'pharmacy'}" data-a="${r.prescription_id || ''}"><span class="av" style="background:rgba(255,255,255,.2);color:#fff">${icon('bell',22)}</span><span class="grow"><b>Refill due ${r.days_left <= 0 ? 'today' : 'in ' + r.days_left + ' day' + (r.days_left === 1 ? '' : 's')}</b>${esc(r.title)}</span></button>`).join('')}
<div class="tiles">${SV.filter(s => MK().services.includes(s.k)).map(s => `<button class="tile" data-go="${s.go || s.k}"${s.go ? ' data-root="1"' : ''}><span class="ti" style="--c:${s.c}">${icon(s.i,27)}</span><span>${t(s.k)}</span>${s.b ? `<em>${s.b}</em>` : ''}</button>`).join('')}</div>
<h2 class="sec">${t('offers')}</h2>
<div class="hs">
<button class="promo" data-go="rides" style="background:#4b3fd1;color:#fff"><b>Fare locked at booking. No surprises.</b><span>Rides from ${money(Math.round(CAT.rides[0].p * MK().k / 10) * 10)}</span><svg width="110" height="110" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="1.2" aria-hidden="true"><path d="${IC.car}"/></svg></button>
<button class="promo" data-go="catering" style="background:#ff8a1f;color:#2a1300"><b>${{LK:'Wedding or Avurudu feast?',PK:'Shaadi or Eid dawat?',BD:'Biye or Eid feast?',IN:'Wedding or Onam sadya?'}[S.cc]} 3 caterer quotes in minutes</b><span>Deposit held safely until the event</span><svg width="110" height="110" viewBox="0 0 24 24" fill="none" stroke="#2a1300" stroke-opacity=".25" stroke-width="1.2" aria-hidden="true"><path d="${IC.cloche}"/></svg></button>
${S.cc !== 'LK' ? '' : `<button class="promo" data-go="wallet" data-root="1" style="background:#1d7a3e;color:#fff"><b>Serendi Pass: free food delivery</b><span>${money(CAT.pass_price)} a month</span><svg width="110" height="110" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-opacity=".3" stroke-width="1.2" aria-hidden="true"><path d="${IC.crown}"/></svg></button>`}
</div>
<h2 class="sec">${t('upcoming')} <a href="#trips" data-go="trips" data-root="1">${t('trips')}</a></h2>
${trip ? `<button class="card m16 opt" style="display:block;width:calc(100% - 32px)" data-go="order" data-a="${trip.id}"><div class="row"><span class="av" style="color:${SR.SVC[trip.service].c}">${icon(SR.SVC[trip.service].i,22)}</span><div class="grow"><b>${esc(trip.title)}</b><div class="muted">${esc(trip.sub)}</div></div><span class="pill">${esc(trip.status_label)}</span></div></button>`
 : `<div class="card m16"><b>No trips planned yet</b><p class="muted" style="margin:2px 0 10px">Book a flight, a stay or a car and it shows up here.</p><button class="btn ghost" data-go="hotels">${icon('bed',18)} Find a stay</button></div>`}
<h2 class="sec">${S.cc === 'LK' ? t('taste') : t('localfav')}</h2>
<div class="hs">${RESTS().filter(r => r.meta.local).map(r => `<button class="mini" data-go="rest" data-a="${r.id}">${plate(r.meta.h)}<b>${esc(r.name)}</b><span class="muted">${esc(r.meta.cu)} · ${esc(r.meta.t)}</span></button>`).join('')}</div>
<p class="foot">Sample businesses and prices for demonstration.</p>`; };

SCR.flights = () => { const F = CAT.flights; return `${hdr(t('flights'))}<div class="form"><div class="seg"><button class="${S.f.trip==='return'?'on':''}" data-act="ftrip" data-a="return">Return</button><button class="${S.f.trip==='one'?'on':''}" data-act="ftrip" data-a="one">One way</button></div><div class="g2"><label class="field"><span>${t('from')}</span>${sel('f.from',F.AP,S.f.from)}</label><label class="field"><span>${t('to')}</span>${sel('f.to',F.AP,S.f.to)}</label></div>
<button class="btn ghost sm" data-act="swap" style="align-self:center">${icon('swap',18)} Swap</button>
<div class="g2"><label class="field"><span>${S.f.trip==='return'?'Depart':t('date')}</span><input type="date" data-bind="f.date" value="${esc(S.f.date)}"></label>${S.f.trip==='return'?`<label class="field"><span>Return</span><input type="date" data-bind="f.ret" min="${esc(S.f.date)}" value="${esc(S.f.ret)}"></label>`:''}</div>
<label class="field"><span>${t('pax')}</span>${sel('f.pax',{1:'1 adult',2:'2 adults',3:'3 travellers',4:'4 travellers',6:'6 travellers'},S.f.pax)}</label>
<button class="btn" data-act="fsearch">${icon('search',20)} ${t('search')}</button></div>
${S.cc === 'LK' ? `<h2 class="sec">Popular from Colombo</h2><div class="chips wrap">${['DXB','MAA','MLE','SIN','BKK','LHR'].map(c => `<button class="chip" data-act="fquick" data-a="${c}">${F.AP[c].split(' (')[0]} · ${money(F.DEST[c].p * 0.79)}</button>`).join('')}</div>` : `<h2 class="sec">Fly home from the Gulf</h2><div class="chips wrap">${Object.entries(F.CORRIDORS || {}).filter(([k]) => (F.AIRPORT_PLACE[k.split('-')[1]] || [])[0] === S.cc).map(([k,c]) => `<button class="chip" data-act="fcor" data-a="${k}">${k.replace('-',' → ')} · ${money(c.p * 0.79 * MK().k)}</button>`).join('')}</div>`}
<div class="note" style="margin-top:16px"><b>Group fares</b> for weddings, pilgrimages and teams of 10 or more. <button class="btn ghost sm" data-go="support" style="margin-top:8px">${icon('chat',16)} Ask an agent</button></div><p class="foot">Sample fares in economy, before the service fee. Return fares are shown for the round trip.</p>`; };

SCR.fres = () => { const F = CAT.flights; const b = flBase(); const rf = S.f.trip === 'return' ? ((F.airport || {}).return_factor || 1.9) : 1; const list = F.AIR.map(a => ({...a,tot:b * a.m * +S.f.pax * rf,stop:a.m < 0.95})).sort((x,y) => x.tot - y.tot); const h0 = (flCor() || F.DEST[S.f.to !== 'CMB' ? S.f.to : S.f.from] || {h:4}).h;
 return `${hdr(esc(S.f.from) + (rf > 1 ? ' ⇄ ' : ' → ') + esc(S.f.to))}<p class="muted" style="margin:12px 16px">${rf > 1 ? `${dd(S.f.date)} to ${dd(S.f.ret)}, return` : dd(S.f.date)} · ${S.f.pax} ${t('pax').toLowerCase()} · ${list.length} options</p><div class="list">${list.map((a,j) => { const h = h0 + (a.stop ? 3 : 0); return `<button class="opt" data-act="pickfl" data-a="${a.c}"><span class="av">${a.c}</span><span class="grow"><b>${a.n}</b><span class="muted">${a.d}${rf > 1 ? ' · back ' + a.r : ''} · ${Math.floor(h)}h ${Math.round((h % 1) * 60)}m · ${a.stop ? '1 stop' : 'Direct'}</span>${j === 0 ? '<br><span class="pill">Cheapest</span>' : ''}</span><span class="price">${money(a.tot)}</span></button>`; }).join('')}</div>`; };

SCR.hotels = () => { const H = HOTELS(); const cities = ['All',...new Set(H.map(h => h.city))]; const list = H.filter(h => S.city === 'All' || h.city === S.city); const n = days(S.hd.in,S.hd.out);
 return `${hdr(t('hotels'))}<div class="form" style="padding-bottom:8px"><div class="g2"><label class="field"><span>${t('checkin')}</span><input type="date" data-bind="hd.in" value="${esc(S.hd.in)}"></label><label class="field"><span>${t('checkout')}</span><input type="date" data-bind="hd.out" value="${esc(S.hd.out)}"></label></div></div>
<div class="chips">${cities.map(c => `<button class="chip${S.city===c?' on':''}" data-act="city" data-a="${esc(c)}">${esc(c)}</button>`).join('')}</div>
<p class="muted" style="margin:12px 16px 8px">${list.length} stays · ${n} night${n>1?'s':''}</p><div class="list">${list.map(h => { const lo = Math.min(...h.items.filter(i => i.available).map(i => i.price)); return `<button class="hcard" data-go="hotel" data-a="${h.id}">${scene(h.meta.sc)}<div class="bd"><div class="row"><b class="grow">${esc(h.name)}</b>${star(h.rating)}</div><div class="muted">${esc(h.city)} · ${esc(h.meta.tag)}</div><div class="row" style="margin-top:6px"><span class="grow muted">${isFinite(lo) ? 'per night from' : 'Fully booked'}</span><span class="price">${isFinite(lo) ? money(lo) : ''}</span></div></div></button>`; }).join('')}</div>`; };

SCR.hotel = () => { const h = CAT.hotels.find(x => x.id === Number(S.arg)) || HOTELS()[0]; const n = days(S.hd.in,S.hd.out); const avail = h.items.filter(i => i.available); if (!avail.find(i => i.id === S.roomId)) S.roomId = avail.length ? avail[0].id : null; const room = h.items.find(i => i.id === S.roomId);
 return `${hdr(esc(h.name))}${scene(h.meta.sc, 190)}<div style="padding:14px 16px 0"><div class="row"><h2 class="grow" style="margin:0;font-size:21px">${esc(h.name)}</h2>${star(h.rating)}</div><p class="muted" style="margin:4px 0 10px">${esc(h.city)} · ${esc(h.meta.tag)}</p><div class="chips wrap" style="padding:0">${(h.meta.am || []).map(a => `<span class="chip" style="display:inline-flex;align-items:center;min-height:34px">${esc(a)}</span>`).join('')}</div></div>
<h2 class="sec">Rooms · ${dd(S.hd.in)} to ${dd(S.hd.out)}</h2><div class="list">${h.items.map(r => `<button class="opt${S.roomId===r.id?' on':''}${r.available?'':' soldout'}" data-act="room" data-a="${r.id}"${r.available?'':' disabled'}><span class="grow"><b>${esc(r.name)}</b><span class="muted">${r.available ? 'Free cancellation until 48 hours before' : 'Sold out for these dates'}</span></span><span class="price">${money(r.price)}</span></button>`).join('')}</div>
<div class="cta"><div class="sum">${n} night${n>1?'s':''}<b>${room ? money(room.price * n) : '–'}</b></div><button class="btn" data-act="hbook"${room?'':' disabled'}>${t('book')}</button></div>`; };

SCR.food = () => { const R = RESTS(); const cus = ['All',...new Set(R.map(r => r.meta.cu))]; const list = R.filter(r => S.cu === 'All' || r.meta.cu === S.cu);
 return `${hdr(t('food'))}<div class="note" style="margin-top:14px"><b>${S.cc === 'LK' ? t('taste') : t('localfav')}:</b> family kitchens and small restaurants, one all-in price before you order, and a credit if delivery runs late.</div><div style="height:12px"></div>
<div class="chips">${cus.map(c => `<button class="chip${S.cu===c?' on':''}" data-act="cu" data-a="${esc(c)}">${esc(c)}</button>`).join('')}</div><div style="height:12px"></div>
<div class="list">${list.map(r => `<button class="opt${r.open?'':' soldout'}" data-go="rest" data-a="${r.id}"><span style="width:58px;flex:none">${plate(r.meta.h)}</span><span class="grow"><b>${esc(r.name)}</b><span class="muted">${esc(r.meta.cu)} · ${esc(r.area)} · ${esc(r.meta.t)}</span>${!r.open ? '<br><span class="pill">Closed now</span>' : r.meta.local ? '<br><span class="pill">' + (S.cc === 'LK' ? 'Taste of Lanka' : 'Local favourite') + '</span>' : ''}</span>${star(r.rating)}</button>`).join('')}</div>`; };

SCR.rest = () => { const r = restaurant(S.arg) || CAT.restaurants[0]; const c = S.cart.pid === r.id ? cartCount() : 0;
 return `${hdr(esc(r.name))}<div class="row" style="padding:16px"><span style="width:84px;flex:none">${plate(r.meta.h)}</span><div class="grow"><h2 style="margin:0;font-size:21px">${esc(r.name)}</h2><div class="muted">${esc(r.meta.cu)} · ${esc(r.area)}</div><div class="row" style="gap:10px;margin-top:4px">${star(r.rating)}<span class="muted">${icon('clock',14)} ${esc(r.meta.t)}</span>${r.open ? '' : '<span class="pill">Closed now</span>'}</div></div></div>
<h2 class="sec" style="margin-top:4px">Menu</h2><div class="list">${r.items.map(i => { const q = S.cart.pid === r.id ? (S.cart.items[i.id] || 0) : 0; return `<div class="opt${i.available?'':' soldout'}"><span class="grow"><b>${esc(i.name)}</b><span class="muted">${i.available ? money(i.price) : 'Sold out today'}</span></span>${!i.available || !r.open ? '' : q ? `<span class="stp"><button data-act="qty" data-a="${r.id}|${i.id}|-1" aria-label="Remove one">${icon('minus',16)}</button><b>${q}</b><button data-act="qty" data-a="${r.id}|${i.id}|1" aria-label="Add one">${icon('plus',16)}</button></span>` : `<button class="btn ghost sm" data-act="qty" data-a="${r.id}|${i.id}|1">${icon('plus',16)} ${t('add')}</button>`}</div>`; }).join('')}</div>
${c ? `<div class="cta"><div class="sum">${c} item${c>1?'s':''}<b>${money(cartSum())}</b></div><button class="btn" data-act="fcart">${t('cart')}</button></div>` : '<p class="foot">Sample menu and prices.</p>'}`; };

SCR.rides = () => { const RV = CAT.rides; const E = S.est && S.est.key === estKey() ? S.est : null; const fare = i => E ? E.options[i].fare : null;
 return `${hdr(t('rides'))}<div class="cmap" id="cmap"></div>${E ? `<p class="muted" style="margin:10px 16px 0">${E.km.toFixed(1)} km · about ${E.min} min${E.source === 'road' ? ' by road' : ''}</p>` : ''}<div class="form"><label class="field"><span>${t('pickup')}</span><input list="places" autocomplete="off" data-bind="ride.from" value="${esc(S.ride.from)}"></label><label class="field"><span>${t('drop')}</span><input list="places" autocomplete="off" data-bind="ride.to" value="${esc(S.ride.to)}"></label>
${placeList()}<div class="seg"><button class="${S.ride.when==='now'?'on':''}" data-act="when" data-a="now">Now</button><button class="${S.ride.when==='later'?'on':''}" data-act="when" data-a="later">Schedule</button></div></div>
<div class="list">${RV.map((r,i) => `<button class="opt${S.ride.v===i?' on':''}" data-act="rv" data-a="${i}"><span class="av">${icon('car',22)}</span><span class="grow"><b>${E ? esc(E.options[i].n) : (i === 0 ? esc(MK().tuk || r.n) : r.n)}</b><span class="muted">${r.eta} min away · ${r.seats}</span></span><span class="price">${fare(i) ? money(fare(i)) : '…'}</span></button>`).join('')}
<p class="muted" style="margin:4px 0 10px;font-size:13px">Fares: base + distance + time. You see the full price before you book, and it is locked.</p><div class="card"><b>Serendi Promise on every ride</b><div class="promise"><span>Fare locked at booking</span><span>${money(Math.round((CAT.fees.cancel_credit||200) * MK().k / (MK().unit || 10)) * (MK().unit || 10))} credit if a driver cancels</span><span>Human help in 3 minutes</span></div></div></div>
<div class="cta"><div class="sum">Locked fare<b>${fare(S.ride.v) ? money(fare(S.ride.v)) : '…'}</b></div><button class="btn" data-act="rbook"${E ? '' : ' disabled'}>${t('book')} ${E ? esc(E.options[S.ride.v].n) : RV[S.ride.v].n}</button></div>`; };

SCR.catering = () => `${hdr(t('catering'))}<p class="muted" style="margin:14px 16px 8px">Weddings, homecomings, dana, parties and company events. Tell us the occasion and compare three caterers.</p>
<h2 class="sec" style="margin-top:8px">Occasion</h2><div class="chips wrap">${CAT.occasions.map(o => `<button class="chip${S.cat.occ===o?' on':''}" data-act="occ" data-a="${esc(o)}">${esc(o)}</button>`).join('')}</div>
<h2 class="sec">${t('guests')}</h2><div class="card m16 row"><span class="grow"><b style="font-size:24px">${S.cat.g}</b> <span class="muted">${t('guests').toLowerCase()}</span></span><span class="stp"><button data-act="g" data-a="-10" aria-label="Ten fewer guests">${icon('minus',16)}</button><button data-act="g" data-a="10" aria-label="Ten more guests">${icon('plus',16)}</button></span></div>
<h2 class="sec">Menu style</h2><div class="chips wrap">${CAT.styles.map(([s],i) => `<button class="chip${S.cat.sty===i?' on':''}" data-act="sty" data-a="${i}">${esc(s)}</button>`).join('')}</div>
<div class="form"><div class="g2"><label class="field"><span>${t('date')}</span><input type="date" data-bind="cat.date" value="${esc(S.cat.date)}"></label><label class="field"><span>Venue area</span><input data-bind="cat.venue" value="${esc(S.cat.venue)}"></label></div></div>
<div class="cta"><div class="sum">${esc(S.cat.occ)}<b>${S.cat.g} ${t('guests').toLowerCase()}</b></div><button class="btn" data-go="cquotes">${t('quotes')}</button></div>`;

SCR.cquotes = () => { const m = CAT.styles[S.cat.sty][1];
 return `${hdr('3 quotes')}<p class="muted" style="margin:12px 16px">${esc(S.cat.occ)} · ${S.cat.g} guests · ${esc(CAT.styles[S.cat.sty][0])} · ${dd(S.cat.date)}</p><div class="list">${CATS().map(c => { const pk = c.items[0]; if (!pk) return ''; const pp = Math.round(pk.price * m); return `<div class="card"><div class="row"><b class="grow">${esc(c.name)}</b>${star(c.rating)}</div><div class="muted">${money(pp)} per plate</div><ul style="margin:8px 0;padding-left:18px;font-size:14px">${(c.meta.inc || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="row"><span class="grow"><span class="muted">${t('total')} · 25% deposit now</span><br><span class="price" style="font-size:18px">${money(pp * S.cat.g)}</span></span><button class="btn sm" data-act="pickc" data-a="${c.id}">${t('choose')}</button></div></div>`; }).join('')}</div><p class="foot">Sample caterers and prices.</p>`; };

SCR.rentals = () => { const n = days(S.rent.from,S.rent.to); const drv = S.rent.mode === 'driver'; const V = RENTS().flatMap(p => p.items.map(i => ({...i, pname:p.name, parea:p.area})));
 return `${hdr(t('rentals'))}<div class="form"><div class="seg"><button class="${drv?'on':''}" data-act="rmode" data-a="driver">${t('driver')}</button><button class="${drv?'':'on'}" data-act="rmode" data-a="self">${t('self')}</button></div>
<label class="field"><span>${t('pickup')}</span>${sel('rent.loc',Object.fromEntries(((CAT.countries[S.cc] || {}).rentLocs || [S.rent.loc]).map(x => [x, x])),S.rent.loc)}</label>
<div class="g2"><label class="field"><span>${t('from')}</span><input type="date" data-bind="rent.from" value="${esc(S.rent.from)}"></label><label class="field"><span>${t('to')}</span><input type="date" data-bind="rent.to" value="${esc(S.rent.to)}"></label></div></div>
<p class="muted" style="margin:0 16px 8px">${n} day${n>1?'s':''} · ${drv ? 'driver, fuel for 100 km a day included' : 'unlimited km, fuel not included'}</p>
<div class="list">${V.map(v => { const dis = !v.available || (drv && v.meta.self); const pd = v.price + (drv ? LU(CAT.driver_day) : 0); return `<button class="opt${dis?' soldout':''}" data-act="rpick" data-a="${v.id}"${dis?' disabled':''}><span class="av">${icon(v.meta.self?'key':'car',22)}</span><span class="grow"><b>${esc(v.name)}</b><span class="muted">${esc(v.meta.k || '')} · ${esc(v.pname)}${v.available ? '' : ' · Not available'}</span></span><span class="price">${money(pd * n)}</span></button>`; }).join('')}</div>`; };

SCR.delivery = () => { const k = MK().k; const L = x => Math.round(x * k / 10) * 10; const Z = CAT.sizes, P = CAT.speeds; const pr = L(Z[S.par.size][1] + P[S.par.spd][1]) + (S.par.cod ? L(CAT.fees.cod_fee) : 0);
 return `${hdr(t('send'))}<div class="form"><label class="field"><span>${t('pickup')}</span><input list="places" autocomplete="off" data-bind="par.from" value="${esc(S.par.from)}"></label><label class="field"><span>${t('drop')}</span><input list="places" autocomplete="off" data-bind="par.to" value="${esc(S.par.to)}"></label>${placeList()}</div>
<h2 class="sec" style="margin-top:4px">Size</h2><div class="chips wrap">${Z.map(([s],i) => `<button class="chip${S.par.size===i?' on':''}" data-act="psize" data-a="${i}">${esc(s)}</button>`).join('')}</div>
<h2 class="sec">Speed</h2><div class="list">${P.map(([s,p],i) => `<button class="opt${S.par.spd===i?' on':''}" data-act="pspd" data-a="${i}"><span class="grow"><b>${esc(s)}</b></span><span class="price">${money(L(p + Z[S.par.size][1]))}</span></button>`).join('')}
<div class="card"><label class="tg"><input type="checkbox" data-bind="par.cod"${S.par.cod?' checked':''}><span class="grow">Collect cash on delivery<div class="muted">For online sellers · paid out in 48 hours</div></span></label>${S.par.cod ? `<label class="field" style="margin-top:8px"><span>Amount to collect (${MK().cur})</span><input inputmode="numeric" data-bind="par.amt" value="${esc(S.par.amt)}"></label>` : ''}</div></div>
<div class="cta"><div class="sum">Delivery fee<b>${money(pr)}</b></div><button class="btn" data-act="pbook">Book pickup</button></div>`; };

// Who the order is for: you, or a family member in this country (their address, SMS updates to them).
function forFam(p) { if (!['food','pharmacy','rides','delivery','catering'].includes(p.service) || p.body.request_id) return ''; const fam = famHere(); if (!fam.length) return '';
  const cur = fam.find(f => f.id === +p.body.family_id);
  return `<h2 class="sec">${t('forfam')}</h2><div class="chips wrap">${[{id:0,name:S.me.name,relation:'Me'}, ...fam].map(f => `<button class="chip${(+p.body.family_id || 0) === f.id ? ' on' : ''}" data-act="pickfam" data-a="${f.id}">${f.id ? esc(first(f.name) + ' (' + f.relation + ')') : t('me')}</button>`).join('')}</div>${cur ? `<p class="muted" style="margin:8px 16px 0">${p.service === 'rides' ? 'Pickup at' : 'Delivered to'} ${esc(cur.address)}. ${esc(first(cur.name))} gets order updates by SMS${cur.phone ? ' on ' + esc(cur.phone) : ''}.</p>` : ''}`; }
SCR.pay = () => { const p = S.pend; if (!p) return SCR.home(); const q = S.quote; const b = p.body;
 const docs = RDOCS();
 const selfDrive = p.service === 'rentals' && b.mode === 'self'; const docsOk = (!selfDrive || RNEED().every(([k]) => b.docs[k])) && !(q && q.rx_problem);
 let extra = '';
 if (p.service === 'flights') { const APL = CAT.flights.AIRPORT_PLACE || {}; const here = c => (APL[c] || [])[0] === S.cc; const legs = (here(b.from) || here(b.to) ? 1 : 0) * (b.trip === 'return' ? 2 : 1); const AP = CAT.flights.airport || {car:4900,van:6900}; const tr = (q && q.details && q.details.transfers) || [];
   extra = `<h2 class="sec">Add to your trip</h2><div class="card m16">${Object.entries(CAT.flights.ADDONS).filter(([k]) => k !== 'pickup' || legs).map(([k,[l,pr,per]]) => `<label class="tg"><input type="checkbox" data-bind="pend.body.addons.${k}" data-rq="1"${b.addons[k]?' checked':''}><span class="grow">${esc(l)}${k === 'pickup' ? `<div class="muted">${legs > 1 ? 'To the airport when you leave, and home when you land' : here(b.from) ? 'From your home to the airport' : 'From the airport to your address'}</div>` : ''}</span><span class="price">${money(per === 'pax' ? pr * +b.pax : per === 'leg' ? (+b.pax > 4 ? AP.van : AP.car) * legs : pr)}</span></label>`).join('')}
${b.addons.pickup && legs ? `${placeList()}<label class="field" style="margin-top:10px"><span>Your address in ${esc(MK().n)}</span><input list="places" data-bind="pend.body.address" data-rq="1" value="${esc(b.address || '')}" placeholder="Street and area, e.g. Wellawatte"></label>${tr.map(x => `<div class="ln"><span>${icon('car',16)} ${x.dir === 'to_airport' ? 'Pickup at home' : 'Meet at ' + esc(x.airport) + ' arrivals'}</span><span>${esc(new Date(x.at).toLocaleString('en-GB',{timeZone:MK().tz || 'Asia/Colombo',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))}</span></div>`).join('')}<p class="muted" style="margin:6px 0 0">A Serendi driver is booked for each ride as soon as you pay. You will see their name and car on your booking.</p>` : ''}</div>`; }
 if (p.service === 'pharmacy' && q && q.needs_rx && q.needs_rx.length) { const mine = S.rxs.filter(x => x.verdict !== 'rejected');
   extra = `<h2 class="sec">Prescription needed</h2><div class="note">${esc(q.needs_rx.join(', '))} ${q.needs_rx.length > 1 ? 'need' : 'needs'} a prescription. Attach one that lists ${q.needs_rx.length > 1 ? 'them' : 'it'}. The pharmacist confirms before packing.</div>
<div class="card m16" style="margin-top:10px">${mine.length ? mine.map(x => `<label class="tg"><input type="radio" name="rxp" data-bind="pend.body.prescription_id" data-rq="1" value="${x.id}"${String(b.prescription_id) === String(x.id) ? ' checked' : ''}><span class="grow"><b>${esc(x.patient || '')}</b> · ${SR.when(x.created_at)}<div class="muted">${esc(((x.reading || {}).medicines || []).map(m => m.name).join(', ') || 'Prescription')}</div></span>${vpill(x.verdict)}</label>`).join('') : '<p class="muted" style="margin:0">You have no prescriptions uploaded yet.</p>'}
<button class="btn ghost" style="margin-top:10px" data-act="rxattachnew">${icon('camera',18)} Upload a new prescription</button></div>
${q.rx_problem && b.prescription_id ? `<p class="err">${esc(q.rx_problem)}</p>` : ''}`; }
 if (p.service === 'food') extra = `<div class="form" style="padding-bottom:0"><label class="field"><span>Deliver to</span><input list="places" data-bind="pend.body.address" data-rq="1" value="${esc(b.address)}"></label>${placeList()}</div>`;
 if (selfDrive) extra = `<h2 class="sec">Driving documents</h2><div class="note">${S.cc === 'LK' ? 'Sri Lankan law needs all three before you drive. No permit yet? Book the car with a driver.' : 'Upload your driving licence. Visitors also add an International Driving Permit. Or book the car with a driver.'} <button class="btn ghost sm" style="margin-top:8px" data-act="todriver">Switch to ${t('driver').toLowerCase()}</button></div><div class="card m16" style="margin-top:10px">${docs.map(([k,d]) => `<label class="up"><span class="grow">${d}</span>${b.docs[k] ? `<span class="pill">${icon('check',14)} Uploaded</span>` : `<span class="btn ghost sm">${icon('upload',16)} Upload</span>`}<input type="file" accept="image/*,.pdf" data-doc="${k}"></label>`).join('')}</div>
<div class="card m16" style="margin-top:10px"><label class="tg"><input type="checkbox" data-bind="pend.body.cdw" data-rq="1"${b.cdw?' checked':''}><span class="grow">Damage waiver<div class="muted">Cuts your excess to ${money(LU(15000))}</div></span><span class="price">${money(LU(CAT.cdw_day))}/day</span></label><div class="ln"><span class="muted">Refundable deposit, held on card</span><span class="price">${money(LU(25000))}</span></div></div>`;
 return `${hdr(t('review'))}${S.qerr ? `<p class="err">${esc(S.qerr)}</p>` : ''}<div class="card m16" style="margin-top:16px">${q ? `<b>${esc(q.title)}</b><div class="muted">${esc(q.sub)}</div><div style="margin-top:10px">${q.lines.map(([a,v]) => `<div class="ln"><span>${esc(a)}</span><span class="price">${v ? money(v, q.currency) : 'Free'}</span></div>`).join('')}<div class="ln tot"><span>${esc(q.label)}</span><span>${money(q.total, q.currency)}</span></div></div>${p.foot ? `<p class="muted" style="margin:6px 0 0">${esc(p.foot)}</p>` : ''}` : '<p class="muted">Checking the latest price…</p>'}</div>
${extra}${forFam(p)}<div style="height:12px"></div>${payOpts(p.cash && S.pay !== 'abroad', q)}
<div class="cta"><div class="sum">${q ? esc(q.label) : t('total')}<b>${q ? (S.pay === 'abroad' && q.abroad ? money(q.abroad.amount, q.abroad.currency) : money(q.total, q.currency)) : '–'}</b></div><button class="btn" data-act="paygen"${q && docsOk && !S.busy ? '' : ' disabled'}>${q && q.rx_problem ? (b.prescription_id ? 'Prescription does not match' : 'Attach a prescription') : !docsOk ? 'Upload 3 documents' : S.busy ? 'Placing…' : esc(p.btn || t('pay'))}</button></div>`; };

const slt = iso => new Date(iso).toLocaleString('en-GB',{timeZone:'Asia/Colombo',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function flightExtra(o) { const d = o.details || {}; const kids = MINE.filter(x => (x.details || {}).transfer_for === o.id).sort((x, y) => new Date(x.details.scheduled_at) - new Date(y.details.scheduled_at));
  return `<div class="card" style="margin-top:10px"><b>${d.trip === 'return' ? 'Your flights' : 'Your flight'}</b><div class="ln"><span>${esc(d.from)} → ${esc(d.to)}</span><span>${dd(d.date)}, ${esc(d.dep)}</span></div>${d.trip === 'return' ? `<div class="ln"><span>${esc(d.to)} → ${esc(d.from)}</span><span>${dd(d.ret)}, ${esc(d.ret_dep)}</span></div>` : ''}</div>
${kids.length ? `<div class="card" style="margin-top:10px"><b>Airport rides</b>${kids.map(k => `<button class="opt" style="margin-top:8px;width:100%" data-go="order" data-a="${k.id}"><span class="av" style="color:${SR.SVC.rides.c}">${icon('car',20)}</span><span class="grow"><b>${esc(k.title)}</b><span class="muted">${esc(slt(k.details.scheduled_at))} · ${k.driver_name ? `Driver: ${esc(k.driver_name)}, ${esc(k.driver_plate || '')}` : 'Finding your driver'}</span></span><span class="pill"${['cancelled'].includes(k.status) ? ' style="background:#fde8e6;color:#b42318"' : ''}>${esc(k.status === 'accepted' && k.details.scheduled_at ? 'Driver booked' : k.status_label)}</span></button>`).join('')}</div>` : ''}`; }
// ---------- live map ----------
const estKey = () => S.cc + '|' + S.ride.from + '|' + S.ride.to;
async function loadEst() { const k = estKey(); if (S.estBusy === k) return; S.estBusy = k; try { const e = await api('/rides/estimate', { from: S.ride.from, to: S.ride.to, country: S.cc }); S.est = { ...e, key: k }; } catch (er) { toast(er.message); } S.estBusy = null; if (S.scr === 'rides') render(true); }
const trackable = o => ['rides','delivery','food','pharmacy'].includes(o.service) && !['cancelled','rejected'].includes(o.status);
let CM = null;
function mapHost() {
  const ph = document.getElementById('cmap'); if (!ph || !window.L) return null;
  if (!CM) { const el = document.createElement('div'); el.className = 'cmapin'; ph.appendChild(el);
    const m = L.map(el, { zoomControl: false, attributionControl: true }).setView([6.9, 79.86], 13);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 19, subdomains: 'abcd', attribution: '© OpenStreetMap © CARTO' }).addTo(m);
    CM = { el, m, layer: L.layerGroup().addTo(m), fit: '' }; }
  else ph.appendChild(CM.el);
  setTimeout(() => CM && CM.m.invalidateSize(), 0); return CM;
}
const pinI = (cls, ch) => L.divIcon({ className: '', html: `<div class="mpin ${cls}"><b>${ch}</b></div>`, iconSize: [28, 28], iconAnchor: [14, 28] });
function drawMap(sp, key) {
  const c = mapHost(); if (!c) return; c.layer.clearLayers(); const all = [];
  const line = (pts, opt) => { if (pts && pts.length > 1) { L.polyline(pts, opt).addTo(c.layer); all.push(...pts.map(p => [p[0], p[1]])); } };
  line(sp.route, { color: '#4b3fd1', weight: 5, opacity: sp.onBoard || sp.done ? .35 : .85 });
  line(sp.pk, { color: '#ff8a1f', weight: 4, dashArray: '6 8' });
  line(sp.trail, { color: '#1d7a3e', weight: 5 });
  if (sp.pickup) { L.marker([sp.pickup.lat, sp.pickup.lng], { icon: pinI('pk', 'A') }).addTo(c.layer); all.push([sp.pickup.lat, sp.pickup.lng]); }
  if (sp.drop) { L.marker([sp.drop.lat, sp.drop.lng], { icon: pinI('dp', 'B') }).addTo(c.layer); all.push([sp.drop.lat, sp.drop.lng]); }
  if (sp.car && sp.car.lat != null) { L.marker([sp.car.lat, sp.car.lng], { zIndexOffset: 1000, icon: L.divIcon({ className: '', html: `<div class="mcar">${icon(sp.bike ? 'bolt' : 'car', 16)}</div>`, iconSize: [32, 32], iconAnchor: [16, 16] }) }).addTo(c.layer); all.push([sp.car.lat, sp.car.lng]); }
  if (all.length && c.fit !== key) { c.m.fitBounds(all, { padding: [30, 30], maxZoom: 16 }); c.fit = key; }
  else if (sp.follow && sp.car && sp.car.lat != null && !c.m.getBounds().pad(-0.15).contains([sp.car.lat, sp.car.lng])) c.m.panTo([sp.car.lat, sp.car.lng]);
}
function drawRidesMap() { const E = S.est && S.est.key === estKey() ? S.est : null; if (!E) { mapHost(); return; } drawMap({ route: E.route, pickup: E.pickup, drop: E.drop }, 'est:' + E.key); }
function drawOrderMap(o) { const k = S.trk && S.trk.id === o.id ? S.trk : null; const d = o.details || {};
  if (!k) { drawMap({ route: d.route, pickup: d.pickup, drop: d.drop }, 'ord:' + o.id); return; }
  drawMap({ route: k.route, pk: k.phase === 'to_pickup' ? k.pickup_route : null, trail: k.trail.map(p => [p[0], p[1]]), pickup: k.pickup, drop: k.drop, car: ['to_pickup','on_board'].includes(k.phase) ? k.driver : null, bike: k.driver && ['bike','tuk'].includes(k.driver.vehicle), onBoard: k.phase === 'on_board', done: k.phase === 'done', follow: true }, 'ord:' + o.id + ':' + (k.phase === 'on_board' ? 'ob' : k.phase));
}
const at = m => new Date(Date.now() + m * 60000).toTimeString().slice(0, 5);
function tinfo(o) {
  const k = S.trk && S.trk.id === o.id ? S.trk : null; const d = o.details || {}; const first = k && k.driver ? esc(k.driver.name.split(' ')[0]) : '';
  const shop = ['food','pharmacy'].includes(o.service); const place = esc(o.partner_name || d.from || 'the pickup');
  let h = '', p = '';
  if (!k) { h = 'Loading the live map…'; }
  else if (k.phase === 'searching') { h = shop ? `Your order is being prepared` : 'Finding the nearest driver'; p = d.km ? `Your route: ${(+d.km).toFixed(1)} km${d.min ? `, about ${d.min} min` : ''}.` : ''; }
  else if (k.phase === 'booked') { h = `${first} is booked for ${new Date(k.scheduled_at).toLocaleString('en-GB',{timeZone:'Asia/Colombo',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}`; p = 'You can follow the car here once your driver sets off.'; }
  else if (o.status === 'arrived') { h = `${first} has arrived`; p = `Meet your driver at the pickup point. ${esc(k.driver.vehicle || '')} · ${esc(k.driver.plate || '')}`; }
  else if (k.phase === 'to_pickup') { h = shop ? `${first} is going to ${place}` : `${first} is ${k.km_left != null ? (k.km_left < 0.2 ? 'almost there' : k.km_left + ' km away') : 'on the way'}`; p = k.eta_min != null ? (shop ? `About ${k.eta_min} min to the pickup.` : `Arrives in about ${k.eta_min} min, around ${at(k.eta_min)}.`) : ''; }
  else if (k.phase === 'on_board') { h = shop || o.service === 'delivery' ? 'Your order is on the way' : `On the way to ${esc(k.to || d.to || '')}`; p = k.eta_min != null ? `${k.km_left} km to go · about ${k.eta_min} min, arriving around ${at(k.eta_min)}.` : ''; }
  else if (k.phase === 'done') { h = 'Trip finished'; p = `${k.travelled_km} km driven. The green line shows the route taken.`; }
  return `<div class="tinfo"><b>${h}</b>${p ? `<div class="muted">${p}</div>` : ''}<div class="tlegend"><span><i style="background:#4b3fd1"></i>Your route</span>${k && k.phase === 'to_pickup' ? `<span><i style="background:#ff8a1f"></i>Driver to pickup</span>` : ''}${k && k.trail.length > 1 ? `<span><i style="background:#1d7a3e"></i>Driven so far</span>` : ''}</div></div>`;
}
async function loadTrack(id) { try { S.trk = await api(`/orders/${id}/track`); } catch (e) { return; } const o = ORD[id]; if (S.scr !== 'order' || +S.arg !== id || !o) return; const ti = document.getElementById('tinfo'); if (ti) ti.innerHTML = tinfo(o); drawOrderMap(o); }
setInterval(() => { if (S.scr === 'order' && ORD[S.arg] && trackable(ORD[S.arg]) && !(S.trk && S.trk.id === +S.arg && ['done','ended'].includes(S.trk.phase))) loadTrack(+S.arg); }, 4000);
SCR.order = () => { const o = ORD[S.arg]; if (!o) return `${hdr(t('myorder'))}<p class="empty">Loading…</p>`;
 const ended = ['cancelled','rejected'].includes(o.status); const done = ENDED.includes(o.status); const idx = o.flow.indexOf(o.status); const d = o.details || {};
 const moving = ['rides','food','delivery'].includes(o.service) && !done;
 const sub = { requested: 'Finding the nearest driver. Your fare is locked.', placed: o.service === 'food' ? 'Waiting for the restaurant to accept' : 'Finding a rider near you', pending: 'Waiting for the hotel to confirm', booked: o.service === 'flights' ? 'Our travel desk will issue your e-ticket shortly' : 'Waiting for the partner to confirm', accepted: o.service === 'rides' ? (d.scheduled_at && new Date(d.scheduled_at) - Date.now() > 90 * 60000 ? `Your driver is booked for ${slt(d.scheduled_at)}` : 'Your driver is on the way') : o.service === 'food' ? 'The kitchen has your order' : 'Rider is on the way to collect', preparing: 'The kitchen is cooking your food', ready: o.driver_id ? 'Your rider is collecting the food' : 'Ready. Matching a rider', picked_up: 'On the way to you', arrived: 'Your driver is waiting outside', on_trip: 'Enjoy the ride', paid: 'The pharmacist is preparing your order', packing: 'Your medicines are being packed' }[o.status] || '';
 const steps = o.flow.map((s,i) => `<li class="${ended ? '' : i < idx || (done && i === idx) ? 'done' : i === idx ? 'now' : ''}"><div>${esc(CAT.labels[s] || s)}</div></li>`).join('');
 const x = {flights:[['rides','Airport ride'],['hotels','Hotel for your trip']],hotels:[['rentals','Car with driver'],['food','Food at your stay']],rentals:[['hotels','Add a hotel'],['flights','Flights']],catering:[['rentals','Guest transport'],['hotels','Rooms for guests']],rides:[['food','Order food'],['delivery','Send a parcel']],food:[['rides','Book a ride'],['delivery','Send a parcel']],delivery:[['food','Order food'],['rides','Book a ride']],pharmacy:[['pharmacy','Pharmacy home'],['delivery','Send a parcel']]}[o.service];
 return `${hdr(`${t('myorder')} ${esc(o.ref)}`)}${trackable(o) ? `<div class="cmap tall" id="cmap"></div><div id="tinfo">${tinfo(o)}</div>` : ''}
<div style="padding:16px"><div class="row"><span class="av" style="color:${SR.SVC[o.service].c}">${icon(SR.SVC[o.service].i,22)}</span><div class="grow"><h2 style="margin:0;font-size:21px">${esc(o.status_label)}</h2>${sub && !done ? `<div class="muted">${esc(sub)}</div>` : ''}</div>${ended ? '<span class="pill" style="background:#fde8e6;color:#b42318">Ended</span>' : done ? '<span class="pill">Done</span>' : '<span class="pill">Live</span>'}</div>
${o.service === 'pharmacy' && d.rx && !done ? `<div class="note" style="margin:12px 0 0">Keep the original prescription ready. The rider checks it before handing over the medicines.</div>` : ''}
${d.recipient ? `<div class="note" style="margin:12px 0 0">${icon('heart',16)} For <b>${esc(d.recipient.name)}</b> (${esc(d.recipient.relation)}). Updates go to them by SMS${d.recipient.phone ? ' on ' + esc(d.recipient.phone) : ''}.</div>` : ''}
${o.service === 'rides' ? `<div class="promise"><span>Locked fare ${money(o.amount, o.currency)}</span><span>Cancellation guarantee</span></div>` : ''}
${o.driver_name ? `<div class="card row" style="margin-top:14px"><span class="av">${esc(o.driver_name.split(' ').map(w => w[0]).join('').slice(0,2))}</span><div class="grow"><b>${esc(o.driver_name)}</b><div class="muted">${esc(o.driver_vehicle || '')} · ${esc(o.driver_plate || '')}</div></div><button class="ib" data-act="toast" data-a="Calling through a masked number (demo)." aria-label="Call">${icon('phone',20)}</button></div>` : ''}
${ended ? '' : `<ul class="steps" style="margin-top:16px">${steps}</ul>`}
<div class="card" style="margin-top:6px"><b>${esc(o.title)}</b><div class="muted">${esc(o.sub)}</div><div style="margin-top:8px">${(d.lines || []).map(([a,v]) => `<div class="ln"><span>${esc(a)}</span><span class="price">${v ? money(v, o.currency) : 'Free'}</span></div>`).join('')}<div class="ln tot"><span>${o.service === 'catering' ? 'Deposit paid' : o.pay_method === 'cash' ? 'Pay in cash' : 'Paid'}</span><span>${money(o.service === 'flights' && (d.transfer_ids || []).length ? (d.lines || []).reduce((t, l) => t + l[1], 0) : o.amount, o.currency)}</span></div></div><p class="muted" style="margin:6px 0 0">${esc(PAYL[o.pay_method] || o.pay_method)}${o.pay_method === 'abroad' && o.pay_amount ? ` · ${money(o.pay_amount, o.pay_currency)} charged to your card` : ''}${o.service === 'catering' ? ` · Balance ${money(d.balance || 0, o.currency)} due ${dd(shift(d.date,-7))}` : ''}${o.service === 'rentals' && d.deposit_hold ? ` · ${money(d.deposit_hold, o.currency)} deposit held on card` : ''}</p></div>
${o.service === 'flights' ? flightExtra(o) : ''}${o.service === 'catering' && !ended ? `<div class="card" style="margin-top:10px"><b>Event planner</b><ul class="steps" style="margin-top:10px"><li class="done"><div>Deposit paid</div></li><li class="${['confirmed','tasting','completed'].includes(o.status)?'done':''}"><div>Caterer confirms</div></li><li class="${['tasting','completed'].includes(o.status)?'done':''}"><div>Menu tasting · ${dd(shift(d.date,-21))}</div></li><li><div>Final headcount and balance · ${dd(shift(d.date,-7))}</div></li><li class="${o.status==='completed'?'done':''}"><div>Event day · ${dd(d.date)}</div></li></ul></div>` : ''}
<h2 class="sec" style="margin:18px 0 8px">Updates</h2><div class="card">${(o.events || []).slice().reverse().map(e => `<div class="ev"><time>${SR.when(e.created_at)}</time><span>${esc(CAT.labels[e.status] || e.status)}${e.note ? ` · ${esc(e.note)}` : ''}</span></div>`).join('') || '<p class="muted">No updates yet.</p>'}</div>
${o.status === o.flow[0] ? `<button class="btn" style="margin-top:12px;background:transparent;color:#b42318;border:1.5px solid currentColor" data-act="cancel" data-a="${o.id}">${t('cancel')}</button>` : ''}
<h2 class="sec" style="margin:18px 0 10px">Complete your plans</h2><div class="g2">${x.map(([k,l]) => `<button class="opt" data-go="${k}" data-root="1"><span class="av" style="color:${SR.SVC[k].c}">${icon(SR.SVC[k].i,20)}</span><b style="font-size:14px">${l}</b></button>`).join('')}</div>
<div style="height:12px"></div><button class="btn ghost" data-go="support">${icon('chat',18)} ${t('support')}</button><div style="height:8px"></div><button class="btn ghost" data-go="home" data-root="1">${t('gohome')}</button></div>`; };

SCR.trips = () => `<header class="ah"><h1 style="padding-left:6px">${t('trips')}</h1></header><div class="list" style="padding-top:16px">${MINE.length ? MINE.map(o => `<button class="opt" data-go="order" data-a="${o.id}"><span class="av" style="color:${SR.SVC[o.service].c}">${icon(SR.SVC[o.service].i,22)}</span><span class="grow"><b>${esc(o.title)}</b><span class="muted">${esc(o.sub)}</span></span><span style="text-align:right"><span class="price">${money(o.amount, o.currency)}</span><br><span class="pill"${['cancelled','rejected'].includes(o.status)?' style="background:#fde8e6;color:#b42318"':''}>${esc(o.status_label)}</span></span></button>`).join('') : '<p class="empty">No bookings yet.</p>'}</div>`;

SCR.wallet = () => { const nxt = S.me.points >= 5000 ? 10000 : S.me.points >= 2000 ? 5000 : 2000; const pct = Math.min(100, S.me.points / nxt * 100);
 return `<header class="ah"><h1 style="padding-left:6px">${t('wallet')}</h1></header><div class="bal"><span>${t('balance')}</span><b>${money(S.me.wallet, 'LKR')}</b><div class="g2">${[1000,5000].map(v => `<button class="btn sm" style="width:100%" data-act="top" data-a="${v}">${icon('plus',16)} ${money(v, 'LKR')}</button>`).join('')}</div></div>
<div class="card m16"><div class="row"><b class="grow">${esc(S.me.tier)} member</b><span class="price">${S.me.points.toLocaleString('en-US')} ${t('points')}</span></div><div class="bar"><i style="width:${pct}%"></i></div><div class="muted">${(nxt - S.me.points).toLocaleString('en-US')} points to the next tier · 1 point for every Rs 100</div></div>
<div class="card m16" style="margin-top:12px;border-color:#1d7a3e"><div class="row"><span class="av" style="color:#1d7a3e">${icon('crown',22)}</span><div class="grow"><b>${t('pass')}</b><div class="muted">Free food delivery, member offers on rides and stays</div></div></div><button class="btn" style="margin-top:10px;background:#1d7a3e" data-act="pass">${S.me.pass ? icon('check',18) + ' Member · tap to cancel' : 'Join for ' + money(CAT.pass_price) + ' a month'}</button></div>
<h2 class="sec">Wallet activity</h2><div class="list">${S.tx.length ? S.tx.map(x => `<div class="row card"><span class="grow"><b style="font-size:14px">${esc(x.note || x.kind)}</b><div class="muted">${SR.when(x.created_at)}</div></span><span class="price" style="color:${x.amount > 0 ? 'var(--ok)' : 'inherit'}">${x.amount > 0 ? '+' : '−'}${money(Math.abs(x.amount), 'LKR')}</span></div>`).join('') : '<p class="muted">No wallet activity yet.</p>'}</div>`; };

SCR.account = () => `<header class="ah"><h1 style="padding-left:6px">${t('account')}</h1></header><div class="card m16 row" style="margin-top:16px"><span class="av">${esc(S.me.name.split(' ').map(w => w[0]).join('').slice(0,2))}</span><div class="grow"><b>${esc(S.me.name)}</b><div class="muted">${esc(S.me.phone)} · ${esc(S.me.tier)}</div></div></div>
<h2 class="sec">${t('market')}</h2><div class="chips wrap">${Object.values(CAT.countries).filter(c => c.open).map(c => `<button class="chip${S.cc===c.cc?' on':''}" data-act="setmkt" data-a="${c.cc}">${c.flag} ${esc(c.n)}</button>`).join('')}</div>
<h2 class="sec">${t('lang')}</h2><div class="chips wrap">${LANGS.map(([k,l]) => `<button class="chip${S.lang===k?' on':''}" data-act="lang" data-a="${k}">${l}</button>`).join('')}</div>
<h2 class="sec">${t('currency')}</h2><div class="seg m16"><button class="${S.cur!=='USD'?'on':''}" data-act="cur" data-a="LKR">${esc(MK().cur)} (${esc(MK().sym)})</button><button class="${S.cur==='USD'?'on':''}" data-act="cur" data-a="USD">USD ($)</button></div><p class="muted" style="margin:6px 16px 0">USD prices use approximate demo exchange rates.</p>
<h2 class="sec">${t('family')}</h2><div class="list">${S.fam.filter(f => f.relation !== 'Me').map(f => `<div class="opt"><span class="av">${icon('heart',20)}</span><span class="grow"><b>${esc(f.name)}</b><span class="muted">${esc(f.relation)} · ${esc(f.address || '')}${f.phone ? ' · ' + esc(f.phone) : ''}</span></span><span>${(CAT.countries[f.country || 'LK'] || {}).flag || ''}</span></div>`).join('') || '<p class="muted">Add family to order for them from anywhere.</p>'}<button class="btn ghost" data-act="famadd">${icon('plus',18)} Add family in ${esc(MK().n)}</button></div>
<div style="height:12px"></div><div class="list"><button class="opt" data-go="support"><span class="av">${icon('chat',20)}</span><span class="grow"><b>${t('support')}</b><span class="muted">A human replies within 3 minutes, in English, Sinhala or Tamil</span></span></button>
<a class="opt" href="/partner/" target="_blank" rel="noopener" style="text-decoration:none"><span class="av">${icon('store',20)}</span><span class="grow"><b>Become a partner</b><span class="muted">Hotels, restaurants, caterers, rental firms</span></span></a>
<a class="opt" href="/driver/" target="_blank" rel="noopener" style="text-decoration:none"><span class="av">${icon('car',20)}</span><span class="grow"><b>Drive with Serendi</b><span class="muted">10–12% commission, weekly payouts</span></span></a>
<button class="opt" data-act="signout"><span class="av">${icon('logout',20)}</span><span class="grow"><b>${t('signout')}</b></span></button></div><p class="foot">Serendi by Global Travel Zone · demo</p>`;

SCR.support = () => `${hdr(t('support'))}<div class="chat" id="chat">${S.msgs.length ? S.msgs.map(m => `<div class="msg${m.from_role==='customer'?' me':''}">${esc(m.body)}<small>${esc(m.from_role==='customer'?'You':m.author)} · ${SR.when(m.created_at)}</small></div>`).join('') : '<p class="muted">Ask us anything about a booking. Our team answers within 3 minutes.</p>'}</div>
<form class="cta" id="sf"><input id="sm" placeholder="${t('typemsg')}" aria-label="${t('typemsg')}" autocomplete="off" style="flex:1"><button class="btn" style="flex:none;width:auto" type="submit">${icon('send',18)} ${t('sendmsg')}</button></form>`;

// ---------- pharmacy ----------
const VERD = { valid: ['Valid prescription', '#0f7a4a', '#e2f5ea', 'check'], review: ['Needs pharmacist review', '#8a4b00', '#fff1dc', 'eye'], rejected: ['Not accepted', '#b42318', '#fde8e6', 'x'] };
const vpill = v => `<span class="pill" style="background:${VERD[v][2]};color:${VERD[v][1]}">${VERD[v][0]}</span>`;
const forName = () => { const f = S.fam.find(x => x.id === S.rxFor); return f ? f.name : S.me.name; };
const forAddr = () => { const f = S.fam.find(x => x.id === S.rxFor); return f && f.address && (f.country || 'LK') === S.cc ? f.address : MKT_DEF[S.cc].addr; };
SCR.pharmacy = () => { const due = S.rems;
 return `${hdr(t('pharmacy'))}<div class="note" style="margin-top:14px"><b>Licensed pharmacies only.</b> Every prescription is checked automatically, then confirmed by a registered pharmacist. Controlled medicines are never delivered.</div>
<h2 class="sec">For</h2><div class="chips wrap">${S.fam.filter(f => f.relation === 'Me' || (f.country || 'LK') === S.cc).map(f => `<button class="chip${S.rxFor===f.id?' on':''}" data-act="rxfor" data-a="${f.id}">${esc(f.relation === 'Me' ? 'Me' : f.name.split(' ')[0] + ' (' + f.relation + ')')}</button>`).join('')}<button class="chip" data-act="addfam">${icon('plus',14)} Add family</button></div>
${S.famForm ? `<form class="card m16" id="famf" style="margin-top:10px"><label class="field"><span>Name</span><input id="fn" required placeholder="e.g. Kusum Perera"></label><label class="field" style="margin-top:8px"><span>Relation</span><input id="fr" placeholder="Mother"></label><label class="field" style="margin-top:8px"><span>Delivery address in ${esc(MK().n)}</span><input id="fa" list="places" placeholder="${esc(MKT_DEF[S.cc].addr)}"></label><label class="field" style="margin-top:8px"><span>Mobile number, for SMS updates</span><input id="fp" inputmode="tel" placeholder="${{LK:'+94 77',PK:'+92 300',BD:'+880 17',IN:'+91 94'}[S.cc]}"></label>${placeList()}<button class="btn" style="margin-top:10px" type="submit">Save</button></form>` : ''}
<div class="m16" style="margin-top:14px"><button class="btn" data-go="rxup">${icon('camera',20)} ${t('upload')} for ${esc(first(forName()))}</button></div>
${due.length ? `<h2 class="sec">Refills due</h2><div class="list">${due.map(r => `<div class="card"><div class="row"><span class="av" style="color:#0f8a6a">${icon('bell',20)}</span><div class="grow"><b>${esc(r.title)}</b><div class="muted">${r.days_left <= 0 ? 'Due today' : 'Due in ' + r.days_left + ' day' + (r.days_left === 1 ? '' : 's')}</div></div></div><div class="row" style="margin-top:10px">${r.prescription_id ? `<button class="btn sm" data-go="rx" data-a="${r.prescription_id}">Reorder</button>` : ''}<button class="btn ghost sm" data-act="remdone" data-a="${r.id}">Dismiss</button></div></div>`).join('')}</div>` : ''}
<h2 class="sec">Your prescriptions</h2><div class="list">${S.rxs.length ? S.rxs.map(x => `<button class="opt" data-go="rx" data-a="${x.id}"><span class="av" style="color:#0f8a6a">${icon('pill',22)}</span><span class="grow"><b>${esc(x.patient || '')}</b><span class="muted">${SR.when(x.created_at)} · ${esc((x.reading && x.reading.prescriber_name) || 'Prescription')}</span><br>${vpill(x.verdict)}</span></button>`).join('') : '<p class="muted">No prescriptions yet.</p>'}</div>
<h2 class="sec">Shop without a prescription</h2><div class="list">${PHARMS().map(p => `<button class="opt" data-go="pstore" data-a="${p.id}"><span class="av" style="color:#0f8a6a">${icon('store',22)}</span><span class="grow"><b>${esc(p.name)}</b><span class="muted">${esc(p.area)} · ${esc(p.meta.hours || '')}</span><br><span class="muted" style="font-size:12px">${esc(p.meta.licence || '')}</span></span>${star(p.rating)}</button>`).join('')}</div><p class="foot">Sample pharmacies and prices for demonstration.</p>`; };

SCR.rxup = () => { const f = S.rxFile;
 return `${hdr(t('upload'))}<div style="padding:16px"><p class="muted" style="margin:0 0 12px">For <b>${esc(forName())}</b>. Take a clear photo of the whole prescription in good light, or upload a PDF.</p>
${f ? `<div class="card" style="text-align:center">${f.mime === 'application/pdf' ? `<div style="padding:30px">${icon('ticket',40)}<p><b>PDF selected</b></p></div>` : `<img src="${f.preview}" alt="Prescription preview" style="max-width:100%;max-height:360px;border-radius:10px">`}${f.sample ? `<p class="muted" style="margin:8px 0 0">Demo sample: ${esc({ valid: 'valid prescription', expired: 'expired prescription', controlled: 'controlled medicines', noreg: 'missing SLMC number and signature' }[f.sample])}</p>` : ''}</div>
<button class="btn" style="margin-top:12px" data-act="rxcheck"${S.busy ? ' disabled' : ''}>${S.busy ? 'Checking the prescription…' : icon('shield',20) + ' Check prescription'}</button><button class="btn ghost" style="margin-top:8px" data-act="rxclear">Choose another</button>`
 : `<label class="btn" style="cursor:pointer">${icon('camera',20)} Take photo or choose file<input type="file" id="rxfile" accept="image/*,application/pdf" style="display:none"></label>
<h2 class="sec" style="margin:22px 0 8px">No prescription handy? Try a demo sample</h2><div class="g2">${[['valid','Valid'],['expired','Expired'],['controlled','Controlled medicine'],['noreg','No SLMC number']].map(([k,l]) => `<button class="opt" data-act="rxsample" data-a="${k}"><b style="font-size:14px">${l}</b></button>`).join('')}</div>`}
<div class="card" style="margin-top:16px"><b>What we check</b><ul style="margin:6px 0 0;padding-left:18px;font-size:14px;line-height:1.7"><li>It is a real prescription and readable</li><li>Doctor's name and SLMC registration number</li><li>Date within ${CAT.rx_valid_days} days</li><li>Patient name, signature or stamp</li><li>No controlled medicines, no signs of editing</li><li>Not already dispensed</li></ul><p class="muted" style="margin:6px 0 0">${CAT.ai_check ? 'Read automatically by AI.' : 'Demo mode: automatic reading works on the samples. Add an AI key on the server to read real photos.'} A registered pharmacist always confirms.</p></div></div>`; };

SCR.rx = () => { const x = S.rxd; if (!x || x.id !== Number(S.arg)) return `${hdr('Prescription')}<p class="empty">Loading…</p>`;
 const V = VERD[x.verdict]; const r = x.reading || {}; const reqs = x.requests || []; const ok = x.verdict !== 'rejected'; const acc = reqs.find(q => q.status === 'accepted');
 return `${hdr('Prescription')}<div style="padding:16px">
<div style="background:${V[2]};color:${V[1]};border-radius:16px;padding:14px 16px" role="status"><div class="row"><span>${icon(V[3],26,2.4)}</span><div class="grow"><b style="font-size:18px">${V[0]}</b><div style="font-size:14px">${esc(x.reason || '')}</div></div></div></div>
<div class="card" style="margin-top:12px;padding:8px;text-align:center"><img id="rximg" alt="Uploaded prescription" style="max-width:100%;max-height:300px;border-radius:10px;display:block;margin:0 auto"></div>
<h2 class="sec" style="margin:16px 0 8px">Checks</h2><div class="card">${(x.checks || []).map(c => `<div class="ev"><span style="flex:none;color:${c.state==='pass'?'#0f7a4a':c.state==='warn'?'#8a4b00':'#b42318'}">${icon(c.state==='pass'?'check':c.state==='warn'?'eye':'x',18,2.4)}</span><span><b>${esc(c.label)}</b><br><span class="muted">${esc(c.detail)}</span></span></div>`).join('')}<p class="muted" style="margin:8px 0 0">Checked ${esc(x.source === 'ai' ? 'by AI' : x.source === 'demo sample' ? 'on a demo sample' : 'by the pharmacist only')}. A registered pharmacist confirms before dispensing.</p></div>
${(r.medicines || []).length ? `<h2 class="sec" style="margin:16px 0 8px">What we read</h2><div class="card"><div class="muted">${esc(r.prescriber_name || 'Doctor not read')}${r.prescriber_reg_no ? ' · SLMC ' + esc(r.prescriber_reg_no) : ''}${r.date ? ' · ' + dd(r.date) : ''}</div><ul style="margin:8px 0 0;padding-left:18px">${r.medicines.map(m => `<li><b>${esc(m.name)}</b> ${esc(m.strength || '')}<span class="muted"> ${esc([m.dose, m.duration].filter(Boolean).join(', '))}</span></li>`).join('')}</ul></div>` : ''}
${ok && S.rxReturn && S.pend ? `<button class="btn" style="margin-top:14px" data-act="rxattach">${icon('check',18)} Attach to my order</button>` : ''}
${!ok ? `<button class="btn" style="margin-top:14px" data-go="rxup">${icon('camera',20)} Upload a different prescription</button>` : ''}
${ok && !reqs.length ? `<h2 class="sec" style="margin:18px 0 8px">Send to pharmacies</h2><p class="muted" style="margin:0 0 8px">Pick up to 5. Each one is alerted, reads the prescription and sends you a price. You choose the best.</p><div class="list" style="padding:0">${CAT.pharmacies.map(p => `<label class="opt${S.rxSel.has(p.id)?' on':''}"><input type="checkbox" data-rxsel="${p.id}"${S.rxSel.has(p.id)?' checked':''} style="width:22px;height:22px;min-height:0;accent-color:#4b3fd1;flex:none"><span class="grow"><b>${esc(p.name)}</b><span class="muted">${esc(p.area)} · ${esc(p.meta.hours || '')}</span><br><span class="muted" style="font-size:12px">${esc(p.meta.licence || '')}</span></span>${star(p.rating)}</label>`).join('')}</div>
<label class="field" style="margin-top:12px"><span>Deliver to</span><input data-bind="rxAddr" list="places" value="${esc(S.rxAddr || forAddr())}"></label>${placeList()}
<button class="btn" style="margin-top:12px" data-act="rxsend"${S.rxSel.size ? '' : ' disabled'}>${icon('send',18)} Send to ${S.rxSel.size || ''} pharmac${S.rxSel.size === 1 ? 'y' : 'ies'}</button>` : ''}
${reqs.length ? `<h2 class="sec" style="margin:18px 0 8px">Pharmacy replies</h2><div class="list" style="padding:0">${reqs.map(q => { const qt = q.quote || {}; const items = qt.items || []; const avail = items.filter(i => i.available !== false); const sub = avail.reduce((a, i) => a + i.qty * i.price, 0);
   const st = { new: ['Waiting for the pharmacist', ''], quoted: ['Price ready', 'ok'], declined: ['Declined', 'bad'], accepted: ['You chose this', 'ok'], closed: ['Closed', ''] }[q.status] || [q.status, ''];
   return `<div class="card"><div class="row"><b class="grow">${esc(q.pharmacy)}</b><span class="pill"${st[1]==='ok'?' style="background:#e2f5ea;color:#0f7a4a"':st[1]==='bad'?' style="background:#fde8e6;color:#b42318"':''}>${st[0]}</span></div><div class="muted">${esc(q.area)} · ${esc(q.licence || '')}</div>
${q.status === 'declined' ? `<p class="muted" style="margin:8px 0 0">${esc(qt.reason || '')}</p>` : ''}
${items.length ? `<div style="margin-top:8px">${items.map(i => `<div class="ln"><span${i.available === false ? ' style="text-decoration:line-through;opacity:.6"' : ''}>${i.qty} × ${esc(i.name)}${i.available === false ? ' (out of stock)' : ''}</span><span class="price">${i.available === false ? '' : money(i.qty * i.price)}</span></div>`).join('')}<div class="ln"><span>Delivery</span><span class="price">${S.me.pass ? 'Free' : 'By distance, at checkout'}</span></div><div class="ln tot"><span>Medicines</span><span>${money(sub)}</span></div>${qt.note ? `<p class="muted" style="margin:6px 0 0">Pharmacist: ${esc(qt.note)}</p>` : ''}</div>` : ''}
${q.status === 'quoted' && !acc ? `<button class="btn" style="margin-top:10px" data-act="rxaccept" data-a="${q.id}">${t('choose')} · ${money(sub)} + delivery</button>` : ''}
${q.status === 'accepted' && q.order_id ? `<button class="btn ghost" style="margin-top:10px" data-go="order" data-a="${q.order_id}">${t('track')}</button>` : ''}</div>`; }).join('')}</div>
${!acc ? `<button class="btn ghost" style="margin-top:12px" data-act="rxmore">Send to more pharmacies</button>` : `<button class="btn ghost" style="margin-top:12px" data-act="remind">${icon('bell',18)} Remind me to refill in 30 days</button>`}` : ''}
</div>`; };

SCR.pstore = () => { const p = CAT.pharmacies.find(x => x.id === Number(S.arg)) || PHARMS()[0]; const c = S.pcart.pid === p.id ? Object.values(S.pcart.items).reduce((a,b) => a + b, 0) : 0; const sum = p.items.reduce((a,i) => a + i.price * (S.pcart.pid === p.id ? (S.pcart.items[i.id] || 0) : 0), 0);
 return `${hdr(esc(p.name))}<div style="padding:16px"><div class="muted">${esc(p.area)} · ${esc(p.meta.hours || '')} · ${esc(p.meta.licence || '')}</div><p class="muted" style="margin:6px 0 0">Items marked <b>Prescription needed</b> ask you to attach a prescription at checkout. Everything else orders straight away.</p></div>
<div class="list">${p.items.map(i => { const q = S.pcart.pid === p.id ? (S.pcart.items[i.id] || 0) : 0; return `<div class="opt${i.available?'':' soldout'}"><span class="grow"><b>${esc(i.name)}</b><span class="muted">${i.available ? money(i.price) : 'Out of stock'}</span>${i.meta && i.meta.rx_required ? '<br><span class="pill" style="background:#fff1dc;color:#8a4b00">Prescription needed</span>' : ''}</span>${!i.available ? '' : q ? `<span class="stp"><button data-act="pqty" data-a="${p.id}|${i.id}|-1" aria-label="Remove one">${icon('minus',16)}</button><b>${q}</b><button data-act="pqty" data-a="${p.id}|${i.id}|1" aria-label="Add one">${icon('plus',16)}</button></span>` : `<button class="btn ghost sm" data-act="pqty" data-a="${p.id}|${i.id}|1">${icon('plus',16)} ${t('add')}</button>`}</div>`; }).join('')}</div>
${c ? `<div class="cta"><div class="sum">${c} item${c>1?'s':''}<b>${money(sum)}</b></div><button class="btn" data-act="pbuy">${t('cart')}</button></div>` : '<p class="foot">Sample products and prices.</p>'}`; };

// Demo sample prescription drawn on a canvas, so the upload is a real image.
function drawSample(kind, patient) {
  const c = document.createElement('canvas'); c.width = 900; c.height = 1200; const g = c.getContext('2d');
  g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 900, 1200); g.fillStyle = '#e8f1fb'; g.fillRect(0, 0, 900, 150);
  g.fillStyle = '#173a6b'; g.font = '38px Georgia'; g.fillText('Lakeside Medical Centre', 50, 70);
  g.font = '22px Arial'; g.fillStyle = '#33507a'; g.fillText('Dr. A. M. Senanayake MBBS (Col)' + (kind === 'noreg' ? '' : '  ·  SLMC Reg. No. 23456'), 50, 112);
  const d = new Date(Date.now() - (kind === 'expired' ? 62 : 0) * 864e5); const ds = String(d.getDate()).padStart(2,'0') + '/' + String(d.getMonth()+1).padStart(2,'0') + '/' + d.getFullYear();
  g.fillStyle = '#222'; g.font = '24px Arial'; g.fillText('Name: ' + patient, 50, 210); g.fillText('Age: 58', 50, 250); g.fillText('Date: ' + ds, 600, 210);
  g.fillStyle = '#173a6b'; g.font = '64px Georgia'; g.fillText('℞', 50, 340);
  const meds = kind === 'controlled' ? ['Tramadol 50 mg  1 tab tds  x 10 days', 'Diazepam 5 mg  1 tab nocte  x 10 days'] : ['Amlodipine 5 mg  1 tab daily  x 30 days', 'Metformin 500 mg  1 tab bd  x 30 days', 'Atorvastatin 20 mg  1 tab nocte  x 30 days'];
  g.fillStyle = '#1b2a8f'; g.font = 'italic 34px Georgia'; meds.forEach((m, i) => g.fillText(m, 80, 440 + i * 80));
  if (kind !== 'noreg') { g.strokeStyle = '#1b2a8f'; g.lineWidth = 4; g.beginPath(); g.moveTo(560, 1010); g.bezierCurveTo(600, 950, 640, 1040, 680, 990); g.bezierCurveTo(720, 950, 740, 1030, 780, 980); g.stroke(); g.strokeStyle = '#7a3fa0'; g.beginPath(); g.arc(700, 1080, 62, 0, Math.PI * 2); g.stroke(); g.fillStyle = '#7a3fa0'; g.font = '18px Arial'; g.textAlign = 'center'; g.fillText('SLMC 23456', 700, 1088); }
  const url = c.toDataURL('image/jpeg', 0.88); return { mime: 'image/jpeg', data: url.split(',')[1], preview: url, sample: kind };
}
function readFile(file) {
  return new Promise((resolve, reject) => {
    if (file.size > 15e6) return reject(new Error('That file is too large. Keep it under 15 MB.'));
    const fr = new FileReader(); fr.onerror = () => reject(new Error('Could not read the file'));
    if (file.type === 'application/pdf') { fr.onload = () => { const u = fr.result; if (u.length > 8e6) return reject(new Error('The PDF is too large. Keep it under 6 MB.')); resolve({ mime: 'application/pdf', data: u.split(',')[1], preview: null }); }; return fr.readAsDataURL(file); }
    if (!file.type.startsWith('image/')) return reject(new Error('Upload a photo or a PDF'));
    fr.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const u = c.toDataURL('image/jpeg', 0.85); resolve({ mime: 'image/jpeg', data: u.split(',')[1], preview: u }); }; im.onerror = () => reject(new Error('That image could not be opened')); im.src = fr.result; };
    fr.readAsDataURL(file);
  });
}
async function loadPharm(){ try { [S.fam, S.rxs, S.rems] = await Promise.all([api('/family'), api('/rx/mine'), api('/reminders')]); if (!S.rxFor && S.fam.length) { const me = S.fam.find(f => f.relation === 'Me'); S.rxFor = me ? me.id : null; } } catch (e) {} }
async function loadRx(id){ try { S.rxd = await api('/rx/' + id); if (S.scr === 'rx' && Number(S.arg) === S.rxd.id) { render(true); showRxImg(); } } catch (e) { toast(e.message); } }
async function showRxImg(){ const el = document.getElementById('rximg'); if (!el || !S.rxd) return; try { const b = await SR.img('/rx/' + S.rxd.id + '/file'); el.src = b.url; } catch (e) { el.alt = 'Could not load the image'; } }

// ---------- engine ----------
const view = document.getElementById('view'), tabs = document.getElementById('tabs'), phone = document.getElementById('phone');
const toast = m => SR.toast(m);
function render(keep){
  if (!S.me || !CAT) return;
  const y = view.scrollTop;
  view.innerHTML = (SCR[S.scr] || SCR.home)();
  view.scrollTop = keep ? y : 0;
  const isTab = TABS.some(x => x[0] === S.scr);
  tabs.classList.toggle('hide', !isTab);
  tabs.innerHTML = TABS.map(([k,i]) => `<button class="${S.scr===k?'on':''}" data-go="${k}" data-root="1"${S.scr===k?' aria-current="page"':''}>${icon(i,22)}<span>${t(k)}</span></button>`).join('');
  phone.classList.toggle('dark-top', S.scr === 'home');
  document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ur' ? 'rtl' : 'ltr';
  document.querySelectorAll('#sideLang button').forEach(b => b.classList.toggle('on', b.dataset.a === S.lang));
  if (S.scr === 'support') { const c = document.getElementById('chat'); if (c) view.scrollTop = view.scrollHeight; }
  if (S.scr === 'rx') showRxImg();
  if (S.scr === 'rides') { if (!S.est || S.est.key !== estKey()) loadEst(); drawRidesMap(); }
  if (S.scr === 'order' && ORD[S.arg] && trackable(ORD[S.arg])) { drawOrderMap(ORD[S.arg]); if (!S.trk || S.trk.id !== +S.arg || S.trk.status !== ORD[S.arg].status || (ORD[S.arg].driver_id && !S.trk.driver)) loadTrack(+S.arg); }
}
function go(scr, arg, root){
  if (root) S.stack = scr === 'home' ? [] : [['home',null]]; else S.stack.push([S.scr,S.arg]);
  S.scr = scr; S.arg = arg ?? null; render();
  if (TOP.includes(scr) && location.hash.slice(1) !== scr) { try { history.replaceState(null,'','#' + scr); } catch(e) {} }
  if (scr === 'wallet') api('/wallet/tx').then(x => { S.tx = x; if (S.scr === 'wallet') render(true); }).catch(() => {});
  if (scr === 'support') api('/support').then(x => { S.msgs = x; if (S.scr === 'support') render(true); }).catch(() => {});
  if (scr === 'trips') loadMine().then(() => S.scr === 'trips' && render(true));
  if (scr === 'order' && !(ORD[S.arg] && ORD[S.arg].events)) api('/orders/' + S.arg).then(o => { ORD[o.id] = o; if (S.scr === 'order') render(true); }).catch(e => toast(e.message));
  if (scr === 'pay') { requote(); if (S.pend && S.pend.service === 'pharmacy') api('/rx/mine').then(x => { S.rxs = x; if (S.scr === 'pay') render(true); }).catch(() => {}); }
  if (scr === 'pharmacy') loadPharm().then(() => S.scr === 'pharmacy' && render(true));
  if (scr === 'rxup' && !S.fam.length) loadPharm().then(() => S.scr === 'rxup' && render(true));
  if (scr === 'rx') { S.rxSel = new Set(); S.rxAddr = ''; if (S.rxd && S.rxd.id === Number(S.arg)) showRxImg(); loadRx(S.arg); }
}
function back(){ const p = S.stack.pop(); if (p) { S.scr = p[0]; S.arg = p[1]; render(); } else go('home',null,true); }
async function loadMine(){ MINE = await api('/orders/mine'); for (const o of MINE) { const prev = ORD[o.id]; ORD[o.id] = { ...o, events: prev && prev.events }; } }
async function refreshMe(){ try { S.me = await api('/me'); } catch(e) {} }
let qn = 0;
function requote(){ const p = S.pend; if (!p) return; const my = ++qn; S.quote = null; S.qerr = ''; api('/quote', { service: p.service, ...p.body, pay_currency: S.pay === 'abroad' ? S.payCur : undefined }).then(q => { if (my !== qn) return; S.quote = q; if (S.scr === 'pay') render(true); }).catch(e => { if (my !== qn) return; S.qerr = e.message; if (S.scr === 'pay') render(true); }); }
function setPath(p,v){ const k = p.split('.'); let o = S; while (k.length > 1) o = o[k.shift()]; o[k[0]] = v; }
function pend(service, body, extra){
  body.country = S.cc; const away = S.me.country !== S.cc; S.pay = away ? 'abroad' : 'card';
  // Someone abroad ordering in their home country usually orders for family: preselect the family member picked on the home card.
  const fam = famHere(); const pickF = S.famPick && fam.find(f => f.id === S.famPick);
  if (pickF && ['food','pharmacy','rides','delivery','catering'].includes(service) && !body.request_id) { body.family_id = pickF.id; if (service === 'rides') body.from = pickF.address; else if (service === 'delivery') body.to = pickF.address; else if (service === 'catering') body.venue = pickF.address; else body.address = pickF.address; }
  S.pend = { service, body, ...(extra || {}) }; S.quote = null; S.qerr = ''; go('pay'); }
function setMarket(cc){ if (!CAT.countries[cc]) return; S.cc = cc; S.mktOpen = false; try { localStorage.setItem('serendi_cc', cc); } catch(e) {}
  const D = MKT_DEF[cc]; S.addr = D.addr; S.ride.from = D.from; S.ride.to = D.to; S.par.from = D.pfrom; S.par.to = D.pto; S.cat.venue = D.venue; S.f.from = D.f[0]; S.f.to = D.f[1];
  S.cart = { pid: null, items: {} }; S.pcart = { pid: null, items: {} }; S.est = null; S.cu = 'All'; S.city = 'All'; S.famPick = 0; S.rent.loc = (CAT.countries[cc].rentLocs || [S.rent.loc])[0];
  if (!(CAT.countries[cc].langs || []).includes(S.lang) && S.lang !== 'en') A.lang('en');
  toast(`${CAT.countries[cc].flag} ${CAT.countries[cc].n}: prices in ${CAT.countries[cc].cur}`); render(); }

const A = {
  back, toast: a => toast(a),
  mkt: () => { S.mktOpen = !S.mktOpen; render(true); },
  setmkt: a => setMarket(a),
  fcor: a => { const [f, to] = a.split('-'); S.f.from = f; S.f.to = to; go('fres'); },
  forfam: a => { S.famPick = famHere()[0] ? famHere()[0].id : 0; if (a === 'pharmacy') { S.rxFor = S.famPick; } go(a); },
  pickfam: a => { const p = S.pend; const f = S.fam.find(x => x.id === +a); p.body.family_id = +a || null; const addr = f ? f.address : MKT_DEF[S.cc].addr;
    if (p.service === 'rides') p.body.from = addr; else if (p.service === 'delivery') p.body.to = addr; else if (p.service === 'catering') p.body.venue = addr; else p.body.address = addr; requote(); render(true); },
  famadd: () => { S.famForm = true; go('pharmacy'); },
  lang: a => { S.lang = a; api('/me/lang', { lang: a }).catch(() => {}); render(true); },
  cur: a => { S.cur = a; try { localStorage.setItem('serendi_cur', a); } catch(e) {} render(true); },
  swap: () => { const x = S.f.from; S.f.from = S.f.to; S.f.to = x; render(true); },
  fsearch: () => { if (S.f.from === S.f.to) { toast('Pick two different airports.'); return; } if (S.f.trip === 'return' && S.f.ret < S.f.date) { toast('The return date must be after the departure date.'); return; } go('fres'); },
  ftrip: a => { S.f.trip = a; render(true); },
  fquick: a => { S.f.from = 'CMB'; S.f.to = a; go('fres'); },
  pickfl: a => pend('flights', { from: S.f.from, to: S.f.to, date: S.f.date, trip: S.f.trip === 'return' ? 'return' : 'one_way', ret: S.f.ret, pax: +S.f.pax, airline: a, address: MKT_DEF[S.cc].addr, addons: { pickup: [S.f.from, S.f.to].some(c => ((CAT.flights.AIRPORT_PLACE || {})[c] || [])[0] === S.cc), ins: false, bag: false } }),
  city: a => { S.city = a; render(true); },
  room: a => { S.roomId = +a; render(true); },
  hbook: () => pend('hotels', { item_id: S.roomId, in: S.hd.in, out: S.hd.out, guests: S.hd.g }, { foot: 'Free cancellation until 48 hours before check-in.' }),
  cu: a => { S.cu = a; render(true); },
  qty: a => { const [pid,iid,d] = a.split('|').map(Number); if (S.cart.pid !== pid) S.cart = { pid, items: {} }; const q = Math.max(0,(S.cart.items[iid] || 0) + d); if (q) S.cart.items[iid] = q; else delete S.cart.items[iid]; render(true); },
  fcart: () => pend('food', { partner_id: S.cart.pid, items: Object.entries(S.cart.items).map(([item_id,qty]) => ({ item_id: +item_id, qty })), address: S.addr }, { cash: true, btn: t('order'), foot: 'One all-in price. If delivery takes over 45 minutes you get a credit.' }),
  when: a => { S.ride.when = a; render(true); if (a === 'later') toast('Scheduling up to 30 days ahead comes in the full app. This demo books now.'); },
  rv: a => { S.ride.v = +a; render(true); },
  rbook: () => pend('rides', { type: S.ride.v, from: S.ride.from, to: S.ride.to, when: S.ride.when }, { cash: true, btn: t('book'), foot: 'Your fare is locked now. It will not change on the way.' }),
  occ: a => { S.cat.occ = a; render(true); },
  g: a => { S.cat.g = Math.min(2000, Math.max(10, S.cat.g + +a)); render(true); },
  sty: a => { S.cat.sty = +a; render(true); },
  pickc: a => pend('catering', { partner_id: +a, occ: S.cat.occ, guests: S.cat.g, style: S.cat.sty, date: S.cat.date, venue: S.cat.venue }, { btn: 'Pay deposit', foot: 'The deposit is held safely until the caterer confirms. Balance is due 7 days before the event.' }),
  rmode: a => { S.rent.mode = a; render(true); },
  rpick: a => pend('rentals', { item_id: +a, mode: S.rent.mode, loc: S.rent.loc, from: S.rent.from, to: S.rent.to, cdw: true, docs: Object.fromEntries(RDOCS().map(([k]) => [k, 0])) }),
  todriver: () => { S.rent.mode = 'driver'; S.pend.body.mode = 'driver'; requote(); render(true); },
  psize: a => { S.par.size = +a; render(true); },
  pspd: a => { S.par.spd = +a; render(true); },
  pbook: () => pend('delivery', { from: S.par.from, to: S.par.to, size: S.par.size, speed: S.par.spd, cod: S.par.cod, cod_amount: S.par.amt }, { cash: true, btn: 'Book pickup' }),
  paygen: async () => {
    if (S.busy) return; S.busy = true; render(true);
    try {
      const o = await api('/orders', { service: S.pend.service, ...S.pend.body, pay: S.pay, pay_currency: S.pay === 'abroad' ? S.payCur : undefined });
      ORD[o.id] = o; { const k = MINE.findIndex(x => x.id === o.id); if (k >= 0) MINE[k] = o; else MINE.unshift(o); } if (S.pend.service === 'food') S.cart = { pid: null, items: {} }; if (S.pend.service === 'pharmacy' && !S.pend.body.request_id) S.pcart = { pid: null, items: {} };
      S.pend = null; S.busy = false; await refreshMe(); go('order', o.id, true);
    } catch (e) { S.busy = false; S.qerr = e.message; render(true); toast(e.message); }
  },
  cancel: async a => { try { const o = await api('/orders/' + a + '/cancel', {}); ORD[o.id] = o; await refreshMe(); await loadMine(); render(true); toast('Order cancelled.'); } catch (e) { toast(e.message); } },
  top: async a => { try { S.me = await api('/wallet/topup', { amount: +a, method: 'qr' }); S.tx = await api('/wallet/tx'); toast(`${money(+a)} added through LankaQR (demo).`); render(true); } catch (e) { toast(e.message); } },
  pass: async () => { try { S.me = await api('/me/pass', { on: !S.me.pass }); S.tx = await api('/wallet/tx'); toast(S.me.pass ? 'Welcome to Serendi Pass. Free delivery is on.' : 'Serendi Pass cancelled.'); render(true); } catch (e) { toast(e.message); } },
  signout: () => SR.logout(),
  rxfor: a => { S.rxFor = +a; render(true); },
  rxattachnew: () => { S.rxReturn = true; go('rxup'); },
  rxattach: () => { S.pend.body.prescription_id = S.rxd.id; S.rxReturn = false; S.rxs = [S.rxd, ...S.rxs.filter(x => x.id !== S.rxd.id)]; let pv; while ((pv = S.stack.pop()) && pv[0] !== 'pay'); S.scr = 'pay'; S.arg = null; render(); requote(); toast('Prescription attached'); },
  addfam: () => { S.famForm = !S.famForm; render(true); },
  rxsample: a => { S.rxFile = drawSample(a, forName()); render(true); },
  rxclear: () => { S.rxFile = null; render(true); },
  rxcheck: async () => { if (S.busy || !S.rxFile) return; S.busy = true; render(true);
    try { const x = await api('/rx', { mime: S.rxFile.mime, data: S.rxFile.data, sample: S.rxFile.sample, family_id: S.rxFor }); S.rxd = x; S.rxFile = null; S.busy = false; S.rxs.unshift(x); { const pv = S.stack.pop(); if (pv) { S.scr = pv[0]; S.arg = pv[1]; } } go('rx', x.id); toast(VERD[x.verdict][0]); }
    catch (e) { S.busy = false; render(true); toast(e.message); } },
  rxsend: async () => { try { const ids = [...S.rxSel]; S.rxd = await api('/rx/' + S.rxd.id + '/send', { partner_ids: ids }); S.rxSel = new Set(); render(true); showRxImg(); toast(`Sent to ${ids.length} pharmac${ids.length === 1 ? 'y' : 'ies'}. They have been alerted.`); } catch (e) { toast(e.message); } },
  rxmore: () => { const used = new Set(S.rxd.requests.filter(q => ['new','quoted'].includes(q.status)).map(q => q.partner_id)); if (PHARMS().every(p => used.has(p.id))) { toast('All pharmacies already have this prescription.'); return; } S.rxd = { ...S.rxd, requests: [] }; render(true); showRxImg(); },
  rxaccept: a => pend('pharmacy', { request_id: +a, address: S.rxAddr || forAddr() }, { cash: true, btn: t('order'), foot: 'The pharmacist confirms the prescription before packing. Keep the original ready for the rider.' }),
  remind: async () => { try { await api('/reminders', { title: 'Refill: ' + ((S.rxd.reading.medicines || []).map(m => m.name).join(', ') || 'prescription medicines'), days: 30, prescription_id: S.rxd.id }); toast('We will remind you in 30 days.'); } catch (e) { toast(e.message); } },
  remdone: async a => { try { await api('/reminders/' + a + '/done', {}); S.rems = S.rems.filter(r => r.id !== +a); render(true); } catch (e) { toast(e.message); } },
  pqty: a => { const [pid,iid,d] = a.split('|').map(Number); if (S.pcart.pid !== pid) S.pcart = { pid, items: {} }; const q = Math.max(0,(S.pcart.items[iid] || 0) + d); if (q) S.pcart.items[iid] = q; else delete S.pcart.items[iid]; render(true); },
  pbuy: () => pend('pharmacy', { partner_id: S.pcart.pid, items: Object.entries(S.pcart.items).map(([item_id,qty]) => ({ item_id: +item_id, qty })), address: forAddr() }, { cash: true, btn: t('order') }),
  search: () => { const q = (document.getElementById('q') || {}).value || ''; const s = q.toLowerCase(); const m = [['flight|fly|ticket|dubai|london|chennai|airport','flights'],['hotel|stay|room|villa|kandy|ella|galle','hotels'],['kottu|food|biryani|hopper|curry|eat|lunch|dinner','food'],['taxi|ride|tuk|cab|commute','rides'],['wedding|cater|party|dana|event|buffet','catering'],['rent|car hire|van|self-drive','rentals'],['parcel|deliver|courier|send','delivery']].find(([r]) => new RegExp(r).test(s)); if (m) go(m[1]); else toast(q ? 'Try "hotel in Kandy", "kottu" or "van to Galle".' : 'Type what you need.'); }
};

document.addEventListener('click', e => {
  if (!S.me) return;
  const g = e.target.closest('[data-go]');
  if (g) { e.preventDefault(); go(g.dataset.go, g.dataset.a, g.dataset.root === '1'); return; }
  const b = e.target.closest('[data-act]');
  if (b && A[b.dataset.act]) { e.preventDefault(); A[b.dataset.act](b.dataset.a, b); }
});
document.addEventListener('change', e => {
  const el = e.target; if (!S.me) return;
  if (el.id === 'rxfile') { const f = el.files && el.files[0]; if (f) readFile(f).then(x => { S.rxFile = x; render(true); }).catch(er => toast(er.message)); return; }
  if (el.dataset.rxsel) { const id = +el.dataset.rxsel; if (el.checked) { if (S.rxSel.size >= 5) { el.checked = false; toast('Up to 5 pharmacies'); return; } S.rxSel.add(id); } else S.rxSel.delete(id); render(true); showRxImg(); return; }
  if (el.dataset.doc) { if (el.files && el.files.length && S.pend) { S.pend.body.docs[el.dataset.doc] = 1; toast('Document received. We check it before pickup.'); render(true); } return; }
  const p = el.dataset.bind; if (!p) return;
  if (el.type === 'checkbox') setPath(p, el.checked); else if (el.type === 'radio') { if (el.checked) setPath(p, el.value); } else setPath(p, el.value);
  if (el.dataset.rq) { requote(); render(true); return; }
  if (p === 'ride.from' || p === 'ride.to') { loadEst(); return; }
  if (p === 'payCur') { requote(); render(true); return; }
  if (el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'date') render(true);
});
document.addEventListener('submit', async e => {
  if (e.target.id === 'famf') { e.preventDefault(); try { const f = await api('/family', { name: document.getElementById('fn').value, relation: document.getElementById('fr').value, address: document.getElementById('fa').value, phone: (document.getElementById('fp') || {}).value, country: S.cc }); S.fam.push(f); S.rxFor = f.id; S.famForm = false; render(true); } catch (er) { toast(er.message); } return; }
  if (e.target.id !== 'sf') return; e.preventDefault(); const inp = document.getElementById('sm'); const body = inp.value.trim(); if (!body) return;
  inp.value = ''; try { const m = await api('/support', { body }); if (!S.msgs.find(x => x.id === m.id)) S.msgs.push(m); render(true); } catch (er) { toast(er.message); }
});
document.addEventListener('keydown', e => { if (e.target && e.target.id === 'q' && e.key === 'Enter') { e.preventDefault(); A.search(); } });
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (S.me && TOP.includes(h) && h !== S.scr) go(h, null, true); });

function onOrder(o){
  const prev = ORD[o.id]; ORD[o.id] = o;
  const i = MINE.findIndex(x => x.id === o.id); if (i >= 0) MINE[i] = o; else MINE.unshift(o);
  if (prev && prev.status !== o.status) toast(`${o.ref}: ${o.status_label}`);
  else if (prev && !prev.driver_id && o.driver_id) toast(`${o.driver_name} is on the job`);
  refreshMe().then(() => { if (['order','home','trips','wallet'].includes(S.scr)) render(true); });
}
async function boot(){
  try { S.cur = localStorage.getItem('serendi_cur') || 'LKR'; } catch(e) {}
  const tick = () => { const d = new Date(); const c = document.getElementById('clock'); if (c) c.textContent = d.toTimeString().slice(0,5); }; tick(); setInterval(tick, 30000);
  SR.init('customer');
  try { CAT = await api('/catalog'); } catch (e) { view.innerHTML = `<p class="empty">Cannot reach the server. ${esc(e.message)}</p>`; return; }
  try { S.me = await api('/me'); } catch (e) { S.me = null; }
  if (!S.me) { tabs.classList.add('hide'); await SR.login(view, { app: 'customer', roles: ['customer'], title: 'Sign in to Serendi', sub: 'Flights, hotels, food, rides, catering, rentals and parcels in one app.', askName: true }); S.me = await api('/me'); }
  S.lang = S.me.lang || 'en';
  try { S.fam = await api('/family'); } catch (e) {}
  let cc = null; try { cc = localStorage.getItem('serendi_cc'); } catch (e) {}
  // Customers living abroad start in the country their family is in.
  if (!cc || !CAT.countries[cc]) cc = CAT.countries[S.me.country] ? S.me.country : ((S.fam.find(f => f.relation !== 'Me') || {}).country || 'LK');
  if (CAT.countries[cc]) { S.cc = cc; const D = MKT_DEF[cc]; S.addr = D.addr; S.ride.from = D.from; S.ride.to = D.to; S.par.from = D.pfrom; S.par.to = D.pto; S.cat.venue = D.venue; S.f.from = D.f[0]; S.f.to = D.f[1]; S.rent.loc = (CAT.countries[cc].rentLocs || [S.rent.loc])[0]; }
  await loadMine(); try { S.rems = await api('/reminders'); } catch (e) {}
  SR.connect({ rx: d => { if (d && d.quote) toast('A pharmacy sent you a price'); else toast('A pharmacy replied to your prescription'); if (S.scr === 'rx' && S.rxd && (!d || !d.id || d.id === S.rxd.id)) loadRx(S.rxd.id); }, order: onOrder, support: m => { if (!S.msgs.find(x => x.id === m.id)) S.msgs.push(m); if (S.scr === 'support') render(true); else if (m.from_role !== 'customer') toast('New message from Serendi support'); }, catalog: async () => { CAT = await api('/catalog'); if (['hotels','hotel','food','rest','rentals','home'].includes(S.scr)) render(true); }, reset: () => SR.logout() });
  const h = location.hash.slice(1); if (TOP.includes(h) && h !== 'home') { S.stack = [['home',null]]; S.scr = h; }
  render();
  if (S.scr === 'wallet' || S.scr === 'support') go(S.scr, null, true);
}
boot();
}

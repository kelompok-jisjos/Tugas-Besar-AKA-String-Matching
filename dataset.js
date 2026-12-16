// Generator 10.000 produk bergaya Amazon Products Dataset 2023 + parser CSV (sisi klien).
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CATALOG = {
  'Electronics': ['Wireless Bluetooth Earbuds', 'Noise Cancelling Headphones', 'USB-C Charging Cable', 'Portable Power Bank', 'Smart Watch', 'Bluetooth Speaker', 'Webcam', 'Wireless Mouse', 'Mechanical Keyboard', 'Laptop Stand'],
  'Home & Kitchen': ['Stainless Steel Water Bottle', 'Air Fryer', 'Coffee Maker', 'Non-Stick Frying Pan', 'Vacuum Storage Bags', 'LED Desk Lamp', 'Memory Foam Pillow', 'Knife Set'],
  'Sports & Outdoors': ['Yoga Mat', 'Resistance Bands', 'Camping Tent', 'Hiking Backpack', 'Adjustable Dumbbell', 'Running Belt'],
  'Beauty & Personal Care': ['Vitamin C Serum', 'Electric Toothbrush', 'Hair Dryer', 'Face Moisturizer', 'Beard Trimmer'],
  'Toys & Games': ['Building Blocks Set', 'Puzzle 1000 Pieces', 'Remote Control Car', 'Board Game', 'Die-Cast Toy Cars Set'],
  'Office Products': ['Gel Pens', 'Desk Organizer', 'Notebook Planner', 'Label Maker'],
  'Automotive': ['Car Phone Mount for Cars and Trucks', 'Motorcycle Helmet', 'Motorcycle Gloves', 'Motorcycle Cover for Scooters', 'Dash Cam for Cars', 'Car Seat Covers', 'Car Floor Mats', 'Tire Pressure Gauge', 'Portable Car Vacuum Cleaner', 'Jump Starter for Cars and Motorcycles', 'Motorcycle Phone Holder', 'Car Wash Kit'],
  'Pet Supplies': ['Dog Leash', 'Cat Litter Box', 'Pet Water Fountain', 'Dog Chew Toys', 'Cat Scratching Post'],
  'Tools & Home Improvement': ['Cordless Drill', 'Screwdriver Set', 'Laser Measure', 'LED Work Light', 'Tool Bag'],
  'Clothing & Accessories': ['Running Shoes', 'Cotton T-Shirt', 'Winter Jacket', 'Leather Wallet', 'Sunglasses'],
  'Baby Products': ['Baby Monitor', 'Diaper Bag', 'Baby Bottle Set', 'Stroller Organizer'],
  'Garden & Outdoor': ['Garden Hose', 'Solar Garden Lights', 'Pruning Shears', 'Patio Chair Cushion']
};
const BRANDS = ['Anker', 'Nimbus', 'Orvia', 'Kestrel', 'Lumio', 'Vantec', 'Brightway', 'Hexa', 'Solara', 'Pinecrest', 'Mirage', 'Tandem'];
const ADJ = ['Wireless', 'Pro', 'Premium', 'Compact', 'Waterproof', 'Ergonomic', 'Rechargeable', 'Lightweight', 'Heavy Duty', 'Smart', 'Portable', 'Ultra'];
const FEAT = ['with Bluetooth 5.3', 'for Home and Office', '2-Pack', 'with 24 Hour Battery', 'Black', 'Silver', 'Large Size', 'Travel Friendly', 'with Carrying Case', 'Fast Charging', 'for Women', 'for Men', 'Gift Set'];

// `text` = teks yang dicari (judul + kategori, huruf kecil, maks. 1500 karakter agar kedalaman rekursi aman).
function makeProduct(asin, title, category, price, stars) {
  return { asin, title, category, price, stars, text: (title + ' ' + category).toLowerCase().slice(0, 1500) };
}

function generateDataset(N = 10000) {
  const rnd = mulberry32(2023), pick = a => a[Math.floor(rnd() * a.length)];
  const cats = Object.keys(CATALOG), A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from({ length: N }, () => {
    const category = pick(cats);
    const title = [pick(BRANDS), pick(ADJ), pick(CATALOG[category]), pick(FEAT), rnd() < 0.5 ? pick(FEAT) : ''].join(' ').trim();
    const asin = 'B0' + Array.from({ length: 8 }, () => A[Math.floor(rnd() * 36)]).join('');
    return makeProduct(asin, title, category, +(5 + rnd() * 295).toFixed(2), +(3 + rnd() * 2).toFixed(1));
  });
}

function parseCSV(str, d = ',') {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < str.length; i++) {
    const c = str[i];
    if (q) { if (c === '"') { if (str[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === d) { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && str[i + 1] === '\n') i++; row.push(f); f = ''; rows.push(row); row = []; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}

// Membaca CSV Kaggle (kolom: asin, title, stars, price, ...). Pemisah (, ; tab) dideteksi otomatis.
// Hasil berupa array produk; properti `.headers` berisi nama kolom yang terbaca (untuk pesan error).
function csvToProducts(str, limit = 100000) {
  str = str.replace(/^\ufeff/, '');
  const nl = str.search(/[\r\n]/), head = nl < 0 ? str : str.slice(0, nl);
  const delim = [',', ';', '\t'].reduce((b, d) => (head.split(d).length > head.split(b).length ? d : b), ',');
  const rows = parseCSV(str, delim), out = [];
  if (!rows.length) return out;
  const h = rows[0].map(x => x.trim().toLowerCase());
  out.headers = h;
  const t = h.indexOf('title'), a = h.indexOf('asin'), p = h.indexOf('price'), s2 = h.indexOf('stars');
  const c = h.findIndex(x => x === 'categoryname' || x === 'category' || x === 'category_name');
  if (t < 0) return out;
  rows.slice(1, limit + 1).forEach(r => { if (r[t]) out.push(makeProduct(r[a] || '', r[t], r[c] || '', parseFloat(r[p]) || 0, parseFloat(r[s2]) || 0)); });
  return out;
}

if (typeof module !== 'undefined') module.exports = { generateDataset, csvToProducts };

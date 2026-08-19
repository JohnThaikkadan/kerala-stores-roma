/* ================================================================
   Kerala Stores Roma — js/db.js
   Shared data layer. localStorage as client-side database.
   Loaded on every page: <script src="./js/db.js"></script>
   ================================================================ */
const DB = (() => {
  'use strict';

  const K = { products:'ksr_products', categories:'ksr_categories', offers:'ksr_offers' };

  const DEFAULT_CATEGORIES = [
    'Rice & Grains','Spices & Masala','Coconut Products','Oils & Ghee',
    'Lentils & Pulses','Snacks & Sweets','Beverages','Pickles & Chutneys',
    'Household Essentials','Fresh & Frozen'
  ];

  const DEFAULT_PRODUCTS = [
    {id:'p1',name:'Jeerakasala Rice',category:'Rice & Grains',price:'3.50',unit:'per kg',
      description:'Aromatic short-grain Kerala rice, perfect for biryani and festive meals.',
      badge:'Bestseller',active:true,emoji:'🌾',image:'',createdAt:1},
    {id:'p2',name:'Matta Rice',category:'Rice & Grains',price:'2.80',unit:'per kg',
      description:'Traditional Kerala red rice — nutty, nutritious, hearty for everyday cooking.',
      badge:'',active:true,emoji:'🌾',image:'',createdAt:2},
    {id:'p3',name:'Kerala Curry Powder',category:'Spices & Masala',price:'1.90',unit:'per 100g',
      description:'Authentic blend of coriander, turmeric, chilli, and secret roasted spices.',
      badge:'Popular',active:true,emoji:'🌶️',image:'',createdAt:3},
    {id:'p4',name:'Turmeric Powder',category:'Spices & Masala',price:'1.20',unit:'per 100g',
      description:'Pure vibrant turmeric — the golden spice of every Kerala kitchen.',
      badge:'',active:true,emoji:'🌶️',image:'',createdAt:4},
    {id:'p5',name:'Cold-Pressed Coconut Oil',category:'Oils & Ghee',price:'6.50',unit:'per 500ml',
      description:'Virgin cold-pressed coconut oil — the heart of authentic Kerala cooking.',
      badge:'Premium',active:true,emoji:'🧴',image:'',createdAt:5},
    {id:'p6',name:'Grated Coconut (Frozen)',category:'Coconut Products',price:'2.50',unit:'per 400g',
      description:'Freshly grated coconut, frozen to preserve flavour for curries and chutneys.',
      badge:'',active:true,emoji:'🥥',image:'',createdAt:6},
    {id:'p7',name:'Banana Chips',category:'Snacks & Sweets',price:'2.20',unit:'per 200g',
      description:'Crispy golden Kerala banana chips fried in pure coconut oil.',
      badge:'Favourite',active:true,emoji:'🍌',image:'',createdAt:7},
    {id:'p8',name:'Kerala Halwa',category:'Snacks & Sweets',price:'3.80',unit:'per 250g',
      description:'Soft chewy Kozhikode halwa in traditional black and wheat varieties.',
      badge:'',active:true,emoji:'🍮',image:'',createdAt:8},
    {id:'p9',name:'Urad Dal',category:'Lentils & Pulses',price:'2.10',unit:'per 500g',
      description:'Whole and split urad dal for idli, dosa, and traditional Kerala curries.',
      badge:'',active:true,emoji:'🫘',image:'',createdAt:9},
    {id:'p10',name:'Kerala Gold Tea',category:'Beverages',price:'4.50',unit:'per 250g',
      description:'Strong full-bodied Munnar CTC tea — brews the perfect Kerala chaya.',
      badge:'New',active:true,emoji:'☕',image:'',createdAt:10},
    {id:'p11',name:'Mango Pickle',category:'Pickles & Chutneys',price:'3.20',unit:'per 400g',
      description:'Tangy spicy Kerala-style raw mango pickle in sesame oil.',
      badge:'Spicy 🔥',active:true,emoji:'🫙',image:'',createdAt:11},
    {id:'p12',name:'Toor Dal',category:'Lentils & Pulses',price:'1.80',unit:'per 500g',
      description:'Clean high-quality toor dal for sambar, dal curry, and rasam.',
      badge:'',active:true,emoji:'🫘',image:'',createdAt:12}
  ];

  const DEFAULT_OFFERS = [
    {id:'o1',title:'Fresh Kerala Spices — In Stock Now!',
      description:'Authentic ground spices sourced directly from Kerala farms. Visit us at Piazza Vittorio.',
      image:'',createdAt:1},
    {id:'o2',title:'Premium Coconut Oil — Special Price This Week',
      description:'Cold-pressed virgin coconut oil at a special price. Limited stock available.',
      image:'',createdAt:2}
  ];

  /* ── Storage helpers ─────────────────────────────────── */
  function load(key, defaults) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) { save(key, defaults); return JSON.parse(JSON.stringify(defaults)); }
      return JSON.parse(raw);
    } catch(e) { return JSON.parse(JSON.stringify(defaults)); }
  }
  function save(key, data) {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch(e) { /* quota */ }
  }
  function uid() {
    return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  /* ── XSS sanitiser ───────────────────────────────────── */
  function esc(s) {
    return String(s || '')
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;')
      .replace(/'/g,'&#39;');
  }

  function sanitizeProduct(d) {
    return {
      name:        esc(d.name        || '').slice(0, 120),
      category:    esc(d.category    || '').slice(0, 80),
      price:       (parseFloat(d.price) >= 0 ? parseFloat(d.price) : 0).toFixed(2),
      unit:        esc(d.unit        || '').slice(0, 40),
      description: esc(d.description || '').slice(0, 500),
      badge:       esc(d.badge       || '').slice(0, 30),
      emoji:       (String(d.emoji || '📦')).slice(0, 4),
      image:       typeof d.image === 'string' && d.image.startsWith('data:image') ? d.image : '',
      active:      !!d.active
    };
  }

  function sanitizeOffer(d) {
    return {
      title:       esc(d.title       || '').slice(0, 120),
      description: esc(d.description || '').slice(0, 300),
      image:       typeof d.image === 'string' && d.image.startsWith('data:image') ? d.image : ''
    };
  }

  /* ── Categories API ──────────────────────────────────── */
  const categories = {
    all() { return load(K.categories, DEFAULT_CATEGORIES); },
    add(name) {
      const list = this.all();
      const clean = esc(name.trim()).slice(0, 80);
      if (!clean || list.includes(clean)) return false;
      list.push(clean);
      save(K.categories, list);
      return true;
    },
    rename(oldName, newName) {
      let cats = this.all();
      const clean = esc(newName.trim()).slice(0, 80);
      if (!clean || cats.includes(clean)) return false;
      cats = cats.map(c => c === oldName ? clean : c);
      save(K.categories, cats);
      // also update products in that category
      const prods = products.all().map(p => p.category === oldName ? {...p, category: clean} : p);
      save(K.products, prods);
      return true;
    },
    remove(name) {
      const list = this.all().filter(c => c !== name);
      save(K.categories, list);
    }
  };

  /* ── Products API ────────────────────────────────────── */
  const products = {
    all()    { return load(K.products, DEFAULT_PRODUCTS); },
    active() { return this.all().filter(p => p.active); },
    get(id)  { return this.all().find(p => p.id === id) || null; },

    add(data) {
      const list = this.all();
      const p = Object.assign({ id: uid(), active: true, createdAt: Date.now() }, sanitizeProduct(data));
      list.push(p);
      save(K.products, list);
      return p;
    },
    update(id, data) {
      const list = this.all();
      const i = list.findIndex(p => p.id === id);
      if (i < 0) return null;
      list[i] = Object.assign(list[i], sanitizeProduct(data));
      save(K.products, list);
      return list[i];
    },
    remove(id) { save(K.products, this.all().filter(p => p.id !== id)); }
  };

  /* ── Offers API ──────────────────────────────────────── */
  const offers = {
    all()   { return load(K.offers, DEFAULT_OFFERS); },
    get(id) { return this.all().find(o => o.id === id) || null; },

    add(data) {
      const list = this.all();
      const o = Object.assign({ id: uid(), createdAt: Date.now() }, sanitizeOffer(data));
      list.push(o);
      save(K.offers, list);
      return o;
    },
    update(id, data) {
      const list = this.all();
      const i = list.findIndex(o => o.id === id);
      if (i < 0) return null;
      list[i] = Object.assign(list[i], sanitizeOffer(data));
      save(K.offers, list);
      return list[i];
    },
    remove(id) { save(K.offers, this.all().filter(o => o.id !== id)); }
  };

  return { categories, products, offers, esc };
})();
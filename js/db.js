/* ================================================================
   Kerala Stores Roma — js/db.js
   Shared data layer. localStorage as client-side database.
   Loaded on every page: <script src="./js/db.js"></script>
   ================================================================ */
const SUPABASE_URL = 'https://kerala-stores-roma.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR6bXdoZHV1a2NobnBtb2Nydm52Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcxNTk5NDcsImV4cCI6MjEwMjczNTk0N30.BuHjwddlbIHb_i0zC9xbDjrrW-8poW8E3Fr96unL_0M';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const DB = {
  products: {
    async all()    { const {data} = await supabase.from('products').select('*').order('created_at'); return data || []; },
    async active() { const {data} = await supabase.from('products').select('*').eq('active',true).order('created_at'); return data || []; },
    async get(id)  { const {data} = await supabase.from('products').select('*').eq('id',id).single(); return data; },
    async add(d)   { const {data} = await supabase.from('products').insert([d]).select().single(); return data; },
    async update(id,d){ const {data} = await supabase.from('products').update(d).eq('id',id).select().single(); return data; },
    async remove(id){ await supabase.from('products').delete().eq('id',id); }
  },
  categories: {
    async all()       { const {data} = await supabase.from('categories').select('name').order('name'); return (data||[]).map(r=>r.name); },
    async add(name)   { await supabase.from('categories').insert([{name}]); },
    async remove(name){ await supabase.from('categories').delete().eq('name',name); }
  },
  offers: {
    async all()    { const {data} = await supabase.from('offers').select('*').order('created_at'); return data || []; },
    async get(id)  { const {data} = await supabase.from('offers').select('*').eq('id',id).single(); return data; },
    async add(d)   { const {data} = await supabase.from('offers').insert([d]).select().single(); return data; },
    async update(id,d){ const {data} = await supabase.from('offers').update(d).eq('id',id).select().single(); return data; },
    async remove(id){ await supabase.from('offers').delete().eq('id',id); }
  }
};
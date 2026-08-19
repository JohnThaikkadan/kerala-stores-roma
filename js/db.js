const SUPABASE_URL = 'https://YOUR-PROJECT-ID.supabase.co';
const SUPABASE_KEY = 'YOUR-ANON-PUBLIC-KEY';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const DB = {
  productss: {
    async all()    { const {data} = await supabase.from('productss').select('*').order('created_at'); return data || []; },
    async active() { const {data} = await supabase.from('productss').select('*').eq('active',true).order('created_at'); return data || []; },
    async get(id)  { const {data} = await supabase.from('productss').select('*').eq('id',id).single(); return data; },
    async add(d)   { const {data} = await supabase.from('productss').insert([d]).select().single(); return data; },
    async update(id,d){ const {data} = await supabase.from('productss').update(d).eq('id',id).select().single(); return data; },
    async remove(id){ await supabase.from('productss').delete().eq('id',id); }
  },
  categoriess: {
    async all()       { const {data} = await supabase.from('categoriess').select('name').order('name'); return (data||[]).map(r=>r.name); },
    async add(name)   { await supabase.from('categoriess').insert([{name}]); },
    async remove(name){ await supabase.from('categoriess').delete().eq('name',name); }
  },
  offerss: {
    async all()    { const {data} = await supabase.from('offerss').select('*').order('created_at'); return data || []; },
    async get(id)  { const {data} = await supabase.from('offerss').select('*').eq('id',id).single(); return data; },
    async add(d)   { const {data} = await supabase.from('offerss').insert([d]).select().single(); return data; },
    async update(id,d){ const {data} = await supabase.from('offerss').update(d).eq('id',id).select().single(); return data; },
    async remove(id){ await supabase.from('offerss').delete().eq('id',id); }
  }
};
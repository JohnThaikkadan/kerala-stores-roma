const SUPABASE_URL = 'https://oiwpklneessnqblaajno.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9pd3BrbG5lZXNzbnFibGFham5vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcxNjY2MDUsImV4cCI6MjEwMjc0MjYwNX0.OTu0LGfxv82MrG2VmI27PyxkJjICuhRBWyY4EebUHio';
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
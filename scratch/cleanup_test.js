const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
async function run() {
  const { data, error } = await s.from('countries').delete().eq('name', 'Turkey Duplicate');
  console.log('Cleaned:', { data, error });
}
run();

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

async function inspectVariantTables() {
  const tables = ['product_variants', 'product_sizes', 'product_colors'];
  for (const table of tables) {
    const { data, error } = await s.from(table).select('*').limit(2);
    console.log(`=== TABLE: ${table} ===`);
    if (error) console.error(error);
    else if (data && data.length > 0) {
      console.log('Columns:', Object.keys(data[0]));
      console.log('Sample:', data[0]);
    } else {
      console.log('Empty table or no rows');
    }
  }
}
inspectVariantTables();

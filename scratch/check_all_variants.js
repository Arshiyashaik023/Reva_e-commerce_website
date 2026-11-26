const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

async function checkVariants() {
  const { data: variants, error } = await s
    .from('product_variants')
    .select(`
      id,
      product_id,
      stock_quantity,
      products(id, name_en, active),
      product_colors(name, hex_code),
      product_sizes(name)
    `);

  console.log('Error:', error);
  console.log('Total variants:', variants?.length);
  console.log('All variants:', JSON.stringify(variants, null, 2));
}
checkVariants();

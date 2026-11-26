const fs = require('fs');
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.log('No supabase credentials found in .env.local');
  process.exit(0);
}

const supabase = createClient(url, key);

async function checkProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('id, name_en, discount_price, discount_active, discount_start_at, discount_end_at')
    .limit(5);

  if (error) {
    console.error('Error querying products:', error);
  } else {
    console.log('Sample products:', JSON.stringify(data, null, 2));
  }
}

checkProducts();

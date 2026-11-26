require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(url, key);

async function inspectDbCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name_en, name_ar, name_tr, slug, display_order, is_active')
    .order('display_order', { ascending: true })
    .order('id', { ascending: true });

  if (error) {
    console.error('Error fetching categories:', error);
  } else {
    console.log(`Found ${data.length} categories in Supabase:`);
    console.log(JSON.stringify(data, null, 2));
  }
}

inspectDbCategories();

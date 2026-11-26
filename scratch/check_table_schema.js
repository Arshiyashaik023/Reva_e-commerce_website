const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
  for (const table of ['hero_slides', 'reviews', 'instagram_reels']) {
    const { data, error } = await s.from(table).select('*').limit(1);
    console.log(`Table ${table}:`, { error, sampleRow: data ? data[0] : null });
  }
})();

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
  // Check RLS policies via pg_policies if accessible
  const { data, error } = await s.from('pg_policies').select('*');
  if (error) {
    // Alternatively query directly or test with signed in user
    console.log("pg_policies query error:", error.message);
  } else {
    console.log("Policies:", data.filter(p => ['hero_slides', 'reviews', 'instagram_reels'].includes(p.tablename)));
  }
})();

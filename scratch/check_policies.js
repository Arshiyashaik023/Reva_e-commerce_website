const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
  const { data: cols, error: cErr } = await s.rpc('exec_sql', {
    sql: `
      SELECT table_name, column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name IN ('hero_slides', 'reviews', 'instagram_reels')
      ORDER BY table_name, ordinal_position;
    `
  });
  if (cErr) {
    console.log("exec_sql not available, querying directly via pg tables if possible");
  } else {
    console.log("Columns:", cols);
  }
})();

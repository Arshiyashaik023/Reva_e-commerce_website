const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
  const { data, error } = await s.rpc('exec_sql', {
    sql: `
      SELECT grantee, table_name, privilege_type 
      FROM information_schema.role_table_grants 
      WHERE table_name IN ('hero_slides', 'reviews', 'instagram_reels', 'categories')
      ORDER BY table_name, grantee, privilege_type;
    `
  });
  if (error) {
    console.log("No rpc exec_sql. Querying via postgrest if possible:", error.message);
  } else {
    console.log("Grants:", data);
  }
})();

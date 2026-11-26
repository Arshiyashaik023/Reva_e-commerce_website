const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
  const { data, error } = await s.auth.admin.listUsers();
  if (error) {
    console.error("List users error:", error);
  } else {
    console.log("Users:", data.users.map(u => ({ id: u.id, email: u.email, app_metadata: u.app_metadata })));
  }
})();

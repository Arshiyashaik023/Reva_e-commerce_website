const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

// Test anon client
const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
// Test admin/service client
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
  console.log("=== Testing Anon Select ===");
  const { data: hAnon, error: hAnonErr } = await anon.from('hero_slides').select('*');
  console.log("Anon hero_slides select:", { count: hAnon ? hAnon.length : null, error: hAnonErr });

  const { data: rAnon, error: rAnonErr } = await anon.from('reviews').select('*');
  console.log("Anon reviews select:", { count: rAnon ? rAnon.length : null, error: rAnonErr });

  const { data: reelAnon, error: reelAnonErr } = await anon.from('instagram_reels').select('*');
  console.log("Anon reels select:", { count: reelAnon ? reelAnon.length : null, error: reelAnonErr });

  console.log("\n=== Testing Anon Insert (should fail if RLS prevents public writes) ===");
  const { error: insAnonErr } = await anon.from('hero_slides').insert({
    title: 'Anon',
    subtitle: 'Anon',
    image_url: 'https://example.com/anon.jpg',
    displsyorder: 99,
    is_active: false
  });
  console.log("Anon hero_slides insert error:", insAnonErr);

  console.log("\n=== Testing Admin/Service Insert ===");
  const { data: insAdmin, error: insAdminErr } = await admin.from('hero_slides').insert({
    title: 'Admin',
    subtitle: 'Admin',
    image_url: 'https://example.com/admin.jpg',
    displsyorder: 99,
    is_active: false
  }).select('*').single();
  console.log("Admin hero_slides insert error:", insAdminErr, "id:", insAdmin?.id);

  if (insAdmin?.id) {
    await admin.from('hero_slides').delete().eq('id', insAdmin.id);
    console.log("Cleaned up admin test row");
  }
})();

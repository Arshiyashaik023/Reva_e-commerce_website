require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(url, key);

async function inspectTables() {
  console.log("=== HERO SLIDES ===");
  const { data: hero, error: heroErr } = await supabase
    .from("hero_slides")
    .select("*")
    .order("displsyorder", { ascending: true });
  if (heroErr) console.error("hero_slides err:", heroErr);
  else console.log(`Found ${hero.length} hero_slides:`, hero);

  console.log("\n=== REVIEWS ===");
  const { data: reviews, error: revErr } = await supabase
    .from("reviews")
    .select("*")
    .order("display_order", { ascending: true });
  if (revErr) console.error("reviews err:", revErr);
  else console.log(`Found ${reviews.length} reviews:`, reviews);

  console.log("\n=== INSTAGRAM REELS ===");
  const { data: reels, error: reelErr } = await supabase
    .from("instagram_reels")
    .select("*")
    .order("display_order", { ascending: true });
  if (reelErr) console.error("instagram_reels err:", reelErr);
  else console.log(`Found ${reels.length} reels:`, reels);

  console.log("\n=== STORAGE BUCKETS ===");
  const { data: buckets, error: bucketErr } = await supabase.storage.listBuckets();
  if (bucketErr) console.error("storage err:", bucketErr);
  else console.log("Buckets:", buckets.map(b => ({ name: b.name, public: b.public })));
}

inspectTables();

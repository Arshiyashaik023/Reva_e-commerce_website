const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envFile = fs.readFileSync('.env.local', 'utf8');
const env = {};
envFile.split(/\r?\n/).forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) {
    env[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
  }
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const arabicCharRegex = /[\u0600-\u06FF]/;

async function swapCategoryColumns() {
  const { data: categories, error: fetchErr } = await supabase
    .from('categories')
    .select('id, slug, name_en, name_tr, name_ar')
    .order('id', { ascending: true });

  if (fetchErr) {
    console.error('Fetch error:', fetchErr);
    return;
  }

  console.log(`Found ${categories.length} categories.`);

  for (const cat of categories) {
    // Check if name_tr currently has Arabic characters and name_ar does NOT
    const trHasArabic = arabicCharRegex.test(cat.name_tr || '');
    const arHasArabic = arabicCharRegex.test(cat.name_ar || '');

    if (trHasArabic && !arHasArabic) {
      console.log(`Swapping ID ${cat.id} (${cat.slug}):`);
      console.log(`  Current -> TR: "${cat.name_tr}", AR: "${cat.name_ar}"`);
      
      const newTr = cat.name_ar; // which is the Turkish string
      const newAr = cat.name_tr; // which is the Arabic string

      const { data: updated, error: updateErr } = await supabase
        .from('categories')
        .update({
          name_tr: newTr,
          name_ar: newAr,
        })
        .eq('id', cat.id)
        .select();

      if (updateErr) {
        console.error(`Failed to update ID ${cat.id}:`, updateErr);
      } else {
        console.log(`  Updated -> TR: "${updated[0].name_tr}", AR: "${updated[0].name_ar}"`);
      }
    } else {
      console.log(`ID ${cat.id} (${cat.slug}) already has correct languages or unexpected format.`);
    }
  }

  // Final verification
  console.log('\n--- VERIFICATION AFTER UPDATE ---');
  const { data: verified } = await supabase
    .from('categories')
    .select('id, slug, name_en, name_tr, name_ar')
    .order('id', { ascending: true });

  verified.forEach(c => {
    console.log(`ID ${c.id} (${c.slug}):`);
    console.log(`  EN: "${c.name_en}"`);
    console.log(`  TR: "${c.name_tr}"`);
    console.log(`  AR: "${c.name_ar}"`);
  });
}

swapCategoryColumns();


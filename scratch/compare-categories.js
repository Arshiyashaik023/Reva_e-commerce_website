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

async function inspectComparison() {
  const { data: categories } = await supabase
    .from('categories')
    .select('id, slug, name_en, name_tr, name_ar')
    .order('id', { ascending: true });

  console.log('Current DB state:');
  categories.forEach(c => {
    console.log(`ID ${c.id} (${c.slug}):`);
    console.log(`  EN: "${c.name_en}"`);
    console.log(`  TR (currently contains): "${c.name_tr}"`);
    console.log(`  AR (currently contains): "${c.name_ar}"`);
  });
}

inspectComparison();


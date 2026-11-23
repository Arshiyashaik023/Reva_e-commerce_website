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

async function testUpdate() {
  // Test if update is allowed on row id 1
  const { data, error } = await supabase
    .from('categories')
    .update({ name_ar: 'Siyah Abayalar' })
    .eq('id', 1)
    .select();
    
  console.log('Update result:', { data, error });
}

testUpdate();


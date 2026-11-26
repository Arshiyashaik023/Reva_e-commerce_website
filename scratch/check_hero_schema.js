const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
  const { data: inserted, error: insErr } = await s.from('hero_slides').insert({
    title: 'Test Title',
    subtitle: 'Test Subtitle',
    image_url: 'https://example.com/test.jpg',
    displsyorder: 1,
    is_active: false
  }).select('*').single();

  console.log('Inserted hero slide:', inserted, 'Error:', insErr);

  if (inserted && inserted.id) {
    await s.from('hero_slides').delete().eq('id', inserted.id);
    console.log('Cleaned up test row');
  }
})();

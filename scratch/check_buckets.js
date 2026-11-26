const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
  const { data, error } = await s.storage.listBuckets();
  if (error) {
    console.error('List buckets error:', error);
  } else {
    console.log('Buckets:', data.map(b => ({ id: b.id, name: b.name, public: b.public })));
  }
})();

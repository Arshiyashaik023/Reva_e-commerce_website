const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
  const { data: link } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email: 'revabrandtr@gmail.com'
  });
  
  const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const { data: sessionData } = await anon.auth.verifyOtp({
    token_hash: link.properties.hashed_token,
    type: 'magiclink'
  });

  const authClient = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${sessionData.session.access_token}`
      }
    }
  });

  const dummyBuffer = Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01]); // minimal JPEG header

  // Test hero-images
  const { data: heroUp, error: heroUpErr } = await authClient.storage
    .from('hero-images')
    .upload(`test/test_${Date.now()}.jpg`, dummyBuffer, { contentType: 'image/jpeg' });
  console.log("Upload hero-images:", { heroUp, heroUpErr });
  if (heroUp) {
    await authClient.storage.from('hero-images').remove([heroUp.path]);
    console.log("Cleaned up hero-images test file");
  }

  // Test review-images
  const { data: revUp, error: revUpErr } = await authClient.storage
    .from('review-images')
    .upload(`test/test_${Date.now()}.jpg`, dummyBuffer, { contentType: 'image/jpeg' });
  console.log("Upload review-images:", { revUp, revUpErr });
  if (revUp) {
    await authClient.storage.from('review-images').remove([revUp.path]);
    console.log("Cleaned up review-images test file");
  }
})();

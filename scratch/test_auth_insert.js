const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
  // Let's create an authenticated client using a magic token or impersonation token
  const { data: link, error: linkErr } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email: 'revabrandtr@gmail.com'
  });
  console.log("Generate link result:", { linkErr, hasToken: !!link?.properties?.hashed_token });
  
  if (link?.properties?.action_link) {
    // Or we can sign in via OTP verify
    const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    const { data: sessionData, error: verifyErr } = await anon.auth.verifyOtp({
      token_hash: link.properties.hashed_token,
      type: 'magiclink'
    });
    console.log("Verify OTP result:", { verifyErr, hasSession: !!sessionData?.session });

    if (sessionData?.session) {
      // Test insert as authenticated admin
      const authClient = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
        global: {
          headers: {
            Authorization: `Bearer ${sessionData.session.access_token}`
          }
        }
      });

      const { data: heroTest, error: heroErr } = await authClient.from('hero_slides').insert({
        title: 'Auth Test',
        subtitle: 'Sub',
        image_url: 'https://example.com/test.jpg',
        displsyorder: 10,
        is_active: false
      }).select().single();

      console.log("Authenticated insert to hero_slides:", { heroTest, heroErr });

      if (heroTest) {
        await authClient.from('hero_slides').delete().eq('id', heroTest.id);
        console.log("Cleaned up heroTest");
      }

      const { data: revTest, error: revErr } = await authClient.from('reviews').insert({
        review_image: 'https://example.com/rev.jpg',
        display_order: 10,
        is_active: false
      }).select().single();

      console.log("Authenticated insert to reviews:", { revTest, revErr });

      if (revTest) {
        await authClient.from('reviews').delete().eq('id', revTest.id);
        console.log("Cleaned up revTest");
      }

      const { data: reelTest, error: reelErr } = await authClient.from('instagram_reels').insert({
        reel_url: 'https://example.com/reel.mp4',
        display_order: 10,
        is_active: false
      }).select().single();

      console.log("Authenticated insert to instagram_reels:", { reelTest, reelErr });

      if (reelTest) {
        await authClient.from('instagram_reels').delete().eq('id', reelTest.id);
        console.log("Cleaned up reelTest");
      }
    }
  }
})();

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
  console.log("=== Testing Anon Select (should be restricted or safe) ===");
  const { data: mAnon, error: mErr } = await anon.from('contact_messages').select('*');
  console.log("Anon contact_messages select:", { count: mAnon?.length, error: mErr });

  const { data: sAnon, error: sErr } = await anon.from('newsletter_subscribers').select('*');
  console.log("Anon newsletter_subscribers select:", { count: sAnon?.length, error: sErr });

  const { data: cAnon, error: cErr } = await anon.from('customer_info').select('*');
  console.log("Anon customer_info select:", { count: cAnon?.length, error: cErr });

  const { data: oAnon, error: oErr } = await anon.from('orders').select('*');
  console.log("Anon orders select:", { count: oAnon?.length, error: oErr });

  // Test admin user token insert/select
  const { data: link } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email: 'revabrandtr@gmail.com'
  });
  const { data: sessionData } = await anon.auth.verifyOtp({
    token_hash: link.properties.hashed_token,
    type: 'magiclink'
  });
  const authClient = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${sessionData.session.access_token}` } }
  });

  console.log("\n=== Testing Authenticated Admin Select ===");
  const { data: mAuth, error: mAuthErr } = await authClient.from('contact_messages').select('*');
  console.log("Auth contact_messages select:", { count: mAuth?.length, error: mAuthErr });

  const { data: sAuth, error: sAuthErr } = await authClient.from('newsletter_subscribers').select('*');
  console.log("Auth newsletter_subscribers select:", { count: sAuth?.length, error: sAuthErr });

  const { data: cAuth, error: cAuthErr } = await authClient.from('customer_info').select('*');
  console.log("Auth customer_info select:", { count: cAuth?.length, error: cAuthErr });

  const { data: oAuth, error: oAuthErr } = await authClient.from('orders').select('*');
  console.log("Auth orders select:", { count: oAuth?.length, error: oAuthErr });
})();

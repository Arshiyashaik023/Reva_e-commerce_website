const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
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

  // Test updating contact_messages status
  const { data: updMsg, error: updErr } = await authClient
    .from('contact_messages')
    .update({ status: 'read' })
    .eq('id', 1)
    .select();
  console.log("Auth update contact_messages:", { count: updMsg?.length, error: updErr });

  // Revert back to 'new'
  await authClient.from('contact_messages').update({ status: 'new' }).eq('id', 1);

  // Test subscriber insertion & deletion as auth
  const testEmail = `test_${Date.now()}@example.com`;
  const { data: insSub, error: insSubErr } = await authClient
    .from('newsletter_subscribers')
    .insert({ email: testEmail })
    .select()
    .single();
  console.log("Auth insert newsletter_subscribers:", { insSub, error: insSubErr });

  if (insSub) {
    const { error: delSubErr } = await authClient
      .from('newsletter_subscribers')
      .delete()
      .eq('id', insSub.id);
    console.log("Auth delete newsletter_subscribers:", { error: delSubErr });
  }
})();

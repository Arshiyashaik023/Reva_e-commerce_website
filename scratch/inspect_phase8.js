const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
  console.log("=== INSPECTING TABLES ===");

  // 1. contact_messages
  const { data: messages, error: mErr } = await s.from('contact_messages').select('*').limit(5);
  console.log("contact_messages:", { count: messages?.length, error: mErr, sample: messages?.[0] });

  // 2. newsletter_subscribers
  const { data: subs, error: sErr } = await s.from('newsletter_subscribers').select('*').limit(5);
  console.log("newsletter_subscribers:", { count: subs?.length, error: sErr, sample: subs?.[0] });

  // 3. customer_info
  const { data: customers, error: cErr } = await s.from('customer_info').select('*').limit(5);
  console.log("customer_info:", { count: customers?.length, error: cErr, sample: customers?.[0] });

  // 4. orders
  const { data: orders, error: oErr } = await s.from('orders').select('id, order_number, customer_info_id, status, payment_status, total_amount, currency, created_at').limit(5);
  console.log("orders:", { count: orders?.length, error: oErr, sample: orders?.[0] });
})();

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
  // 1. Check all status values in contact_messages
  const { data: allMessages } = await s.from('contact_messages').select('status');
  const statuses = [...new Set(allMessages.map(m => m.status))];
  console.log("Distinct contact_messages statuses:", statuses);

  // 2. Sample orders
  const { data: orderSamples, error: oErr } = await s.from('orders').select('*').limit(2);
  console.log("Sample order:", orderSamples?.[0]);

  // 3. Check customer_info count and relationship with orders
  const { data: allCustomers } = await s.from('customer_info').select('*');
  console.log("Total customer_info rows:", allCustomers?.length);
  console.log("Customer info rows:", allCustomers);

  // 4. Check all orders and their customer_info_id
  const { data: allOrders } = await s.from('orders').select('id, order_number, customer_info_id, order_status, payment_status, total_amount, currency, created_at');
  console.log("Total orders:", allOrders?.length);
  console.log("Orders customer_info_id list:", allOrders?.map(o => ({ id: o.id, customer_info_id: o.customer_info_id, email: o.order_number })));
})();

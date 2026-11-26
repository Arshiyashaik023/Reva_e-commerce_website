const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

(async () => {
  // Query all customer_info selecting "Address" explicitly
  const { data: customers, error: cErr } = await s
    .from('customer_info')
    .select('id, created_at, name, e_mail, phone_no, country, "Address", city, state, postal_code')
    .order('created_at', { ascending: false });

  if (cErr) {
    console.error("customer_info error:", cErr);
    return;
  }

  // Query all orders
  const { data: orders, error: oErr } = await s
    .from('orders')
    .select('id, order_number, customer_info_id, customer_email, order_status, payment_status, total_amount, currency_code, created_at')
    .order('created_at', { ascending: false });

  if (oErr) {
    console.error("orders error:", oErr);
    return;
  }

  // Group by normalized email
  const emailMap = new Map();

  for (const c of customers) {
    const rawEmail = c.e_mail ? c.e_mail.trim().toLowerCase() : `no_email_${c.id}`;
    if (!emailMap.has(rawEmail)) {
      emailMap.set(rawEmail, {
        primary: c,
        allRecords: [c],
        customerInfoIds: new Set([c.id]),
      });
    } else {
      const entry = emailMap.get(rawEmail);
      entry.allRecords.push(c);
      entry.customerInfoIds.add(c.id);
    }
  }

  const customerList = [];
  for (const [emailKey, entry] of emailMap.entries()) {
    const primary = entry.primary;
    // Find matching orders
    const matchedOrders = orders.filter(o => {
      if (o.customer_info_id && entry.customerInfoIds.has(o.customer_info_id)) return true;
      if (o.customer_email && o.customer_email.trim().toLowerCase() === emailKey) return true;
      return false;
    });

    const totalOrders = matchedOrders.length;
    const totalSpend = matchedOrders.reduce((sum, o) => sum + (parseFloat(o.total_amount) || 0), 0);
    const latestOrderDate = matchedOrders.length > 0 ? matchedOrders[0].created_at : null;

    customerList.push({
      id: primary.id,
      name: primary.name || "Unnamed Customer",
      email: primary.e_mail || "No email",
      phone: primary.phone_no || null,
      country: primary.country || null,
      address: primary.Address || null,
      city: primary.city || null,
      state: primary.state || null,
      postal_code: primary.postal_code || null,
      created_at: primary.created_at,
      total_orders: totalOrders,
      total_spend: totalSpend,
      latest_order_date: latestOrderDate,
    });
  }

  console.log(`Deduplicated ${customers.length} customer_info records into ${customerList.length} unique customer profiles:`);
  console.log(customerList);
})();

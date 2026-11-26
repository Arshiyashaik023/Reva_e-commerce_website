const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

async function inspect() {
  console.log('=== ORDERS INSPECTION ===');
  const { data: allOrders, error: orderErr } = await s
    .from('orders')
    .select('id, created_at, order_number, customer_name, total_amount, currency_code, order_status, payment_status')
    .order('created_at', { ascending: false });

  if (orderErr) console.error('Orders error:', orderErr);
  else {
    console.log(`Total orders: ${allOrders.length}`);
    const paymentStatuses = {};
    const orderStatuses = {};
    const revenueByCurrency = {};
    allOrders.forEach(o => {
      paymentStatuses[o.payment_status] = (paymentStatuses[o.payment_status] || 0) + 1;
      orderStatuses[o.order_status] = (orderStatuses[o.order_status] || 0) + 1;
      if (o.payment_status === 'paid') {
        const curr = o.currency_code || 'TRY';
        revenueByCurrency[curr] = (revenueByCurrency[curr] || 0) + Number(o.total_amount || 0);
      }
    });
    console.log('Payment status breakdown:', paymentStatuses);
    console.log('Order status breakdown:', orderStatuses);
    console.log('Paid revenue by currency:', revenueByCurrency);
    console.log('Sample recent 3 orders:', allOrders.slice(0, 3));
  }

  console.log('\n=== PRODUCTS INSPECTION ===');
  const { data: allProducts, error: prodErr } = await s
    .from('products')
    .select('id, name_en, active, price');

  if (prodErr) console.error('Products error:', prodErr);
  else {
    console.log(`Total products: ${allProducts.length}`);
    console.log(`Active products: ${allProducts.filter(p => p.active).length}`);
    console.log(`Inactive products: ${allProducts.filter(p => !p.active).length}`);
  }

  console.log('\n=== PRODUCT VARIANTS & INVENTORY INSPECTION ===');
  const { data: allVariants, error: varErr } = await s
    .from('product_variants')
    .select('id, product_id, stock_quantity, color_id, size_id, sku, products(id, name_en, active)');

  if (varErr) console.error('Variants error:', varErr);
  else {
    console.log(`Total variants: ${allVariants.length}`);
    const outOfStock = allVariants.filter(v => v.stock_quantity === 0);
    const lowStock = allVariants.filter(v => v.stock_quantity > 0 && v.stock_quantity <= 5);
    console.log(`Out of stock variants (qty === 0): ${outOfStock.length}`);
    console.log(`Low stock variants (0 < qty <= 5): ${lowStock.length}`);
    console.log('Sample low stock / out of stock:', outOfStock.slice(0, 2), lowStock.slice(0, 2));
  }

  console.log('\n=== SIZES AND COLORS RELATIONS ===');
  const { data: sizes } = await s.from('product_sizes').select('id, name_en').limit(3);
  const { data: colors } = await s.from('product_colors').select('id, name_en').limit(3);
  console.log('Sizes sample:', sizes);
  console.log('Colors sample:', colors);
}

inspect().catch(console.error);

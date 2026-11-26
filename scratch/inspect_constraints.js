const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

async function inspectConstraints() {
  console.log('=== COUNTRIES ===');
  const { data: countries } = await s.from('countries').select('*').order('display_order', { ascending: true });
  console.log('Total countries:', countries?.length);
  console.log(countries);

  console.log('=== EXCHANGE RATES ===');
  const { data: rates } = await s.from('exchange_rates').select('*').order('currency_code', { ascending: true });
  console.log('Total exchange rates:', rates?.length);
  console.log('Sample 5 rates:', rates?.slice(0, 5));
  const sources = new Set(rates?.map(r => r.source));
  console.log('Distinct sources in exchange_rates:', Array.from(sources));

  console.log('=== SHIPPING RATES ===');
  const { data: shipping } = await s.from('shipping_rates').select('*, countries(name, code, active)');
  console.log('Total shipping rates:', shipping?.length);
  console.log(shipping);

  // Check unique constraints using postgres query via rpc or insert tests
  console.log('=== TESTING CONSTRAINTS ===');
  // Try inserting duplicate country code
  const { error: dupCountryErr } = await s.from('countries').insert({
    code: 'TR',
    name: 'Turkey Duplicate',
    currency_code: 'TRY',
    currency_symbol: '₺'
  });
  console.log('Duplicate country code test (TR):', dupCountryErr ? `Rejected (${dupCountryErr.code}: ${dupCountryErr.message})` : 'Allowed');

  // Try duplicate shipping rate for country_id
  if (shipping && shipping.length > 0) {
    const { error: dupShipErr } = await s.from('shipping_rates').insert({
      country_id: shipping[0].country_id,
      shipping_price: 99,
      currency_code: 'USD',
      active: true
    });
    console.log('Duplicate shipping rate test for same country_id:', dupShipErr ? `Rejected (${dupShipErr.code}: ${dupShipErr.message})` : 'Allowed (Need application-level check or unique constraint)');
    if (!dupShipErr) {
      // clean up if allowed
      await s.from('shipping_rates').delete().eq('country_id', shipping[0].country_id).eq('shipping_price', 99);
    }
  }
}

inspectConstraints().catch(console.error);

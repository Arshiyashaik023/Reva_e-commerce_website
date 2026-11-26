const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

async function inspect() {
  const tables = ['countries', 'exchange_rates', 'shipping_rates'];
  for (const table of tables) {
    const { data, error } = await s.from(table).select('*').limit(3);
    console.log('=== TABLE:', table, '===');
    if (error) {
      console.error('Error:', error);
    } else if (data && data.length > 0) {
      console.log('Count returned:', data.length);
      console.log('Columns:', Object.keys(data[0]));
      console.log('Sample rows:', JSON.stringify(data, null, 2));
    } else {
      console.log('Table exists but is empty');
      // Query information_schema
      const { data: cols } = await s.rpc('exec_sql', { sql: `SELECT column_name, data_type FROM information_schema.columns WHERE table_name = '${table}'` });
      console.log('Cols:', cols);
    }
  }

  // Also check RLS policies
  console.log('=== CHECKING RLS & GRANTS ===');
  const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  for (const table of tables) {
    const { data, error } = await anon.from(table).select('*').limit(1);
    console.log(`Anon select on ${table}:`, error ? `Denied (${error.code}: ${error.message})` : `Allowed (${data?.length} rows)`);
    const { error: insErr } = await anon.from(table).insert({ dummy: 1 });
    console.log(`Anon insert on ${table}:`, insErr ? `Blocked (${insErr.code}: ${insErr.message})` : 'Allowed');
  }
}

inspect().catch(console.error);

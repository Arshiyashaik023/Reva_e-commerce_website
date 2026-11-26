const fs = require('fs');
const path = require('path');

function searchInDir(dir, needle) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach(f => {
    let p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      searchInDir(p, needle);
    } else if (f.endsWith('.sql')) {
      const c = fs.readFileSync(p, 'utf8');
      if (c.includes(needle)) {
        console.log(`Found in ${p}:`);
        c.split('\n').forEach((l, i) => {
          if (l.includes(needle)) console.log(`  ${i+1}: ${l.trim()}`);
        });
      }
    }
  });
}

searchInDir('supabase', 'discount_end_at');

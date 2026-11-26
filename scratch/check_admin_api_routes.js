const fs = require('fs');
['src/app/api/admin/products/route.ts', 'src/app/api/admin/products/[id]/route.ts'].forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  console.log(`=== ${file} ===`);
  content.split('\n').forEach((l, i) => {
    if (l.includes('discount')) {
      console.log(`${i + 1}: ${l.trim()}`);
    }
  });
});

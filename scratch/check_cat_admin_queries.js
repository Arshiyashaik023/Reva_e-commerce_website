const fs = require('fs');
['src/app/categories/page.tsx', 'src/app/admin/(protected)/products/page.tsx'].forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  console.log(`=== ${file} ===`);
  content.split('\n').forEach((l, i) => {
    if (l.includes('discount') || l.includes('select(')) {
      console.log(`${i + 1}: ${l.trim()}`);
    }
  });
});

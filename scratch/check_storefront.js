const fs = require('fs');
['src/hooks/useProductSearch.ts', 'src/app/products/page.tsx', 'src/app/products/[slug]/page.tsx'].forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  console.log(`=== ${file} ===`);
  content.split('\n').forEach((l, i) => {
    if (l.includes('calculateProductDiscount') || l.includes('discount')) {
      console.log(`${i + 1}: ${l.trim()}`);
    }
  });
});

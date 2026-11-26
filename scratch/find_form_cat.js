const fs = require('fs');
const content = fs.readFileSync('src/components/admin/products/ProductFormClient.tsx', 'utf8');
content.split('\n').forEach((l, i) => {
  if (l.includes('categoryId') || l.includes('selectCategory')) {
    console.log(`${i + 1}: ${l.trim()}`);
  }
});

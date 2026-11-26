const fs = require('fs');
const content = fs.readFileSync('src/app/products/[slug]/page.tsx', 'utf8');
content.split('\n').forEach((l, i) => {
  if (l.includes('relatedProducts') || l.includes('setRelatedProducts')) {
    console.log(`${i + 1}: ${l.trim()}`);
  }
});

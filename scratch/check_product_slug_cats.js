const fs = require('fs');
const content = fs.readFileSync('src/app/products/[slug]/page.tsx', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
  if (l.includes('categories') || l.includes('category') || l.includes('relData')) {
    console.log(`${i + 1}: ${l.trim()}`);
  }
});

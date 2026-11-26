const fs = require('fs');
const content = fs.readFileSync('src/app/api/checkout/route.ts', 'utf8');
content.split('\n').forEach((l, i) => {
  if (l.includes('discount') || l.includes('calculateProductDiscount')) {
    console.log(`${i + 1}: ${l.trim()}`);
  }
});

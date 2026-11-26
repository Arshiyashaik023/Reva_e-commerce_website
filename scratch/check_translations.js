const fs = require('fs');
const content = fs.readFileSync('src/lib/adminTranslations.ts', 'utf8');
const lines = content.split('\n');
let inForm = false;
lines.forEach((l, i) => {
  if (l.includes('previewBadge') || l.includes('percentOff') || l.includes('discountTitle')) {
    console.log(`${i + 1}: ${l.trim()}`);
  }
});

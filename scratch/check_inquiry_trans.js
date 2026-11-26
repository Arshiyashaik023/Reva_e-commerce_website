const fs = require('fs');
const content = fs.readFileSync('src/lib/adminTranslations.ts', 'utf8');

['messages:', 'newsletter:', 'customers:'].forEach(k => {
  const idx = content.indexOf(k);
  if (idx !== -1) {
    console.log(`=== FOUND ${k} ===`);
    console.log(content.substring(idx, idx + 200));
  } else {
    console.log(`=== NOT FOUND ${k} ===`);
  }
});

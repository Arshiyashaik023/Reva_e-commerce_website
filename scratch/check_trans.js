const fs = require('fs');
const content = fs.readFileSync('src/lib/adminTranslations.ts', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
  if (l.includes('heroSlides') || l.includes('reviews:') || l.includes('instagramReels:')) {
    console.log(i + 1, l.trim());
  }
});

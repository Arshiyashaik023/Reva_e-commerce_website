const fs = require('fs');
const content = fs.readFileSync('src/lib/adminTranslations.ts', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
  if (l.includes('categories:') || l.includes('products:')) {
    console.log(i + 1, l.trim());
  }
});

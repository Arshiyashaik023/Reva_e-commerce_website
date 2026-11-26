const fs = require('fs');
const content = fs.readFileSync('src/components/home/CategoriesTranslations.ts', 'utf8');
console.log(content.slice(0, 1500));

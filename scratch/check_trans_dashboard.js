const fs = require('fs');
const content = fs.readFileSync('src/lib/adminTranslations.ts', 'utf8');

console.log('Has dashboard key?', content.includes('dashboard: {'));

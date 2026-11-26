const fs = require('fs');
const content = fs.readFileSync('src/lib/adminTranslations.ts', 'utf8');
const lines = content.split('\n');

let start = -1;
let end = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('customers: {')) start = i;
  if (lines[i].includes('footer: {') && i < 1000) end = i;
}
console.log(`Interface lines ${start + 1} to ${end + 15}:`);
console.log(lines.slice(start, end + 15).join('\n'));

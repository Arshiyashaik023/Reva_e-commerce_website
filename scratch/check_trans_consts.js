const fs = require('fs');
const content = fs.readFileSync('src/lib/adminTranslations.ts', 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('const ') || line.includes('interface ')) {
    console.log(`Line ${idx + 1}: ${line.slice(0, 80)}`);
  }
});

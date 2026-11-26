const fs = require('fs');
const content = fs.readFileSync('src/lib/adminTranslations.ts', 'utf8');

// Check the AdminTranslations interface definition
const ifaceMatch = content.match(/export interface AdminTranslations \{([\s\S]*?)\n\}/);
if (ifaceMatch) {
  console.log('Interface keys:');
  const lines = ifaceMatch[1].split('\n').filter(l => l.includes(': {') || l.includes('?: {'));
  console.log(lines.join('\n'));
}

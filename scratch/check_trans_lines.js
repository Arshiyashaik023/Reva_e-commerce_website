const fs = require('fs');
const content = fs.readFileSync('src/lib/adminTranslations.ts', 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.startsWith('export interface AdminTranslations') || 
      line.startsWith('export const enTranslations') || 
      line.startsWith('export const arTranslations')) {
    console.log(`Line ${idx + 1}: ${line}`);
  }
});

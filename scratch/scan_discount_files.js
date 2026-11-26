const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    if (isDirectory) {
      if (f !== 'node_modules' && f !== '.next' && f !== '.git') {
        walkDir(dirPath, callback);
      }
    } else {
      callback(path.join(dir, f));
    }
  });
}

const hits = [];
walkDir('src', (filepath) => {
  if (!filepath.endsWith('.ts') && !filepath.endsWith('.tsx') && !filepath.endsWith('.js')) return;
  const content = fs.readFileSync(filepath, 'utf8');
  if (content.includes('discount_start_at') || content.includes('discount_end_at') || content.includes('calculateProductDiscount')) {
    hits.push(filepath);
  }
});

console.log('Files with discount date/calc references:');
hits.forEach(h => console.log(' - ' + h));

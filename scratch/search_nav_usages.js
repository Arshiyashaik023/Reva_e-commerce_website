const fs = require('fs');
const path = require('path');

function walk(dir) {
  const files = [];
  fs.readdirSync(dir).forEach(f => {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) {
      if (f !== 'node_modules' && f !== '.next' && f !== '.git') {
        files.push(...walk(full));
      }
    } else if (/\.(tsx|ts)$/.test(f)) {
      files.push(full);
    }
  });
  return files;
}

const all = walk('src');
console.log('Searching for MobileMenu and nav links:');
all.forEach(f => {
  const code = fs.readFileSync(f, 'utf8');
  if (code.includes('MobileMenu')) console.log('MobileMenu in:', f);
  if (code.includes('categories') && code.includes('nav')) console.log('categories & nav in:', f);
  if (code.includes('footer') || code.includes('Footer')) console.log('Footer in:', f);
});

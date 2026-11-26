const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      if (f !== 'node_modules' && f !== '.next' && f !== '.git') walkDir(p, callback);
    } else if (f.endsWith('.ts') || f.endsWith('.tsx')) {
      callback(p);
    }
  });
}

walkDir('src', (filepath) => {
  const content = fs.readFileSync(filepath, 'utf8');
  if (content.includes('calculateProductDiscount')) {
    console.log(`=== ${filepath} ===`);
    const lines = content.split('\n');
    lines.forEach((l, i) => {
      if (l.includes('calculateProductDiscount')) {
        console.log(`  Line ${i+1}: ${l.trim()}`);
        for (let j = Math.max(0, i-5); j <= Math.min(lines.length-1, i+5); j++) {
          if (j !== i) console.log(`    ${j+1}: ${lines[j].trim()}`);
        }
      }
    });
  }
});

const fs = require('fs');
const path = require('path');

function walk(dir) {
  fs.readdirSync(dir).forEach(f => {
    let p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      if (f !== 'node_modules' && f !== '.next' && f !== '.git') walk(p);
    } else if (f.endsWith('.ts') || f.endsWith('.tsx')) {
      let content = fs.readFileSync(p, 'utf8');
      if (content.includes('verifyAdminApi')) {
        console.log(`Found verifyAdminApi in ${p}`);
      }
    }
  });
}

walk('src');

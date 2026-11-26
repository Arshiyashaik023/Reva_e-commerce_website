const fs = require('fs');
const path = require('path');

function searchDocs(dir) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach(f => {
    let p = path.join(dir, f);
    if (f.endsWith('.md')) {
      const c = fs.readFileSync(p, 'utf8');
      if (c.includes('discount_end_at')) {
        console.log(`Found in ${p}`);
      }
    }
  });
}

searchDocs('.');
searchDocs('c:/Users/shaik/.gemini/antigravity/brain');

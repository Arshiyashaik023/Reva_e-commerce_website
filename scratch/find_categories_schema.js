const fs = require('fs');
const path = require('path');

function searchFiles(dir) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach(f => {
    let p = path.join(dir, f);
    try {
      let stat = fs.statSync(p);
      if (stat.isDirectory()) {
        searchFiles(p);
      } else if (f.endsWith('.md') || f.endsWith('.jsonl') || f.endsWith('.json')) {
        let content = fs.readFileSync(p, 'utf8');
        if (content.includes('Table: categories') || (content.includes('categories') && content.includes('is_active') && content.includes('display_order'))) {
          const lines = content.split('\n');
          for (let i = 0; i < lines.length; i++) {
            if (lines[i].includes('categories') && (lines[i].includes('Column') || lines[i].includes('table') || lines[i].includes('Schema'))) {
              console.log(`Found in ${p} at line ${i+1}: ${lines[i]}`);
              for (let j = i; j < Math.min(lines.length, i + 25); j++) {
                console.log(`  ${lines[j]}`);
              }
              break;
            }
          }
        }
      }
    } catch (e) {}
  });
}

searchFiles('C:\\Users\\shaik\\.gemini\\antigravity\\brain');

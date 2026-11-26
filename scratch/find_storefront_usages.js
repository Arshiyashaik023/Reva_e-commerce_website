const fs = require('fs');
const path = require('path');

function searchFiles(dir, patterns) {
  const results = [];
  function walk(currentDir) {
    const list = fs.readdirSync(currentDir);
    for (const file of list) {
      if (file === 'node_modules' || file === '.next' || file === '.git') continue;
      const fullPath = path.join(currentDir, file);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        walk(fullPath);
      } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.jsx')) {
        const content = fs.readFileSync(fullPath, 'utf8');
        for (const pattern of patterns) {
          if (content.includes(pattern)) {
            results.push({ file: fullPath.replace(__dirname + path.sep, ''), pattern });
          }
        }
      }
    }
  }
  walk(dir);
  return results;
}

const found = searchFiles(path.join(__dirname, '..', 'src'), ['countries', 'exchange_rates', 'shipping_rates', 'currency', 'shipping']);
console.log('Matches:', JSON.stringify(found, null, 2));

const fs = require('fs');

function checkFile(filepath) {
  const content = fs.readFileSync(filepath, 'utf8');
  const lines = content.split('\n');
  console.log(`=== ${filepath} ===`);
  lines.forEach((l, i) => {
    if (l.toLowerCase().includes('discount')) {
      console.log(`${i + 1}: ${l.trim()}`);
    }
  });
}

checkFile('src/components/admin/products/ProductsTableClient.tsx');

const fs = require('fs');
const content = fs.readFileSync('src/app/api/admin/products/[id]/route.ts', 'utf8');
content.split('\n').forEach((l, i) => {
  if (l.includes('categoryId') || l.includes('categoryRow')) {
    console.log(`${i + 1}: ${l.trim()}`);
  }
});

const fs = require('fs');
const path = require('path');

function walk(dir) {
  const files = [];
  fs.readdirSync(dir).forEach(f => {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) {
      if (f !== 'node_modules' && f !== '.next' && f !== '.git' && f !== 'admin') {
        files.push(...walk(full));
      }
    } else if (/\.(tsx|ts|jsx|js)$/.test(f)) {
      files.push(full);
    }
  });
  return files;
}

const storefrontFiles = walk('src');
console.log('Scanning storefront files for category usages...');

const hits = [];
storefrontFiles.forEach(f => {
  const code = fs.readFileSync(f, 'utf8');
  const hasCategoryQuery = code.includes("from('categories')") || code.includes('from("categories")');
  const hasHardcodedCats = code.includes('SECTION_2_CATEGORIES') || code.includes('categories =') || code.includes('CATEGORIES =');
  const mentionsCategory = code.includes('/category/') || code.includes('category_id') || code.includes('Category');
  
  if (hasCategoryQuery || hasHardcodedCats) {
    hits.push({ file: f, hasCategoryQuery, hasHardcodedCats });
  }
});

console.log(JSON.stringify(hits, null, 2));

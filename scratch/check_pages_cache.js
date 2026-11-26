const fs = require('fs');
['src/app/products/page.tsx', 'src/app/products/[slug]/page.tsx', 'src/app/category/[slug]/page.tsx'].forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  console.log(`=== ${file} top lines ===`);
  console.log(content.split('\n').slice(0, 30).join('\n'));
});

const fs = require('fs');
['src/lib/adminAuth.ts', 'src/app/api/admin/products/route.ts'].forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`=== ${file} top lines ===`);
    console.log(fs.readFileSync(file, 'utf8').split('\n').slice(0, 45).join('\n'));
  }
});

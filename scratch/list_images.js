const fs = require('fs');

['public/images', 'public/images/collection1', 'public/images/collection2'].forEach(dir => {
  if (fs.existsSync(dir)) {
    console.log(`=== ${dir} ===`);
    console.log(fs.readdirSync(dir));
  }
});

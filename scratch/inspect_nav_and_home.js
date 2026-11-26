const fs = require('fs');

function checkFile(file) {
  if (!fs.existsSync(file)) return;
  console.log('=== ' + file + ' ===');
  const content = fs.readFileSync(file, 'utf8');
  console.log(content.slice(0, 1500));
}

checkFile('src/app/sections/Navbar/Navbar.tsx');
checkFile('src/app/sections/Navbar/components/MobileMenu.tsx');
checkFile('src/components/home/Categories.tsx');

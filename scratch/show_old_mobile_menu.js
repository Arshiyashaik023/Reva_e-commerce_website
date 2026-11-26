const { execSync } = require('child_process');

try {
  const content = execSync('git show 699a28d:src/app/sections/Navbar/components/MobileMenu.tsx', { encoding: 'utf8' });
  console.log('MobileMenu in 699a28d:');
  console.log(content.slice(0, 1500));
} catch (e) {
  console.log('Error showing git file:', e.message);
}

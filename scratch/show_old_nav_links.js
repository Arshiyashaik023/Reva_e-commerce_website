const { execSync } = require('child_process');

try {
  const content = execSync('git show 699a28d:src/app/sections/Navbar/components/NavLinks.tsx', { encoding: 'utf8' });
  console.log('NavLinks in 699a28d:');
  console.log(content);
} catch (e) {
  console.log('Error showing git file:', e.message);
}

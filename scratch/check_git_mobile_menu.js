const { execSync } = require('child_process');

try {
  const log = execSync('git log -S "MobileMenu" -p -- src/app/sections/Navbar/Navbar.tsx', { encoding: 'utf8' });
  console.log('MobileMenu git diffs in Navbar.tsx:');
  console.log(log.slice(0, 2000));
} catch (e) {
  console.log('Error:', e.message);
}

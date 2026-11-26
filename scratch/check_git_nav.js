const { execSync } = require('child_process');

try {
  const log = execSync('git log -n 10 --oneline src/app/sections/Navbar/', { encoding: 'utf8' });
  console.log('Git log for Navbar:');
  console.log(log);
} catch (e) {
  console.log('Error getting git log:', e.message);
}

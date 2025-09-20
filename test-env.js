const fs = require('fs');

console.log('Testing .env file reading...\n');

if (fs.existsSync('server/.env')) {
  const content = fs.readFileSync('server/.env', 'utf8');
  console.log('Raw content:');
  console.log(JSON.stringify(content));
  console.log('\nSplit by newlines:');
  const lines = content.split('\n').map(line => line.trim()).filter(line => line);
  console.log(lines);
  console.log('\nChecking for PORT=:');
  console.log('Contains PORT=:', content.includes('PORT='));
  console.log('Lines with PORT=:', lines.filter(line => line.startsWith('PORT=')));
} else {
  console.log('server/.env not found');
}

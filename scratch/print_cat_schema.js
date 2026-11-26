const fs = require('fs');
const schemas = JSON.parse(fs.readFileSync('C:\\Users\\shaik\\.gemini\\antigravity\\brain\\cac37e05-179c-4389-af32-90f77e3e36ac\\scratch\\parsed_schemas.json', 'utf8'));

console.log('Categories definition:');
console.log(JSON.stringify(schemas.categories, null, 2));

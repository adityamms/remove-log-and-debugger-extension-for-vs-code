const fs = require('fs');
const path = require('path');

const file = 'test.js';
const content = fs.readFileSync(file, 'utf8');

const regexes = [
  /\bconsole\.log\s*\([^)]*\);?/g,
  /\bconsole\.warn\s*\([^)]*\);?/g,
  /\bconsole\.error\s*\([^)]*\);?/g,
  /\bconsole\.info\s*\([^)]*\);?/g,
  /\bconsole\.debug\s*\([^)]*\);?/g,
  /\bdebugger\b\s*;?/g,
  /\bprint\s*\([^)]*\);?/g,
  /\bprintf\s*\([^)]*\);?/g,
  /\bSystem\.out\.print.*;?/g,
  /\bSystem\.err\.print.*;?/g,
];

let newContent = content;
for (const r of regexes) {
  newContent = newContent.replace(r, '');
}

fs.writeFileSync(file, newContent, 'utf8');

console.log('Cleanup applied to test.js.');

const fs = require('fs');
const path = require('path');

const screensDir = path.join(__dirname, 'frontend/mobile/src/screens/superadmin');
const files = fs.readdirSync(screensDir).filter(f => f.endsWith('.tsx'));

let modifiedCount = 0;

for (const file of files) {
  const filePath = path.join(screensDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');

  if (content.includes('StatusBar.currentHeight') && !content.includes('StatusBar,')) {
    // We need to add StatusBar to the react-native import.
    // Replace 'react-native'; or 'react-native'
    content = content.replace(/Platform,\s*/, 'Platform,\n  StatusBar,\n  ');
    if (!content.includes('StatusBar,')) {
        content = content.replace(/import {/, 'import {\n  StatusBar,\n  ');
    }

    fs.writeFileSync(filePath, content, 'utf-8');
    modifiedCount++;
    console.log('Fixed StatusBar import in', file);
  }
}

console.log('Total fixed:', modifiedCount);

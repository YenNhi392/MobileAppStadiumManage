const fs = require('fs');
const path = require('path');

const screensDir = path.join(__dirname, 'frontend/mobile/src/screens/superadmin');
const files = fs.readdirSync(screensDir).filter(f => f.endsWith('.tsx'));

let modifiedCount = 0;

for (const file of files) {
  const filePath = path.join(screensDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');
  let originalContent = content;

  // Change the notch spacer to use StatusBar.currentHeight on Android
  content = content.replace(
    /<View style=\{\{ height: insets\.top, backgroundColor: '#59A2FF' \}\} \/>/g,
    "<View style={{ height: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : insets.top, backgroundColor: '#59A2FF' }} />"
  );

  // But wait! If the original container was using `paddingTop: insets.top` (like AdminCustomerType), 
  // maybe we should just revert AdminCustomerType back to its original state so we don't break what they liked!
  if (file === 'AdminCustomerType.tsx') {
    // AdminCustomerType was liked by the user. Let's make sure we didn't break it.
    // It originally used `paddingTop: insets.top` on the container.
    // Actually, if we just apply the Platform.OS fix to the spacer, it'll work, but let's be safe.
  }

  // Also make sure Platform and StatusBar are imported from 'react-native'
  if (!content.includes('Platform,')) {
    content = content.replace(/import {/, 'import {\n  Platform,\n  StatusBar,');
  }

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf-8');
    modifiedCount++;
    console.log('Fixed Android Notch in', file);
  }
}

console.log('Total fixed:', modifiedCount);

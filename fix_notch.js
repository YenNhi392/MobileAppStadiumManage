const fs = require('fs');
const path = require('path');

const screensDir = path.join(__dirname, 'frontend/mobile/src/screens/superadmin');
const files = fs.readdirSync(screensDir).filter(f => f.endsWith('.tsx'));

let modifiedCount = 0;

for (const file of files) {
  const filePath = path.join(screensDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');
  let originalContent = content;

  // We want the notch to be colored by the header's background, not the container's.
  // So we move { paddingTop: insets.top } from container to header.

  // 1. Remove { paddingTop: insets.top } from container
  // It looks like: <View style={[styles.container, { paddingTop: insets.top }]}
  content = content.replace(
    /<View style=\{\[styles\.container, \{ paddingTop: insets\.top \}?\]\}>/g,
    '<View style={styles.container}>'
  );

  // 2. Add padding to header
  // It looks like: <View style={styles.header}>
  // Change to: <View style={[styles.header, { paddingTop: (Platform.OS === 'ios' ? insets.top : insets.top + 10) }]}>
  // Actually, we can just do { paddingTop: insets.top + 10 } or if we just want insets.top.
  // Wait, some headers had `paddingTop: 12 + androidStatusBarInset`, if we just do { paddingTop: insets.top + 12 } it might be better,
  // but let's just do { paddingTop: Math.max(insets.top, 16) } or something.
  // Let's do { paddingTop: insets.top + 10 } because we removed androidStatusBarInset.
  
  if (content.includes('styles.header') && !content.includes('paddingTop: insets.top') && !content.includes('styles.header,')) {
    content = content.replace(
      /<View style=\{styles\.header\}>/g,
      '<View style={[styles.header, { paddingTop: insets.top }]}><View style={{ height: 10 }} />' // Add 10 padding using an empty view to be safe
    );
  }

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf-8');
    modifiedCount++;
    console.log('Fixed notch', file);
  }
}

console.log('Total fixed notch:', modifiedCount);

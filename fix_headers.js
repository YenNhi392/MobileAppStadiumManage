const fs = require('fs');
const path = require('path');

const screensDir = path.join(__dirname, 'frontend/mobile/src/screens/superadmin');
const files = fs.readdirSync(screensDir).filter(f => f.endsWith('.tsx'));

let modifiedCount = 0;

for (const file of files) {
  const filePath = path.join(screensDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');
  let originalContent = content;

  // 1. Add useSafeAreaInsets import if missing
  if (!content.includes('useSafeAreaInsets')) {
    content = content.replace(
      /import\s+{[^}]*}\s+from\s+'react-native';/,
      match => match + "\nimport { useSafeAreaInsets } from 'react-native-safe-area-context';"
    );
  }

  // 2. Add const insets = useSafeAreaInsets() inside the component
  const componentMatch = content.match(/const\s+([A-Z][a-zA-Z0-9_]*)\s*(:\s*React\.FC(?:<[^>]+>)?\s*)?=\s*\([^)]*\)\s*=>\s*{|export\s+(?:default\s+)?function\s+([A-Z][a-zA-Z0-9_]*)\s*\([^)]*\)\s*{/);
  
  if (componentMatch && !content.includes('const insets = useSafeAreaInsets()')) {
    const insertPos = componentMatch.index + componentMatch[0].length;
    content = content.slice(0, insertPos) + "\n  const insets = useSafeAreaInsets();" + content.slice(insertPos);
  }

  // 3. Replace SafeAreaView with View + paddingTop
  if (content.includes('<SafeAreaView style={styles.container}>')) {
    content = content.replace(
      /<SafeAreaView style=\{styles\.container\}>/g,
      '<View style={[styles.container, { paddingTop: insets.top }]}>'
    );
  }
  // Replace SafeAreaView closing tags (only where it makes sense, we might have nested? usually not)
  // Actually, safe to replace all </SafeAreaView> with </View> since we replaced the opening tag.
  if (content.includes('</SafeAreaView>')) {
    content = content.replace(/<\/SafeAreaView>/g, '</View>');
  }
  // Remove unused SafeAreaView from imports
  content = content.replace(/\bSafeAreaView,\s*/g, '');

  // 4. Remove androidStatusBarInset
  content = content.replace(/const androidStatusBarInset =[^;]+;\n?/g, '');
  content = content.replace(/\+\s*androidStatusBarInset/g, '');
  content = content.replace(/paddingTop:\s*androidStatusBarInset,?\n?/g, '');

  // 5. Replace arrow.png Image with Icon
  const arrowImgRegex = /<Image\s+source=\{require\('\.\.\/\.\.\/assets\/icon\/arrow\.png'\)\}\s+style=\{[^\}]+\}\s+resizeMode="contain"\s*\/>/g;
  if (arrowImgRegex.test(content)) {
    // Make sure Icon is imported
    if (!content.includes("import Icon from 'react-native-vector-icons/Feather'")) {
       content = content.replace(/import\s+{[^}]*}\s+from\s+'react-native';/, match => match + "\nimport Icon from 'react-native-vector-icons/Feather';");
    }
    content = content.replace(arrowImgRegex, '<Icon name="arrow-left" size={24} color="white" />');
  }

  // Replace chevron-left with arrow-left
  content = content.replace(/<Icon\s+name="chevron-left"/g, '<Icon name="arrow-left"');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf-8');
    modifiedCount++;
    console.log('Fixed', file);
  }
}

console.log('Total fixed:', modifiedCount);

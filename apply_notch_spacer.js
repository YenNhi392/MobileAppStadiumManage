const fs = require('fs');
const path = require('path');

const screensDir = path.join(__dirname, 'frontend/mobile/src/screens/superadmin');
const files = fs.readdirSync(screensDir).filter(f => f.endsWith('.tsx'));

let modifiedCount = 0;

for (const file of files) {
  const filePath = path.join(screensDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');
  let originalContent = content;

  // 1. Revert the messy fix_notch.js changes
  content = content.replace(
    /<View style=\{\[styles\.header, \{ paddingTop: insets\.top \}?\]\}><View style=\{\{ height: 10 \}\} \/>/g,
    '<View style={styles.header}>'
  );

  // 2. Remove inline backgroundColor added to ScrollView/FlatList recently (the manual fixes I did)
  content = content.replace(/<ScrollView style=\{\{ flex: 1, backgroundColor: '#[^']+' \}\}/g, '<ScrollView');
  content = content.replace(/<FlatList\s+style=\{\{ flex: 1, backgroundColor: '#[^']+' \}\}/g, '<FlatList');
  content = content.replace(/<View style=\{\{ flex: 1, backgroundColor: '#F9F9FC' \}\}>/g, ''); // For ImportSlipList
  if (file === 'ImportSlipList.tsx') {
    // Need to remove the closing </View> that was added
    content = content.replace(/<\/FlatList>\s*\n\s*\)\}\s*\n\s*<\/View>/, '</FlatList>\n      )}\n');
  }

  // 3. Make sure container backgroundColor is NOT #59A2FF (revert my manual changes)
  // Check the known files
  const blueContainers = [
    'AdminVenueScreen.tsx', 'ImportSlipList.tsx', 'AdminSportEquip.tsx', 
    'AdminSportType.tsx', 'FacilityDetailScreen.tsx', 'BranchCourtList.tsx', 
    'BranchAdminDailyActivity.tsx', 'BranchAdminVenue.tsx', 'BranchAdminSportEquipment.tsx',
    'AdminAccountManagementScreen.tsx'
  ];
  if (blueContainers.includes(file)) {
    // Just find container: { ..., backgroundColor: '#59A2FF' } and change it to #F9F9FC or whatever
    let originalColor = '#F9F9FC';
    if (file === 'AdminAccountManagementScreen.tsx') originalColor = '#f0f1f6';
    if (file === 'FacilityDetailScreen.tsx') originalColor = '#f3f4f6';
    if (file === 'BranchCourtList.tsx') originalColor = '#F4F4F5';

    content = content.replace(
      /container:\s*\{([^}]*)backgroundColor:\s*'#59A2FF'([^}]*)\}/,
      `container: {$1backgroundColor: '${originalColor}'$2}`
    );
  }

  // 4. Inject the Notch Spacer right before <View style={styles.header}>
  if (content.includes('<View style={styles.header}>') && !content.includes('height: insets.top, backgroundColor:')) {
    content = content.replace(
      /<View style=\{styles\.header\}>/,
      "<View style={{ height: insets.top, backgroundColor: '#59A2FF' }} />\n      <View style={styles.header}>"
    );
  }

  // 5. Ensure the container has no paddingTop: insets.top
  content = content.replace(
    /<View style=\{\[styles\.container, \{ paddingTop: insets\.top \}?\]\}>/g,
    '<View style={styles.container}>'
  );

  // 6. Ensure arrow-left is there
  const arrowImgRegex = /<Image\s+source=\{require\('\.\.\/\.\.\/assets\/icon\/arrow\.png'\)\}\s+style=\{[^\}]+\}\s+resizeMode="contain"\s*\/>/g;
  if (arrowImgRegex.test(content)) {
    content = content.replace(arrowImgRegex, '<Icon name="arrow-left" size={24} color="white" />');
  }
  content = content.replace(/<Icon\s+name="chevron-left"/g, '<Icon name="arrow-left"');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf-8');
    modifiedCount++;
    console.log('Processed', file);
  }
}

console.log('Total processed:', modifiedCount);

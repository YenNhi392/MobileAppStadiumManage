const fs = require('fs');
const data = JSON.parse(fs.readFileSync('figma_data.json', 'utf8'));

let output = '';

function traverse(node, depth = 0) {
  const indent = '  '.repeat(depth);
  let info = `${indent}- [${node.type}] ${node.name}`;
  
  if (node.type === 'TEXT' && node.characters) {
    info += `: "${node.characters.replace(/\n/g, '\\n')}"`;
  }
  
  // extract basic styles
  if (node.fills && node.fills.length > 0 && node.fills[0].color) {
     const c = node.fills[0].color;
     info += ` (Color: rgba(${Math.round(c.r*255)}, ${Math.round(c.g*255)}, ${Math.round(c.b*255)}, ${c.a.toFixed(2)}))`;
  }
  
  output += info + '\n';
  
  if (node.children) {
    node.children.forEach(child => traverse(child, depth + 1));
  }
}

if (data.nodes && data.nodes['468:481']) {
  traverse(data.nodes['468:481'].document);
  fs.writeFileSync('figma_summary.md', output);
  console.log('Saved to figma_summary.md');
} else {
  console.log('Node not found in response');
}

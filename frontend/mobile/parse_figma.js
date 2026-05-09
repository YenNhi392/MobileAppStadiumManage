const fs = require('fs');
let raw = fs.readFileSync('figma_response.json', 'utf16le').replace(/^\uFEFF/, '');
const data = JSON.parse(raw);
function getStyle(node) {
  let s = [];
  if (node.fills && node.fills[0] && node.fills[0].color) {
    let c = node.fills[0].color;
    s.push(`bg: rgba(${Math.round(c.r*255)}, ${Math.round(c.g*255)}, ${Math.round(c.b*255)}, ${c.a})`);
  }
  if (node.cornerRadius) s.push(`radius: ${node.cornerRadius}`);
  if (node.style) {
    if (node.style.fontSize) s.push(`fontSize: ${node.style.fontSize}`);
    if (node.style.fontWeight) s.push(`fontWeight: ${node.style.fontWeight}`);
    if (node.style.fills && node.style.fills[0] && node.style.fills[0].color) {
      let c = node.style.fills[0].color;
      s.push(`color: rgba(${Math.round(c.r*255)}, ${Math.round(c.g*255)}, ${Math.round(c.b*255)}, ${c.a})`);
    }
  }
  return s.join(', ');
}
function extract(node, depth=0) {
  let res = '  '.repeat(depth) + node.name + ' (' + node.type + ') [' + getStyle(node) + ']';
  if(node.characters) res += ' -> ' + node.characters;
  console.log(res);
  if(node.children) node.children.forEach(c => extract(c, depth+1));
}
Object.values(data.nodes).forEach(n => extract(n.document));

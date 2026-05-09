const fs = require('fs');
let raw = fs.readFileSync('figma_response.json', 'utf8');
const data = JSON.parse(raw);
function getStyle(node) {
  let s = [];
  if (node.fills && node.fills[0] && node.fills[0].color) {
    let c = node.fills[0].color;
    s.push('bg: rgba(' + Math.round(c.r*255) + ', ' + Math.round(c.g*255) + ', ' + Math.round(c.b*255) + ', ' + c.a + ')');
  }
  if (node.cornerRadius) s.push('radius: ' + node.cornerRadius);
  if (node.style) {
    if (node.style.fontSize) s.push('fontSize: ' + node.style.fontSize);
    if (node.style.fontWeight) s.push('fontWeight: ' + node.style.fontWeight);
  }
  return s.join(', ');
}
function extract(node, depth) {
  depth = depth || 0;
  let res = '';
  for (let i = 0; i < depth; i++) res += '  ';
  res += node.name + ' (' + node.type + ') [' + getStyle(node) + ']';
  if (node.characters) res += ' -> ' + node.characters;
  console.log(res);
  if (node.children) node.children.forEach(function(c) { extract(c, depth + 1); });
}
Object.values(data.nodes).forEach(function(n) { extract(n.document); });

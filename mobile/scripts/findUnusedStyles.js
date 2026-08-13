// mobile/scripts/findUnusedStyles.js
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const styleFile = args[0] ? path.join(process.cwd(), args[0]) : path.join(process.cwd(), 'app/styles/screens/analysis.ts');
const componentsDir = path.join(process.cwd(), 'app');

if (!fs.existsSync(styleFile)) {
  console.error(`❌ Style file not found: ${styleFile}`);
  process.exit(1);
}

const styleContent = fs.readFileSync(styleFile, 'utf-8');

// Get style variable name (e.g., "AuthStyles" from "export const AuthStyles = StyleSheet.create({")
const styleNameMatch = styleContent.match(/export\s+const\s+(\w+)\s*=\s*StyleSheet\.create/);
const styleName = styleNameMatch ? styleNameMatch[1] : 'styles';

const styleKeys = [];
const lines = styleContent.split('\n');
for (const line of lines) {
  const match = line.match(/^(\s+)?(\w+)\s*:\s*\{/);
  if (match) {
    styleKeys.push(match[2]);
  }
}

console.log(`📊 Found ${styleKeys.length} style keys in ${path.basename(styleFile)}`);
console.log(`📊 Style variable name: ${styleName}`);

const unused = [];
const used = [];

function scanFiles(dir) {
  let files = [];
  const items = fs.readdirSync(dir);
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      files = files.concat(scanFiles(fullPath));
    } else if (item.endsWith('.tsx') || item.endsWith('.ts')) {
      files.push(fullPath);
    }
  }
  return files;
}

const allFiles = scanFiles(componentsDir);

for (const key of styleKeys) {
  let found = false;
  for (const file of allFiles) {
    const content = fs.readFileSync(file, 'utf-8');
    if (content.includes(`${styleName}.${key}`)) {
      found = true;
      break;
    }
  }
  if (found) {
    used.push(key);
  } else {
    unused.push(key);
  }
}

console.log(`\n✅ Used (${used.length}):`, used.join(', '));
console.log(`\n❌ Unused (${unused.length}):`, unused.join(', '));

const outputFile = `unused-styles-${path.basename(styleFile).replace('.ts', '')}.txt`;
fs.writeFileSync(
  path.join(process.cwd(), outputFile),
  `Style file: ${styleFile}\nStyle name: ${styleName}\n\nUsed:\n${used.join('\n')}\n\nUnused:\n${unused.join('\n')}`
);
console.log(`\n📁 Saved to ${outputFile}`);
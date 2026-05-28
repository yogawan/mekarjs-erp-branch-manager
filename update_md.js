const fs = require('fs');
const path = require('path');

const mdPath = './.agents/WEB_RINGKASAN_SCREEN_DAN_KODE.md';
const mdContent = fs.readFileSync(mdPath, 'utf8');

const lines = mdContent.split('\n');
const outLines = [];

let pendingSnippet = null;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  if (line.startsWith('### `')) {
    if (pendingSnippet) {
      outLines.push(...pendingSnippet);
      pendingSnippet = null;
    }
    
    outLines.push(line);
    
    const route = line.match(/^### `([^`]+)`/)[1];
    let pagePath = path.join('./app', route, 'page.tsx');
    if (route === '/') {
      pagePath = path.join('./app', 'page.tsx');
    }
    
    if (fs.existsSync(pagePath)) {
      const pageContent = fs.readFileSync(pagePath, 'utf8');
      
      // match the main return block roughly
      const defaultExportIndex = pageContent.indexOf('export default');
      if (defaultExportIndex !== -1) {
          const body = pageContent.substring(defaultExportIndex);
          const returnMatch = body.match(/return\s*\(\s*\n([\s\S]*?)\n\s*\);/);
          if (returnMatch) {
             let snippetLines = returnMatch[0].split('\n').slice(0, 10);
             snippetLines.push('      {/* ... */}');
             snippetLines.push('    );');
             
             pendingSnippet = [
               `- **Snippet UI Inti:**`,
               `  \`\`\`tsx`,
               ...snippetLines.map(l => `  ${l}`),
               `  \`\`\``
             ];
          } else {
             pendingSnippet = [
               `- **Snippet UI Inti:**`,
               `  \`\`\`tsx`,
               `  return (`,
               `    // UI Component rendered here`,
               `  );`,
               `  \`\`\``
             ];
          }
      }
    }
  } else if (line.trim() === '' && pendingSnippet) {
    outLines.push(...pendingSnippet);
    pendingSnippet = null;
    outLines.push(line);
  } else if (line.startsWith('## ') && pendingSnippet) {
    outLines.push(...pendingSnippet);
    pendingSnippet = null;
    outLines.push(line);
  } else {
    outLines.push(line);
  }
}

if (pendingSnippet) {
  outLines.push(...pendingSnippet);
}

fs.writeFileSync(mdPath, outLines.join('\n'));
console.log('Done');

const fs = require('fs');
const path = require('path');

const mdPath = './.agents/WEB_RINGKASAN_SCREEN_DAN_KODE.md';
let mdContent = fs.readFileSync(mdPath, 'utf8');

// Remove old snippets
mdContent = mdContent.replace(/- \*\*Snippet UI Inti:\*\*\n(?:  .*\n)*?  ```\n/g, '');

const lines = mdContent.split('\n');
const outLines = [];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  outLines.push(line);
  
  const match = line.match(/^### `([^`]+)`/);
  if (match) {
    const route = match[1];
    let pagePath = path.join('./app', route, 'page.tsx');
    if (route === '/') {
      pagePath = path.join('./app', 'page.tsx');
    }
    
    if (fs.existsSync(pagePath)) {
      const pageContent = fs.readFileSync(pagePath, 'utf8');
      
      const defaultExportIdx = pageContent.search(/export default (?:async )?function/);
      if (defaultExportIdx !== -1) {
         const body = pageContent.substring(defaultExportIdx);
         const returnMatches = [...body.matchAll(/return\s*[\(<]/g)];
         
         if (returnMatches.length > 0) {
           let lastReturnMatch = returnMatches[returnMatches.length - 1];
           
           // Heuristic: If the last return is very short (e.g. just returning a single component),
           // maybe there's a larger return earlier?
           // Actually, the main return of a component is always at the outer block level.
           // Finding the last return in the file is generally safe for `page.tsx`
           // unless there are helper functions defined at the bottom.
           
           const startIndex = lastReturnMatch.index;
           let snippet = body.substring(startIndex, startIndex + 2000); 
           
           let snippetLines = snippet.split('\n');
           
           // We want to capture up to 30 lines to give a good sense of the UI
           let maxLines = 30;
           let finalLines = snippetLines.slice(0, maxLines);
           
           let closed = false;
           // Try to find the closing );
           for(let j = 0; j < finalLines.length; j++) {
              if (finalLines[j].trim() === ');') {
                 finalLines = finalLines.slice(0, j + 1);
                 closed = true;
                 break;
              }
           }
           
           if (!closed && snippetLines.length > maxLines) {
              finalLines.push('      {/* ... bagian UI lainnya ... */}');
              finalLines.push('    );');
           }
           
           outLines.push(`- **Snippet Kode UI:**`);
           outLines.push(`  \`\`\`tsx`);
           finalLines.forEach(l => outLines.push(`  ${l}`));
           outLines.push(`  \`\`\``);
         }
      }
    }
  }
}

fs.writeFileSync(mdPath, outLines.join('\n'));
console.log('Done fixing snippets');

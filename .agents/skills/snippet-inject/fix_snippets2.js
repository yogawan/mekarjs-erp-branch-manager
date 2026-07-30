const fs = require("node:fs");
const path = require("node:path");

const mdPath = "./.agents/WEB_RINGKASAN_SCREEN_DAN_KODE.md";
let mdContent = fs.readFileSync(mdPath, "utf8");

mdContent = mdContent.replace(
  /- \*\*Snippet Kode UI:\*\*\n(?: {2}.*\n)*? {2}```\n/g,
  "",
);

const lines = mdContent.split("\n");
const outLines = [];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  outLines.push(line);

  const match = line.match(/^### `([^`]+)`/);
  if (match) {
    const route = match[1];
    let pagePath = path.join("./app", route, "page.tsx");
    if (route === "/") {
      pagePath = path.join("./app", "page.tsx");
    }

    if (fs.existsSync(pagePath)) {
      const pageContent = fs.readFileSync(pagePath, "utf8");

      const returnMatches = [...pageContent.matchAll(/return\s*[(<]/g)];
      if (returnMatches.length > 0) {
        let bestMatch = returnMatches[returnMatches.length - 1];

        for (const r of returnMatches) {
          const snippet = pageContent.substring(r.index, r.index + 500);
          if (
            snippet.includes("<Sidebar") ||
            snippet.includes("<main") ||
            snippet.includes("min-h-screen")
          ) {
            bestMatch = r;
            break; // The first one that has layout is usually the main one (e.g. if there's early returns that we want to skip? No, early returns with layout are loading states. Wait, actually the main return also has layout).
            // Let's pick the LAST one that has layout to bypass loading states.
          }
        }

        // Actually, let's find the last one that has layout
        for (let j = returnMatches.length - 1; j >= 0; j--) {
          const r = returnMatches[j];
          const snippet = pageContent.substring(r.index, r.index + 500);
          if (
            snippet.includes("<Sidebar") ||
            snippet.includes("<main") ||
            snippet.includes("min-h-screen")
          ) {
            bestMatch = r;
            break;
          }
        }

        const startIndex = bestMatch.index;
        const snippet = pageContent.substring(startIndex, startIndex + 2500);

        const snippetLines = snippet.split("\n");
        const maxLines = 35;
        let finalLines = snippetLines.slice(0, maxLines);

        let closed = false;
        for (let j = 0; j < finalLines.length; j++) {
          if (finalLines[j].trim() === ");") {
            finalLines = finalLines.slice(0, j + 1);
            closed = true;
            break;
          }
        }

        if (!closed && snippetLines.length > maxLines) {
          finalLines.push("      {/* ... bagian UI lainnya ... */}");
          finalLines.push("    );");
        }

        outLines.push(`- **Snippet Kode UI:**`);
        outLines.push(`  \`\`\`tsx`);
        for (const l of finalLines) outLines.push(`  ${l}`);
        outLines.push(`  \`\`\``);
      }
    }
  }
}

fs.writeFileSync(mdPath, outLines.join("\n"));
console.log("Done fixing snippets 2");

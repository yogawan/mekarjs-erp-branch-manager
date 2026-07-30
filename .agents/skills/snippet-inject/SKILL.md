---
name: snippet-inject
description: Inject UI code snippets from Next.js route page.tsx files into documentation markdown. Use when you need to auto-populate a screen/route documentation file with the actual JSX return statement from each corresponding page component.
metadata:
  author: MekarJS ERP Team
  version: "1.0.0"
---

# Snippet Inject

Automatically extracts the main return statement (UI code) from Next.js `app/**/page.tsx` route files and injects them as code snippets into a documentation markdown file.

## How It Works

1. Parses a markdown file for route references matching pattern `` ### `{route}` ``
2. Resolves the corresponding `app/{route}/page.tsx` (or `app/page.tsx` for `/`)
3. Extracts the main return statement JSX from the default export function
4. Injects it as a `` ```tsx `` code block under each route heading

## Scripts

### `fix_snippets.js` — Simple extraction

Uses the **last** `return` statement in the page component. Best for pages with a single clean return.

```
node fix_snippets.js
```

### `fix_snippets2.js` — Layout-aware extraction

Searches for `return` statements containing layout markers (`<Sidebar`, `<main`, `min-h-screen`) to find the most relevant return, bypassing loading states and early returns. **Recommended for most pages.**

```
node fix_snippets2.js
```

## Usage

The script reads from `.agents/WEB_RINGKASAN_SCREEN_DAN_KODE.md` by default. Edit the `mdPath` variable to target a different file.

```js
const mdPath = './docs/architecture/web-branch-manager-ringkasan-screen-dan-kode.md';
```

## Expected Markdown Format

The markdown should have route entries like:

```markdown
### `/dashboard-keuangan`

Some description here...
```

The script will append:
```markdown
- **Snippet Kode UI:**
  ```tsx
  // extracted return statement JSX
  ```
```

## Output

The script overwrites the markdown file in-place. Always commit or backup before running.

# 2. Setup and settings

## What you need installed

| Tool | Check with | Why |
|---|---|---|
| Node.js (v20 or newer; this machine has v24) | `node -v` | Runs Vite, the tests and the build |
| npm (comes with Node) | `npm -v` | Installs libraries and runs the project's commands |
| Git | `git --version` | Version control |
| VS Code (recommended) | n/a | Editor with built-in TypeScript support |

## First-time setup

```bash
git clone https://github.com/WhiteWolfUnited/CodeBuildShift.git
cd CodeBuildShift/web
npm install        # reads package-lock.json and downloads every library into node_modules/
npm run dev        # starts the dev server at http://localhost:5173
```

## The npm commands

These are defined in the `"scripts"` section of [`web/package.json`](../web/package.json). Run them from inside `web/`.

| Command | What runs | What it does |
|---|---|---|
| `npm run dev` | `vite` | Starts a local server. Saving a file updates the browser instantly (*hot module replacement*), usually without losing what's on screen. |
| `npm test` | `vitest run` | Runs every `*.test.tsx` file once and reports pass or fail. `npx vitest` (no `run`) keeps watching and reruns on save. |
| `npm run build` | `tsc -b && vite build` | First, TypeScript checks every type (`tsc -b`) and stops the build if anything is wrong. Then Vite bundles the app into `web/dist/`: plain HTML, CSS and JS files you can host anywhere. |
| `npm run preview` | `vite preview` | Serves the `dist/` build locally so you can check the production version before deploying. |
| `npm run lint` | `oxlint` | Looks for suspicious code such as unused variables or hooks used wrongly. |

`&&` means "run the second command only if the first one succeeded".

## Every config file, explained

### `web/package.json`

```jsonc
{
  "name": "web",            // the package name (only matters if published to npm; it isn't)
  "private": true,          // stops it being published to npm by accident
  "version": "0.0.0",
  "type": "module",         // .js files use modern `import`/`export` syntax
  "scripts": { ... },       // the commands above
  "dependencies": {         // libraries the SITE needs in the browser
    "react": "^19.3.1",     // React itself
    "react-dom": "^19.3.1"  // connects React to the browser's page (the DOM)
  },
  "devDependencies": {      // tools needed only while developing, never shipped to visitors
    "vite", "@vitejs/plugin-react",           // dev server, build, React support
    "typescript", "@types/react", "@types/react-dom", "@types/node",  // TypeScript and type definitions
    "vitest", "jsdom",                        // test runner and a fake browser for tests
    "@testing-library/react", "@testing-library/jest-dom", "@testing-library/user-event",  // test helpers
    "oxlint"                                  // linter
  }
}
```

**Version symbols:** `^19.3.1` means "19.3.1 or any newer 19.x". `~7.0.2` means "7.0.x only". The exact versions installed are pinned in `package-lock.json`, so everyone gets the same ones. Commit that file and never edit it by hand.

### `web/vite.config.ts`

```ts
/// <reference types="vitest/config" />   // lets TypeScript understand the `test` block below
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],        // turns JSX into JavaScript and enables instant React refresh
  test: {                    // settings for Vitest
    environment: 'jsdom',    // tests run in jsdom, a fake browser, so components can render
    globals: true,           // allows describe/it/expect without importing (we import them anyway)
    setupFiles: './src/setupTests.ts',  // runs before the tests
  },
})
```

Settings you may add later:
- `server: { port: 3000 }` to change the dev port.
- `server: { proxy: { '/api': 'http://localhost:8000' } }` to forward API calls to a local backend. See [Adding an API](06-adding-an-api.md#option-b-local-backend-with-the-vite-proxy).

### `web/tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`

The code runs in two different places, the browser and Node.js, so there are two configs. `tsconfig.json` just points to both.

`tsconfig.app.json` covers your app code in `src/`:

| Setting | Meaning |
|---|---|
| `"target": "es2023"`, `"lib": ["ES2023", "DOM"]` | Write modern JavaScript; browser APIs such as `document` and `localStorage` exist |
| `"types": ["vite/client"]` | Knows about Vite extras such as `import.meta.env` |
| `"jsx": "react-jsx"` | Understands JSX (the HTML-like syntax in `.tsx` files) |
| `"moduleResolution": "bundler"` | Resolve imports the way Vite does |
| `"noEmit": true` | TypeScript only *checks*; Vite does the actual converting |
| `"verbatimModuleSyntax": true` | Type-only imports must say `import type`, e.g. `import type { Project } from '../content'` |
| `"noUnusedLocals"`, `"noUnusedParameters"` | An unused variable is an error. Keeps code clean |
| `"erasableSyntaxOnly": true` | Only TypeScript features that can simply be deleted to get JavaScript (no `enum`, for example) |
| `"noFallthroughCasesInSwitch": true` | Every `case` in a `switch` must `break` or `return` |
| `"skipLibCheck": true` | Don't type-check the libraries in node_modules (faster) |
| `"include": ["src"]` | Check every file in `src/` |

`tsconfig.node.json` covers only `vite.config.ts`, which runs in Node, so it uses `"types": ["node"]` and no DOM.

### `web/.oxlintrc.json`

```json
"rules": {
  "react/rules-of-hooks": "error",          // hooks (useState, useEffect…) must be called at the top of a component, never inside if/loops
  "react/only-export-components": "warn"    // files that hold components should only export components, so instant refresh works
}
```

### `web/src/setupTests.ts`

```ts
import '@testing-library/jest-dom/vitest'   // adds checks such as expect(el).toBeInTheDocument()
afterEach(() => {
  localStorage.clear()     // a saved theme from one test must not leak into the next
  vi.restoreAllMocks()     // undo any fakes, e.g. a faked matchMedia
})
```

### `.gitignore` (repo root)

Tells git what never to commit:

| Pattern | Why |
|---|---|
| `node_modules/` | Hundreds of MB, rebuilt by `npm install` |
| `dist/`, `coverage/`, `*.tsbuildinfo`, `.vite/` | Generated output |
| `*.log` | Log files |
| `.env`, `.env.*` (but not `.env.example`) | **Secrets and per-machine settings** |
| `*.local` | Local-only overrides |
| `.claude/settings.local.json` | Your personal Claude Code settings |
| `.vscode/*` (except `extensions.json`), `.idea/` | Editor settings |
| `.DS_Store`, `Thumbs.db`, `desktop.ini` | OS junk files |

### `web/index.html`

| Tag | Purpose |
|---|---|
| `<html lang="en" data-theme="dark">` | Language for screen readers; start in dark theme |
| `<link rel="icon">` | The browser tab icon |
| `<meta name="viewport">` | Makes phones use the real screen width instead of zooming out |
| `<title>`, `<meta name="description">` | What Google shows |
| `<meta property="og:*">` | What LinkedIn and Slack show when the link is shared |
| `<div id="root">` | Where React draws the page |
| `<script type="module" src="/src/main.tsx">` | Starts the app |

## Git settings for this repo

| Level | Setting | Value |
|---|---|---|
| Repo | remote `origin` | `https://github.com/WhiteWolfUnited/CodeBuildShift.git` |
| Repo | branches | `main` and `dev`, each tracking `origin` |
| Global | `user.name` / `user.email` | `rootremedyreset-del` / your Root Remedy Reset address. To use a different identity for this repo only, run `git config --local user.name "..."` and `git config --local user.email "..."` |
| System | `core.autocrlf=true` | Converts line endings to Windows style on checkout (this is what the "LF will be replaced by CRLF" warnings mean; harmless) |
| System | `credential.helper=manager` | Windows remembers your GitHub login |
| System | `pull.rebase=false` | `git pull` merges |

See them yourself with `git config --list --show-origin`.

## Recommended VS Code extensions

- **Oxc** (`oxc.oxc-vscode`): shows oxlint problems as you type.
- **Markdown Preview Mermaid Support**: draws the diagrams in these docs.
- **Vitest** (`vitest.explorer`): run single tests from the sidebar.

## Troubleshooting

| Problem | Fix |
|---|---|
| `npm run dev` says the port is in use | Another dev server is running. Close it, or run `npx vite --port 5174` |
| Blank white page | Open the browser DevTools (`F12`) → Console and read the red error |
| `Cannot find module …` | Run `npm install` in `web/` |
| A test says "Unable to find an element" | Read the printed HTML under the error: it shows what *did* render |
| Changes don't show | Hard-refresh with `Ctrl+Shift+R`; check you saved the file |

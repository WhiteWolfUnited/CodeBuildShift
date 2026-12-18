# 1. Project overview

## What this is

CodeBuildShift is a personal portfolio website. It's one scrolling page with six parts, in this order:

1. **Hero**: logo, name, a one-line headline, a tagline and three buttons (View projects, Download resume, Contact).
2. **Featured projects**: cards showing the problem, your role, the tech stack, the outcome and links.
3. **Experience**: a timeline of roles, newest first.
4. **Skills**: grouped into Cloud & DevOps, Backend, Frontend, Data and AI.
5. **About**: two or three sentences.
6. **Contact**: email, LinkedIn, GitHub and the résumé.

A sticky menu at the top jumps to each section, and a button switches between dark and light themes.

The order comes from research in the portfolio plan: recruiters skim for a few seconds, so real projects come right after the hero.

## Tech stack

| Tool | What it is | Why we use it |
|---|---|---|
| [React 19](https://react.dev) | A JavaScript library for building user interfaces out of small reusable pieces called *components* | The most widely used UI library; good for learning and for jobs |
| [TypeScript](https://www.typescriptlang.org) | JavaScript with types, so mistakes such as a misspelled property show up in the editor before you run anything | Catches bugs early and makes the editor's autocomplete smarter |
| [Vite](https://vite.dev) | A dev server and build tool | Starts in milliseconds and reloads instantly when you save |
| [Vitest](https://vitest.dev) | A test runner built on Vite | Same config as Vite, fast |
| [Testing Library](https://testing-library.com) | Helpers for testing components the way a user sees them (by text, by role) | Tests stay valid when you restyle |
| Plain CSS | One stylesheet with CSS variables for the themes | No extra tools to learn |
| [oxlint](https://oxc.rs) | A linter: it flags suspicious code | Fast, and comes with the Vite template |

## Folder tree

```text
CodeBuildShift/
├── .gitignore              Which files git must NOT track (node_modules, build output, secrets)
├── README.md               How to run the project
├── docs/                   These guides
│   └── superpowers/specs/  The design decision record
└── web/                    The React app (everything runs from here)
    ├── index.html          The single HTML page the browser loads first
    ├── package.json        The project's name, npm commands, and the list of libraries
    ├── package-lock.json   The exact version of every library installed (don't edit by hand)
    ├── vite.config.ts      Settings for Vite (dev server, build) and Vitest (tests)
    ├── tsconfig.json       Entry point for TypeScript settings, points to the two below
    ├── tsconfig.app.json   TypeScript settings for the app code in src/
    ├── tsconfig.node.json  TypeScript settings for vite.config.ts (runs in Node, not the browser)
    ├── .oxlintrc.json      Linter rules
    ├── public/             Files served as-is, at the site root
    │   └── codebuildshift-logo.svg
    ├── node_modules/       Installed libraries (created by npm install, never committed)
    ├── dist/               Production build output (created by npm run build, never committed)
    └── src/                The source code
        ├── main.tsx        The starting point: mounts React into index.html
        ├── App.tsx         The top component: lays out every section
        ├── content.ts      ALL the site's text and data, plus its TypeScript types
        ├── index.css       All the styles, including the dark and light themes
        ├── useTheme.ts     A custom hook that remembers and applies the theme
        ├── setupTests.ts   Runs before tests: adds extra checks and cleans up after each test
        ├── App.test.tsx    The tests
        └── components/     One file per piece of the page
            ├── Nav.tsx           Sticky top bar: logo, section links, theme button
            ├── Hero.tsx          The top banner with the three buttons
            ├── Projects.tsx      The project cards
            ├── Experience.tsx    The timeline
            ├── Skills.tsx        The skill groups
            ├── About.tsx         The about paragraphs
            ├── Contact.tsx       The contact links
            └── ExternalLink.tsx  A link that opens in a new tab safely
```

## What each source file does

### `index.html`
The only HTML file. It contains an empty `<div id="root"></div>` and a `<script>` tag that loads `src/main.tsx`. React fills that empty div with the whole page. The `<head>` holds the page title, the description, and the "Open Graph" tags that control how the link looks when shared on LinkedIn or Slack. `data-theme="dark"` on `<html>` makes the page start dark before JavaScript loads, so it doesn't flash white.

### `src/main.tsx`
Three jobs: load the stylesheet, find `#root`, and tell React to render `<App />` there. `<StrictMode>` is a development-only helper: it runs some code twice on purpose to expose bugs. It does nothing in production.

### `src/App.tsx`
The *root component*. It reads the theme from `useTheme()` and the data from `content`, and passes each piece down to the right section component. It decides the order of the sections.

### `src/content.ts`
Two parts:
1. **Types** (`Project`, `Role`, `SkillGroup`, `Content`): the *shape* each piece of data must have. If you forget a field or misspell one, TypeScript underlines it in red.
2. **`content`**: the actual data. Lines marked `TODO` are placeholders.

### `src/components/*.tsx`
Each component is a function that takes data (called *props*) and returns what to show. None of them contains site text; it all comes in through props. That means you can reuse them and test them with fake data.

### `src/useTheme.ts`
A *custom hook*, a reusable piece of stateful logic. It picks the starting theme (saved choice, else the device's preference, else dark), applies it to the page, saves it, and returns `theme` plus a `toggle` function.

### `src/index.css`
All styles. The top defines colours as CSS variables (`--bg`, `--text`, `--accent`…) twice: once for `[data-theme='dark']` and once for `[data-theme='light']`. Everything else uses those variables, so switching the theme just swaps the variable values.

### `src/App.test.tsx` and `src/setupTests.ts`
Automated checks that the page renders what it should. See [Flows → tests](04-flows.md#6-test-flow).

## How to change things (cheat sheet)

| I want to… | Edit |
|---|---|
| Change any text, add a project or a role | `web/src/content.ts` |
| Change colours or spacing | `web/src/index.css` |
| Change the page title or link preview | `web/index.html` |
| Add the résumé | Put the PDF at `web/public/resume.pdf` (remove your phone number and home address first) |
| Add a new section | New file in `web/src/components/`, then add it to `App.tsx` and a link in `Nav.tsx`. See the [tutorial exercise](05-react-tutorial.md#exercise-3-add-a-certifications-section) |
| Change the logo | Replace `web/public/codebuildshift-logo.svg` |

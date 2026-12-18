# 4. Flows: how everything happens, step by step

Each flow below has a diagram, then the same steps in words with the file and line that does each one.

---

## 1. Startup flow: from URL to page

What happens when you open http://localhost:5173:

```mermaid
sequenceDiagram
    participant B as Browser
    participant V as Vite dev server
    participant M as main.tsx
    participant R as React
    participant A as App
    participant T as useTheme

    B->>V: GET /
    V-->>B: index.html (empty div#root, data-theme="dark")
    B->>V: GET /src/main.tsx
    V-->>B: main.tsx converted to JavaScript
    B->>M: run main.tsx
    M->>M: import './index.css' (styles applied)
    M->>R: createRoot(#root).render(<App/>)
    R->>A: call App()
    A->>T: useTheme()
    T->>T: initialTheme(): localStorage → device preference → 'dark'
    T-->>A: { theme, toggle }
    A-->>R: JSX tree (Nav, Hero, main…)
    R->>R: call each component with its props
    R->>B: create the real HTML elements inside #root
    R->>T: run useEffect: set html[data-theme], save to localStorage
    B->>V: GET /codebuildshift-logo.svg (from public/)
```

In words:

1. **The browser asks for `/`.** Vite sends [`web/index.html`](../web/index.html). It's almost empty: a `<div id="root">` and one script tag.
2. **The script tag loads `/src/main.tsx`.** Browsers can't run TypeScript or JSX, so Vite converts the file to plain JavaScript on the fly and sends that.
3. **[`main.tsx`](../web/src/main.tsx) runs.** It imports `index.css` (Vite injects the styles), finds `#root`, and calls `createRoot(...).render(<App />)`.
4. **React calls `App()`.** [`App.tsx`](../web/src/App.tsx) is a function. It first calls `useTheme()`.
5. **[`useTheme`](../web/src/useTheme.ts) picks the starting theme.** `initialTheme()` checks `localStorage.getItem('theme')`. If nothing is saved, it asks the browser whether the device prefers light (`matchMedia('(prefers-color-scheme: light)')`). Otherwise it uses `'dark'`.
6. **`App` returns JSX**: a description of the page that passes slices of `content` as props to each section.
7. **React calls each component** (`Nav(...)`, `Hero(...)`, `Projects(...)`…), each returning more JSX, until everything is plain HTML elements.
8. **React creates the real elements** inside `#root`. The page appears.
9. **Effects run after the page is drawn.** `useTheme`'s `useEffect` sets `<html data-theme="…">` and saves the theme.
10. **The browser loads the images** referenced in the HTML, such as the logo from `public/`.

> In development, `<StrictMode>` runs steps 4–9 twice on purpose, to surface bugs. You'll see effects run twice in the console. That's normal and doesn't happen in production.

---

## 2. Data flow: from `content.ts` to the screen

Data flows **one way, downward**: from `content.ts`, through `App`, into components as props. Components never change their props.

```mermaid
flowchart TB
    C["content.ts<br/>content.projects = [ {title:'Jira-to-Slack alerts', …}, … ]"]
    C -->|import { content }| A["App.tsx<br/>&lt;Projects projects={content.projects} /&gt;"]
    A -->|props.projects| P["Projects.tsx<br/>projects.map(p => &lt;article&gt;…)"]
    P -->|for each project| CARD["&lt;article class='card'&gt;<br/>&lt;h3&gt;Jira-to-Slack alerts&lt;/h3&gt;…"]
    P -->|if p.links exists| L["ExternalLink × n"]
    CARD --> DOM["What you see"]
```

Following one project card all the way:

1. In `content.ts`, `content.projects[0]` is `{ title: 'Jira-to-Slack alerts', problem: '…', stack: ['Python', …], … }`.
2. `App.tsx` imports `content` and writes `<Projects projects={content.projects} />`. The curly braces mean "this is a JavaScript value, not text".
3. `Projects` receives `{ projects }`. If the array is empty it shows "Projects coming soon."; otherwise it calls `projects.map(...)`, turning each project into an `<article>`.
4. Inside each card:
   - `{p.title}` puts the title text in an `<h3>`.
   - `p.stack.map(...)` turns each tech into a chip `<li>`.
   - `{p.links && p.links.length > 0 && (...)}` draws the links row only if there are links.
5. Each `key={...}` tells React which card is which, so it can update lists efficiently.

**To change what's shown, change the data.** Add an object to `content.projects` and a new card appears; no component changes needed.

---

## 3. Theme-toggle flow: from click to new colours

This is the only flow that changes something after the page loads, so it's the one that uses *state*.

```mermaid
sequenceDiagram
    actor U as You
    participant N as Nav (button)
    participant T as useTheme (state)
    participant R as React
    participant D as html element
    participant S as localStorage
    participant CSS as index.css

    U->>N: click ☀
    N->>T: onToggleTheme() → toggle()
    T->>T: setTheme('dark' → 'light')
    T->>R: state changed, re-render App
    R->>N: Nav gets theme='light' → shows ☾, label "Switch to dark theme"
    R->>T: theme changed → run useEffect
    T->>D: dataset.theme = 'light'
    T->>S: setItem('theme','light')
    D->>CSS: [data-theme='light'] now matches
    CSS-->>U: new colour variables, page repaints
```

1. `Nav`'s button has `onClick={onToggleTheme}`. That's the `toggle` function `App` got from `useTheme` and passed down as a prop.
2. `toggle` calls `setTheme(t => t === 'dark' ? 'light' : 'dark')`.
3. **Changing state tells React to re-render.** React calls `App()` again. This time `useTheme` returns `'light'`, so `Nav` shows ☾ and the label changes.
4. Because `theme` is in the effect's dependency list (`[theme]`), the effect runs again: it sets `data-theme="light"` on `<html>` and saves it.
5. The CSS rule `[data-theme='light'] { --bg: #f8fafc; … }` now matches, so every colour that uses `var(--bg)` and friends changes at once.
6. **Next visit:** `initialTheme()` finds `'light'` in localStorage and starts there.

Callbacks go **up** (child calls a function it was given) while data goes **down** (parent passes props). That's the core React pattern.

---

## 4. Navigation flow: clicking a menu link

No JavaScript is involved. It's plain HTML anchors:

```mermaid
flowchart LR
    CLICK["Click 'Experience'"] --> HREF["a href='#experience'"]
    HREF --> FIND["Browser finds id='experience'"]
    FIND --> SCROLL["Smooth scroll<br/>(scroll-behavior: smooth)"]
    SCROLL --> OFFSET["Stops 4.5rem early<br/>(scroll-padding-top) so the sticky menu doesn't cover the heading"]
```

People who turn on "reduce motion" in their OS get an instant jump instead (`@media (prefers-reduced-motion: reduce)` in `index.css`).

---

## 5. Build flow: from source to deployable files

```mermaid
flowchart LR
    CMD["npm run build"] --> TSC["tsc -b<br/>type-check everything"]
    TSC -->|errors| STOP["❌ build stops"]
    TSC -->|ok| VB["vite build"]
    VB --> B1["bundle all .tsx/.ts into one JS file<br/>remove unused code, minify"]
    VB --> B2["bundle CSS into one file"]
    VB --> B3["copy public/ as-is"]
    VB --> B4["rewrite index.html to point at the hashed files"]
    B1 & B2 & B3 & B4 --> OUT["web/dist/<br/>index.html<br/>assets/index-[hash].js<br/>assets/index-[hash].css<br/>codebuildshift-logo.svg"]
```

The `[hash]` in file names changes whenever the content changes, so browsers and CDNs can cache files forever and still pick up new versions.

---

## 6. Test flow

```mermaid
flowchart TB
    CMD["npm test"] --> VT["Vitest reads vite.config.ts → test block"]
    VT --> ENV["Start jsdom (fake browser)"]
    ENV --> SETUP["Run setupTests.ts<br/>(adds toBeInTheDocument etc.)"]
    SETUP --> FILES["Find *.test.tsx"]
    FILES --> EACH["For each it(...):"]
    EACH --> R["render(&lt;App /&gt;) into jsdom"]
    R --> Q["Query like a user:<br/>getByRole('link', { name: 'Contact' })"]
    Q --> E["expect(...) checks"]
    E --> CLEAN["afterEach: clear localStorage, restore mocks"]
    CLEAN --> EACH
    EACH --> REPORT["✓ 11 passed"]
```

What the tests in [`App.test.tsx`](../web/src/App.test.tsx) check:

| Test | Guards against |
|---|---|
| shows the name, headline and tagline | The hero breaking |
| hero buttons for projects, resume and contact | Buttons pointing to the wrong place |
| nav links point at sections that exist, projects first | A menu link that scrolls nowhere |
| renders every experience role | A role silently missing |
| contact links: mailto, and external links open safely | Broken email link; new tabs without `rel="noreferrer"` |
| starts in light theme when the visitor prefers light | Ignoring the device setting |
| theme toggle switches between dark and light | The button not working |
| shows a placeholder when there are no projects | An empty, confusing grid |
| renders a project without links and no empty links row | Crashes on optional data |
| project links open in a new tab safely | Same safety rule on cards |
| hides empty groups | An "AI" heading with nothing under it |

Tests find elements by **role and visible text**, the way a user or screen reader would, so they don't break when you rename a CSS class.

---

## 7. Edit-to-browser flow (while developing)

```mermaid
flowchart LR
    SAVE["Save content.ts"] --> WATCH["Vite notices the change"]
    WATCH --> HMR["Sends just that module to the browser (HMR)"]
    HMR --> REFRESH["React Fast Refresh re-renders affected components"]
    REFRESH --> SEE["Change visible in under 1 second, theme choice kept"]
```

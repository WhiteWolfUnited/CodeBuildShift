# 5. React tutorial, using this project

Every lesson uses real code from `web/src/`. Keep `npm run dev` running in one terminal and the browser open next to your editor: when you try something, you'll see it immediately.

---

## Lesson 1: Components are functions that return markup

Open [`components/About.tsx`](../web/src/components/About.tsx):

```tsx
export function About({ paragraphs }: { paragraphs: string[] }) {
  return (
    <section id="about" aria-labelledby="about-title">
      <h2 id="about-title">About</h2>
      {paragraphs.map((p) => (
        <p key={p} className="prose">{p}</p>
      ))}
    </section>
  )
}
```

- A **component** is a function whose name starts with a capital letter and returns **JSX**.
- **JSX** looks like HTML but lives inside JavaScript. React turns it into real page elements.
- `export` lets other files `import { About } from './components/About'`.
- You use it like an HTML tag: `<About paragraphs={content.about} />`.

### JSX differs from HTML in a few ways

| HTML | JSX | Why |
|---|---|---|
| `class="card"` | `className="card"` | `class` is a reserved word in JavaScript |
| `for="x"` | `htmlFor="x"` | same reason |
| `<img>` | `<img />` | every tag must be closed |
| `onclick="..."` | `onClick={fn}` | camelCase, and you pass a function, not a string |
| `style="color:red"` | `style={{ color: 'red' }}` | an object |
| text only | `{anyJavaScript}` | curly braces insert a JavaScript value |

A component must return **one** outer element. To return several side by side without a wrapper, use a *fragment* `<>…</>`, as `App.tsx` does.

---

## Lesson 2: Props pass data into components

**Props** are the inputs to a component, like a function's arguments. `About` receives `{ paragraphs }`.

```tsx
// App.tsx (the parent) passes it
<About paragraphs={content.about} />

// About.tsx (the child) receives it
export function About({ paragraphs }: { paragraphs: string[] }) { ... }
```

- `{ paragraphs }` is *destructuring*: it pulls the `paragraphs` property out of the props object.
- `: { paragraphs: string[] }` is the TypeScript type: "props has a `paragraphs` field, which is an array of strings". Pass a number and the editor underlines it.
- **Props are read-only.** A child never changes its props; if something must change, the parent owns it (see Lesson 5).

Try it: in `App.tsx`, change `<About paragraphs={content.about} />` to `<About paragraphs={['Hello from props!']} />` and save. Then undo.

---

## Lesson 3: Lists with `.map()` and `key`

From [`Skills.tsx`](../web/src/components/Skills.tsx):

```tsx
{skills
  .filter((g) => g.items.length > 0)     // drop empty groups
  .map((g) => (                           // turn each group into JSX
    <div key={g.group} className="card">
      <h3>{g.group}</h3>
      <ul className="chips">
        {g.items.map((s) => <li key={s}>{s}</li>)}
      </ul>
    </div>
  ))}
```

- `.filter()` and `.map()` are ordinary JavaScript array methods. React renders the resulting array of elements.
- **Each item needs a `key`** that is unique among its siblings and stays the same between renders. React uses it to work out what changed. Use a stable id or a unique name; avoid the array index if items can be reordered.

---

## Lesson 4: Conditional rendering

Two patterns, both in [`Projects.tsx`](../web/src/components/Projects.tsx):

```tsx
// "either/or": the ternary operator  condition ? A : B
{projects.length === 0 ? (
  <p className="muted">Projects coming soon.</p>
) : (
  <div className="grid">…</div>
)}

// "only if": the && operator  condition && A
{p.links && p.links.length > 0 && (
  <p className="card-links">…</p>
)}
```

Gotcha: `{count && <X/>}` shows the digit **0** when `count` is 0. Write `{count > 0 && <X/>}` instead, as we do above.

---

## Lesson 5: State, the memory that triggers re-renders

Open [`useTheme.ts`](../web/src/useTheme.ts):

```ts
const [theme, setTheme] = useState<Theme>(initialTheme)
```

- `useState` gives a component memory that survives between renders.
- It returns a pair: the current value (`theme`) and a function to change it (`setTheme`).
- **Calling `setTheme` makes React re-render** the component with the new value. That's how the UI updates.
- Passing a function (`initialTheme`) instead of a value means "work out the starting value only once".
- `setTheme((t) => (t === 'dark' ? 'light' : 'dark'))` passes an *updater function* that gets the latest value. Use this form whenever the new value depends on the old one.

**Never change state directly** (`theme = 'light'` does nothing visible). Always call the setter.

### Lifting state up

`Nav` needs to *show* the theme and *change* it, but the state lives in `App` (through `useTheme`). So `App` passes both down:

```tsx
<Nav theme={theme} onToggleTheme={toggle} />
```

and `Nav` calls `onToggleTheme()` on click. That's **lifting state up**: keep state in the closest common parent of everyone who needs it.

---

## Lesson 6: Effects sync React with the outside world

```ts
useEffect(() => {
  document.documentElement.dataset.theme = theme
  localStorage.setItem('theme', theme)
}, [theme])
```

- React's job is to render JSX. Anything **outside** React (the `<html>` tag, localStorage, timers, network requests) is a *side effect*, and goes in `useEffect`.
- The effect runs **after** the page is drawn.
- The array `[theme]` lists the effect's *dependencies*: it re-runs only when `theme` changes. `[]` means once after the first render. Leaving the array off means after every render (rarely what you want).
- An effect can return a *cleanup* function, which React runs before re-running the effect or when the component goes away. You'll need this for API calls; see [Adding an API](06-adding-an-api.md).

---

## Lesson 7: Custom hooks reuse stateful logic

`useTheme` is a **custom hook**: a function whose name starts with `use` and which calls other hooks. It bundles "pick the theme, apply it, save it, toggle it" into one call:

```ts
const { theme, toggle } = useTheme()
```

**Rules of hooks** (enforced by the linter):
1. Call hooks only at the top level of a component or custom hook, never inside `if`, loops or nested functions.
2. Call them only from React components or other hooks.

---

## Lesson 8: TypeScript types for your data

[`content.ts`](../web/src/content.ts) defines the shape of every piece of data:

```ts
export type Project = {
  title: string
  stack: string[]                           // array of strings
  links?: Link[]                            // ? = optional
  status: 'Live' | 'In progress' | 'Archived'  // only these three exact strings
}
```

Then `export const content: Content = { … }` says "this object must match `Content`". Try typing `status: 'Done'` on a project: the editor underlines it, because `'Done'` isn't one of the allowed values.

`import type { Project } from '../content'` imports only the type, not code. The project's settings require the `type` keyword for type-only imports.

---

## Lesson 9: Styling with CSS variables

React components set `className`, and [`index.css`](../web/src/index.css) styles those classes. The themes use **CSS custom properties** (variables):

```css
[data-theme='dark']  { --bg: #0b1022; --text: #e5e7eb; }
[data-theme='light'] { --bg: #f8fafc; --text: #0f172a; }
body { background: var(--bg); color: var(--text); }
```

Change one variable and every element using it follows. To restyle the accent colour, change `--accent` and `--accent-strong` in both theme blocks.

---

## Lesson 10: Testing components like a user

From [`App.test.tsx`](../web/src/App.test.tsx):

```tsx
it('shows a placeholder when there are no projects', () => {
  render(<Projects projects={[]} />)                                   // 1. render with test data
  expect(screen.getByText('Projects coming soon.')).toBeInTheDocument() // 2. check what a user sees
})
```

- `render()` draws the component into a fake browser (jsdom).
- `screen.getByRole('button', { name: /switch to light/i })` finds elements the way assistive technology does. Prefer `getByRole`, then `getByText`.
- `getBy…` fails if nothing is found; `queryBy…` returns `null` (use it to check that something is *absent*).
- `await userEvent.click(button)` simulates a real click.

Run in watch mode while you work: `npx vitest`.

---

## Exercises

Do these in order. Each one builds on the lessons above.

### Exercise 1: Change content (Lessons 1–2)
Replace the `TODO` in the first project's `outcome` in `content.ts` with a real result. Save and watch the card update.

### Exercise 2: Add a project (Lesson 3)
Add a fifth object to `content.projects`, with `links: [{ label: 'Repo', url: 'https://github.com/...' }]`. Check that the link opens in a new tab.

### Exercise 3: Add a Certifications section
1. In `content.ts`, add a type `Certification = { name: string; issuer: string; date: string; url?: string }`, add `certifications: Certification[]` to `Content`, and add data to `content`.
2. Create `components/Certifications.tsx` that takes `{ items }: { items: Certification[] }` and renders a `<section id="certifications">` with a list. Use `ExternalLink` when `url` exists (Lesson 4).
3. In `App.tsx`, add `<Certifications items={content.certifications} />` inside `<main>`.
4. In `Nav.tsx`, add `['certifications', 'Certifications']` to `sections`.
5. Update the nav test's expected list in `App.test.tsx`, then run `npm test`.

### Exercise 4: Add state (Lessons 5–6)
In `Projects.tsx`, add a filter: buttons "All", "Live" and "In progress". Hold the choice in `const [filter, setFilter] = useState<'All' | Project['status']>('All')`, and filter `projects` before `.map()`. Write a test that clicks "Live" and checks that an "In progress" project disappears.

### Exercise 5: Write a custom hook (Lesson 7)
Create `useScrolled()`, which returns `true` once the page has scrolled more than 10 px. Use `useEffect` to add a `scroll` listener and **remove it in the cleanup**. Use it in `Nav` to add a shadow class.

## Where to learn more

- [react.dev/learn](https://react.dev/learn): the official tutorial; read "Describing the UI", "Adding Interactivity" and "Managing State".
- [react.dev: You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect): the most common beginner mistake.
- [TypeScript handbook: Everyday types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- [Testing Library: Which query should I use?](https://testing-library.com/docs/queries/about#priority)

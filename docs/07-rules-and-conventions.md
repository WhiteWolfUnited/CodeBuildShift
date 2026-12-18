# 7. Rules and conventions

Follow these to keep the project easy to change. Each rule says *why*, so you can judge the rare exception.

## Architecture rules

1. **All site text lives in `content.ts`.** Components never hard-code copy. *Why:* one place to edit, and components stay reusable and testable.
2. **Data flows down, events flow up.** Parents pass data as props; children call callback props (such as `onToggleTheme`) to ask for changes. *Why:* you can always trace where a value came from.
3. **Presentation components don't fetch, don't use global state, and don't touch `document` or `localStorage`.** Put that in hooks (`useTheme`, `useApi`) or wrapper components (`LiveProjects`). *Why:* see the [layers](03-architecture.md#layers-inside-the-app).
4. **Keep state as small and as high up as needed, no higher.** *Why:* less state means fewer bugs.
5. **One component per file**, named the same as the file (`Projects` in `Projects.tsx`).

## Code style

| Rule | Example |
|---|---|
| Components in `PascalCase`, named exports | `export function Hero(...)` |
| Hooks start with `use` | `useTheme`, `useApi` |
| Variables and functions in `camelCase` | `resumeUrl`, `onToggleTheme` |
| Event props start with `on` | `onToggleTheme`, `onSubmit` |
| Type-only imports use `import type` | `import type { Project } from '../content'` |
| Types for data go in `content.ts` (or next to the API code) | `export type Project = {...}` |
| No `any` | Use a real type, or `unknown` and then narrow it |
| Lists always have a stable `key` | `key={p.title}` |
| Every external link uses `ExternalLink` | Guarantees `target="_blank" rel="noreferrer"` |
| No unused variables | Enforced by TypeScript (`noUnusedLocals`) |

## Content rules (from the portfolio plan)

- **Every claim should be checkable**: a link to a repo, a demo, a diagram or a write-up.
- Each project card answers: what problem, your role, the stack, one outcome (with a number where possible), links.
- **No Maylane company figures** on the public site.
- **Employer work** (First American): describe architecture and decisions in general terms. No code, internal system names or screenshots unless you're sure they're allowed.
- **Résumé PDF:** remove your phone number and home address before putting it in `public/`. Everything in `public/` is downloadable by anyone.
- Keep About to 2–3 sentences; projects are what reviewers check.
- Refresh content at least every quarter while job hunting. Stale content hurts more than no site.

## Accessibility rules (target: WCAG 2.2 AA)

- Use real elements: `<button>` for actions, `<a href>` for navigation, headings in order (`h1` → `h2` → `h3`).
- Every image has `alt` text; decorative images get `alt=""`.
- Icon-only buttons need an `aria-label` (the theme button has one).
- Click targets at least 24×24 px.
- Text contrast at least 4.5:1 in **both** themes. Check with the browser DevTools.
- Visible keyboard focus (`:focus-visible` styles exist, so don't remove them).
- Respect `prefers-reduced-motion`.

## Performance rules

- Targets from the plan: Largest Contentful Paint ≤ 2.5 s, Interaction to Next Paint ≤ 200 ms, Cumulative Layout Shift ≤ 0.1, Lighthouse ≥ 90.
- Images: give `width` and `height` (prevents layout shift), keep them small, and prefer SVG or WebP. **The current logo (1.8 MB) breaks this rule; replace it.**
- Think before adding a library. Check its size at [bundlephobia.com](https://bundlephobia.com).

## Testing rules

- Every new component or behaviour gets a test in a `*.test.tsx` file.
- Query by role or visible text, not by CSS class.
- Test the edge cases: empty lists, missing optional fields, error states.
- Mock the network; never call real APIs in tests.
- `npm test` and `npm run build` must pass before every commit.

## Git workflow

```mermaid
flowchart LR
    MAIN["main<br/>(live site)"] --> DEV["dev<br/>(integration)"]
    DEV --> FEAT["feature/short-name"]
    FEAT -->|PR, tests pass| DEV
    DEV -->|PR when ready to release| MAIN
```

1. Branch off `dev`: `git switch dev && git pull && git switch -c feature/certifications`.
2. Commit small, focused changes, with messages in the imperative: "Add certifications section", not "added stuff".
3. Before pushing, run `npm test` and `npm run build` in `web/`.
4. Open a pull request into `dev`. Merge to `main` only when you're ready to release.
5. **Never commit** `node_modules/`, `dist/`, `.env`, or files with personal data. `.gitignore` covers most of these, but check `git status` before committing.

## Security and privacy

- No secrets in frontend code or in `VITE_` env vars (see [Adding an API](06-adding-an-api.md)).
- External links use `rel="noreferrer"` (handled by `ExternalLink`).
- Never put user input into the page as raw HTML (`dangerouslySetInnerHTML`). React escapes `{text}` safely by default.
- Keep dependencies current: run `npm outdated` monthly, and check `npm audit`.

## Definition of done (for any change)

- [ ] Works in both themes and on a phone-width screen
- [ ] Copy is in `content.ts`
- [ ] Tests added or updated, and `npm test` passes
- [ ] `npm run build` passes (no type errors)
- [ ] No console errors in the browser
- [ ] Docs updated if you changed structure, settings or rules

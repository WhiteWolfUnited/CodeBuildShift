# CodeBuildShift

Personal portfolio site for Sachin Kumar (Cloud · Full-Stack · DevOps; target role: senior Python/AWS/AI). One scrolling page: Hero → Featured projects → Experience → Skills → About → Contact. React 19 + TypeScript + Vite, plain CSS, Vitest. The app lives in `web/`. Run every npm command from `web/`.

The user is new to React. Explain changes in plain terms and keep `docs/` in sync when structure, settings or rules change.

## Commands (run in `web/`)

- `npm run dev`: dev server at http://localhost:5173
- `npm test`: Vitest, run once (`npx vitest` to watch)
- `npm run build`: `tsc -b` type-check, then `vite build` to `web/dist/`
- `npm run lint`: oxlint

Before saying a change is done: `npm test` and `npm run build` both pass.

## Where things are

- `web/src/content.ts`: **all site copy and data**, plus its types (`Content`, `Project`, `Role`, `SkillGroup`, `Link`). `TODO` marks placeholders.
- `web/src/App.tsx`: composes the sections in order; the only state is the theme, from `useTheme`.
- `web/src/components/*.tsx`: one presentational component per section; `ExternalLink` for every off-site link.
- `web/src/useTheme.ts`: theme starts from localStorage, then the device's `prefers-color-scheme`, then `'dark'`; written to `<html data-theme>` and localStorage.
- `web/src/index.css`: all styles; themes are CSS variables under `[data-theme='dark'|'light']`.
- `web/src/App.test.tsx`, `web/src/setupTests.ts`: tests; setup clears localStorage and restores mocks after each test.
- `web/public/`: served as-is at the site root (logo; résumé goes at `resume.pdf`).
- `docs/`: guides for the user (overview, settings, architecture, flows, React tutorial, adding an API, rules). Read `docs/07-rules-and-conventions.md` before larger changes.
- `docs/superpowers/specs/2026-12-18-react-portfolio-design.md`: the design decision record.
- Content and research plan: the Claude Doc "CodeBuildShift portfolio plan" (https://claude.ai/artifact/FMQkZkHbYfP1JiFouMfbxJ). The user calls it the "Claude duet discussion".

## Rules

- No hard-coded copy in components. Text goes in `content.ts`; components get data through props.
- Presentational components don't fetch data or touch `document` or `localStorage`; hooks do that. An API, if added, follows `docs/06-adding-an-api.md`: `src/api/client.ts` and a `useApi` hook with loading/error/ok states, and `VITE_API_URL` in `.env` (gitignored). No secrets in frontend code or `VITE_` variables.
- Type-only imports need `import type` (`verbatimModuleSyntax`). No `enum` (`erasableSyntaxOnly`). Unused variables fail the build.
- External links: `target="_blank" rel="noreferrer"`, via `ExternalLink`.
- Accessibility target is WCAG 2.2 AA; performance target is Lighthouse 90+ and LCP ≤ 2.5 s.
- Tests query by role or visible text, cover empty and optional cases, and mock `fetch`.

## Content and privacy rules

- Never publish Maylane company figures.
- First American work: general architecture and decisions only. No code, internal system names or screenshots.
- The résumé PDF has the user's phone number and home address. Don't publish it, or put the user's email/phone in the site or commits, unless the user explicitly says so. Contact details in `content.ts` are placeholders until the user supplies the ones to publish.
- The hero headline is a placeholder; the user hasn't confirmed their positioning line yet.

## Repo and git

- Remote `origin` = `https://github.com/WhiteWolfUnited/CodeBuildShift.git`. Work happens on `dev`; `main` is for releases. Commit or push only when asked.
- The global git identity is `rootremedyreset-del`; there is no repo-local identity yet.
- `.gitignore` at the root covers `node_modules`, `dist`, `.env*` (except `.env.example`), logs, editor and OS files.

## Known issues

- `web/public/codebuildshift-logo.svg` is 1.8 MB (a PNG embedded in an SVG). It should be replaced with a small file.
- The site is not prerendered; separate case-study pages would need a prerender step.

## Environment gotchas (Windows)

- jsdom's `matchMedia` reports `matches: true` for light. Theme tests must stub it: `vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: false } as MediaQueryList)`.
- Screenshots: headless Edge at `/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe --headless=new --screenshot=... --window-size=W,H --virtual-time-budget=6000 URL`. Don't pass `--user-data-dir` (no file gets written). Windows narrower than about 500 px get clamped.
- `rm -rf` with wildcards or after `cd` is blocked by a safety check. Use full absolute paths.
- Git prints LF→CRLF warnings on commit (`core.autocrlf=true`); they're harmless.

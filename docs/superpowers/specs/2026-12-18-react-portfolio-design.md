# CodeBuildShift portfolio — React + Vite rebuild

## Intent
Replace the near-empty Angular app with a personal portfolio site for CodeBuildShift
(Cloud · Full-Stack · DevOps), built on React + Vite.

## Goals
Follows the Claude Doc "CodeBuildShift portfolio plan" (2026-12-16): project-first, every claim checkable.
- One page, in this order: Hero (name, positioning line, tagline, buttons View projects / Download resume / Contact),
  Featured projects, Experience timeline, Skills, About, Contact.
- Project cards: title, one-line problem, role, stack chips, outcome, links, year, status.
- Skills grouped Cloud & DevOps, Backend, Frontend, Data, AI (empty groups hidden).
- Light and dark themes, mobile-first, reduced-motion respected, WCAG 2.2 AA intent.
- All copy in `web/src/content.ts`; real career timeline from the plan doc, TODO placeholders elsewhere.
- No company figures for Maylane on the public site.

## Non-goals
Backend, CMS, blog, routing between pages, contact form.

## Constraints
- Delete `CodeBuildShiftUI/` (Angular). Git history keeps it.
- A plain Vite SPA is not prerendered; case-study pages (later phase) need a prerender step.
- Reuse `codebuildshift-logo.svg`.

## Approaches
- **React + TypeScript + Vite, plain CSS (chosen):** small, no extra deps, easy to edit.
- React + Tailwind: faster styling but adds tooling for a tiny site.
- Static HTML: simplest, but user asked for React + Vite.

## Decided
React, TypeScript, Vite, in `web/` at repo root.

## Left to the builder
Visual details, fonts (system stack), responsive breakpoints, a small smoke test.

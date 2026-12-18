# CodeBuildShift portfolio — React + Vite rebuild

## Intent
Replace the near-empty Angular app with a personal portfolio site for CodeBuildShift
(Cloud · Full-Stack · DevOps), built on React + Vite.

## Goals
- One-page, dark-themed site: Hero (logo, name, tagline, short intro), About, Skills
  (grouped Cloud / Full-Stack / DevOps), Projects (cards: title, description, tech, links),
  Contact (email, GitHub, LinkedIn).
- Sticky nav that scrolls to each section.
- All copy lives in one data file (`src/content.ts`) so it can be edited without touching components.
- Placeholder content until real content is supplied.

## Non-goals
Backend, CMS, blog, routing between pages, contact form.

## Constraints
- Delete `CodeBuildShiftUI/` (Angular). Git history keeps it.
- Reuse `codebuildshift-logo.svg`.

## Approaches
- **React + TypeScript + Vite, plain CSS (chosen):** small, no extra deps, easy to edit.
- React + Tailwind: faster styling but adds tooling for a tiny site.
- Static HTML: simplest, but user asked for React + Vite.

## Decided
React, TypeScript, Vite, in `web/` at repo root.

## Left to the builder
Visual details, fonts (system stack), responsive breakpoints, a small smoke test.

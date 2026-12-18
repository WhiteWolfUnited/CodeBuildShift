# CodeBuildShift docs: start here

This folder explains the whole project: what each file does, how the app starts, how data moves through it, how to add an API, and the rules we follow. It is written for someone building their first React project.

## Read in this order

| # | Guide | What you'll learn |
|---|---|---|
| 1 | [Project overview](01-project-overview.md) | What the site is, the folder tree, and what every file does |
| 2 | [Setup and settings](02-setup-and-settings.md) | Installing, the npm commands, and every config file explained line by line |
| 3 | [Architecture](03-architecture.md) | How the pieces fit together, with diagrams |
| 4 | [Flows](04-flows.md) | Step by step: how the app starts, how data flows, theme switching, build, tests |
| 5 | [React tutorial](05-react-tutorial.md) | React and TypeScript basics, taught with this project's code, plus exercises |
| 6 | [Adding an API](06-adding-an-api.md) | How to fetch data from a backend, with a full worked example on AWS |
| 7 | [Rules and conventions](07-rules-and-conventions.md) | Coding, content, git, testing, accessibility and privacy rules |

Other docs:

- [Design spec](superpowers/specs/2026-12-18-react-portfolio-design.md): the decisions behind this rebuild.
- The research and content plan for the site lives in the Claude Doc "CodeBuildShift portfolio plan".

## The 30-second version

- The site is one page, built with **React** (a library for building UIs from components) and **Vite** (the tool that runs the site locally and builds it for production).
- **All text on the site lives in one file**, [`web/src/content.ts`](../web/src/content.ts). To change what the site says, edit that file. You don't need to touch components.
- Run it with `cd web` then `npm run dev`, and open http://localhost:5173.

## Diagrams

The flowcharts are written in [Mermaid](https://mermaid.js.org/). GitHub draws them automatically. In VS Code, install the "Markdown Preview Mermaid Support" extension, then open a doc and press `Ctrl+Shift+V`.

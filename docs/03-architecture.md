# 3. Architecture

## The big picture

The site is a **static single-page app (SPA)**. "Static" means there's no server running your code: `npm run build` produces plain files (HTML, CSS, JS, images), and any file host can serve them. "Single-page" means the browser loads one HTML page and JavaScript draws everything on it.

```mermaid
flowchart LR
    subgraph Dev["Your computer"]
        SRC["web/src/*.tsx, *.ts, *.css"] --> VITE["Vite"]
        VITE -->|npm run dev| DEVSRV["Dev server<br/>localhost:5173"]
        VITE -->|npm run build| DIST["web/dist/<br/>HTML + CSS + JS"]
    end
    DIST -->|upload| HOST["Static host<br/>(e.g. S3 + CloudFront)"]
    HOST --> BROWSER["Visitor's browser"]
    DEVSRV --> YOU["Your browser"]
```

## Layers inside the app

The code has three layers, and each layer only talks to the one below it.

```mermaid
flowchart TB
    subgraph L1["1. Data (what to show)"]
        CONTENT["content.ts<br/>types + content object"]
    end
    subgraph L2["2. Composition (where it goes)"]
        APP["App.tsx"]
        THEME["useTheme.ts<br/>(theme state)"]
    end
    subgraph L3["3. Presentation (how it looks)"]
        NAV["Nav"] & HERO["Hero"] & PROJ["Projects"] & EXP["Experience"] & SK["Skills"] & AB["About"] & CON["Contact"]
        EXT["ExternalLink"]
        CSS["index.css"]
    end
    CONTENT --> APP
    THEME --> APP
    APP -->|props| NAV & HERO & PROJ & EXP & SK & AB & CON
    PROJ --> EXT
    CON --> EXT
    CSS -.styles.-> L3
```

| Layer | Files | Rule |
|---|---|---|
| Data | `content.ts` | Plain data and types. No React, no HTML |
| Composition | `App.tsx`, `useTheme.ts` | Decides which sections appear, in what order, with what data. Owns the only *state* (the theme) |
| Presentation | `components/*`, `index.css` | Receive props, return markup. No site text, no fetching, no global state |

This split is why you can change all the text without touching components, restyle without touching data, and test components with fake data.

## Component tree

What React builds in memory when the page loads:

```mermaid
flowchart TB
    StrictMode --> App
    App --> SkipLink["a.skip-link"]
    App --> Nav
    App --> Hero
    App --> Main["main"]
    App --> Footer["footer"]
    Main --> Projects
    Main --> Experience
    Main --> Skills
    Main --> About
    Main --> Contact
    Projects --> Card["article.card × N"]
    Card --> ExternalLink1["ExternalLink × links"]
    Contact --> ExternalLink2["ExternalLink (LinkedIn, GitHub)"]
```

## Props each component receives

| Component | Props | Comes from |
|---|---|---|
| `Nav` | `name`, `theme`, `onToggleTheme` | `content.name`, `useTheme()` |
| `Hero` | `name`, `headline`, `tagline`, `resumeUrl` | `content` |
| `Projects` | `projects: Project[]` | `content.projects` |
| `Experience` | `roles: Role[]` | `content.experience` |
| `Skills` | `skills: SkillGroup[]` | `content.skills` |
| `About` | `paragraphs: string[]` | `content.about` |
| `Contact` | `contact`, `resumeUrl` | `content.contact`, `content.resumeUrl` |
| `ExternalLink` | `href`, `children` | its parent |

## Data model

```mermaid
classDiagram
    class Content {
        name: string
        headline: string
        tagline: string
        resumeUrl: string
        projects: Project[]
        experience: Role[]
        skills: SkillGroup[]
        about: string[]
        contact: Contact
    }
    class Project {
        title: string
        problem: string
        role: string
        stack: string[]
        outcome: string
        links?: Link[]
        year: string
        status: Live | In progress | Archived
    }
    class Role {
        company: string
        title: string
        dates: string
        impact: string[]
        stack: string[]
    }
    class SkillGroup {
        group: string
        items: string[]
    }
    class Link {
        label: string
        url: string
    }
    class Contact {
        email: string
        github: string
        linkedin: string
    }
    Content --> Project
    Content --> Role
    Content --> SkillGroup
    Content --> Contact
    Project --> Link
```

`links?` with a question mark means the field is optional. The `Projects` component checks for it before drawing the links row.

## Where state lives

There is exactly **one piece of state**: the theme (`'dark'` or `'light'`).

| What | Lives in | Saved where |
|---|---|---|
| Current theme | `useTheme` (called once, in `App`) | `localStorage['theme']` and `<html data-theme>` |
| Everything else | Not state: fixed data in `content.ts` | n/a |

Keep it that way until you genuinely need more, for example data loaded from an API (see [Adding an API](06-adding-an-api.md)).

## Theming architecture

```mermaid
flowchart LR
    HOOK["useTheme()"] -->|sets| ATTR["html data-theme='light'"]
    ATTR -->|CSS selector matches| VARS["[data-theme='light'] {<br/>--bg, --text, --accent… }"]
    VARS -->|var(--bg)| ALL["Every element's colours"]
```

## Hosting (planned)

The portfolio plan recommends **S3 + CloudFront**, set up with infrastructure as code. It costs about $0 a month on the CloudFront free plan, and the setup itself becomes a DevOps case study:

```mermaid
flowchart LR
    GH["GitHub push to main"] --> CI["GitHub Actions:<br/>npm ci → npm test → npm run build"]
    CI -->|aws s3 sync dist/| S3["S3 bucket (private)"]
    S3 --> CF["CloudFront (HTTPS, cache)"]
    CF --> DNS["Route 53: codebuildshift.example"]
    DNS --> V["Visitors"]
```

Not built yet. The decision is still open in the plan doc.

## Known limits

- **Not prerendered.** Search engines and link previews see only `index.html`'s `<head>` tags, not the page content. That's fine for one page with good meta tags. Separate case-study pages would need a prerender step (for example `vite-react-ssg`) or a framework such as React Router's framework mode.
- **The logo is 1.8 MB** (a PNG wrapped inside an SVG). Replace it with a small version before launch; the plan targets a page that shows up in 2.5 seconds or less (Largest Contentful Paint).

# 6. Adding an API

Right now all data is fixed in `content.ts`. This guide explains how to load data from an API instead, or send data to one (a contact form, say), without breaking the structure described in [Architecture](03-architecture.md).

## When you'd want an API

| Need | Example | API? |
|---|---|---|
| Text that changes rarely | Projects, roles, skills | **No.** Edit `content.ts` and redeploy. Simplest and fastest |
| Data that changes on its own | Latest GitHub repos, blog posts, a live "site uptime" figure | Yes, read (GET) |
| Visitors sending you something | Contact form | Yes, write (POST) |
| AI feature | "Ask my résumé" chat (Phase 4 in the plan) | Yes, POST to your backend, which calls the AI provider |

## How it works, in one picture

```mermaid
sequenceDiagram
    participant B as Browser (React app)
    participant API as Your API (e.g. API Gateway + Lambda)
    participant X as Other services (DynamoDB, SES, GitHub, AI)

    B->>API: fetch('https://api.codebuildshift.example/projects')
    API->>X: read data / send email / call AI (with secret keys)
    X-->>API: result
    API-->>B: 200 OK + JSON
    B->>B: setState(data) → React re-renders
```

The browser (frontend) **never holds secrets**. Anything in the React code is downloadable by every visitor, so API keys, database passwords and email credentials live only in the backend.

## The frontend side: four pieces

```mermaid
flowchart LR
    ENV[".env<br/>VITE_API_URL"] --> CLIENT["src/api/client.ts<br/>getJson(), postJson()"]
    CLIENT --> HOOK["src/api/useApi.ts<br/>loading / error / data"]
    HOOK --> COMP["Component<br/>shows spinner, error or data"]
```

### 1. Configure the API address: `web/.env`

```bash
# web/.env.example  (commit this one, as a template)
VITE_API_URL=http://localhost:8000

# web/.env          (your real values, ignored by git)
VITE_API_URL=https://api.codebuildshift.example
```

- Only variables starting with `VITE_` reach the browser code, as `import.meta.env.VITE_API_URL`.
- **Anything with `VITE_` is public.** Use it for URLs, never for secrets.
- Restart `npm run dev` after editing `.env`.
- Optional: declare the type so autocomplete works, in `src/vite-env.d.ts`:

```ts
interface ImportMetaEnv { readonly VITE_API_URL: string }
interface ImportMeta { readonly env: ImportMetaEnv }
```

### 2. One place that talks to the network: `src/api/client.ts`

```ts
const BASE = import.meta.env.VITE_API_URL

export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { signal })
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  return (await res.json()) as T
}

export async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  return (await res.json()) as T
}
```

Why one file: every component uses the same base URL, error handling and headers. If you later add auth headers, there's one place to change.

### 3. A hook that tracks loading, error and data: `src/api/useApi.ts`

```ts
import { useEffect, useState } from 'react'
import { getJson } from './client'

export type ApiState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ok'; data: T }

export function useApi<T>(path: string): ApiState<T> {
  const [state, setState] = useState<ApiState<T>>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    setState({ status: 'loading' })
    getJson<T>(path, controller.signal)
      .then((data) => setState({ status: 'ok', data }))
      .catch((err) => {
        if (!controller.signal.aborted) setState({ status: 'error', message: String(err) })
      })
    return () => controller.abort()   // cleanup: cancel if the component goes away or path changes
  }, [path])

  return state
}
```

Every request has three possible states. The UI must handle all three, or visitors see a blank area or a crash.

### 4. Use it in a component

```tsx
import { useApi } from '../api/useApi'
import type { Project } from '../content'
import { Projects } from './Projects'

export function LiveProjects() {
  const state = useApi<Project[]>('/projects')
  if (state.status === 'loading') return <p className="muted">Loading projects…</p>
  if (state.status === 'error') return <p role="alert">Couldn't load projects. Please refresh.</p>
  return <Projects projects={state.data} />
}
```

`Projects` doesn't change at all. It still just receives `projects` as a prop. **Fetching stays out of the presentation components** (see the layer rule in [Architecture](03-architecture.md#layers-inside-the-app)). A good fallback: if the API fails, show `content.projects` instead of an error.

```mermaid
flowchart TB
    A["LiveProjects mounts"] --> L["state = loading<br/>show 'Loading…'"]
    L --> F["useEffect → fetch /projects"]
    F -->|200 OK| OK["state = ok<br/>&lt;Projects projects={data}/&gt;"]
    F -->|network error / 500| ER["state = error<br/>show message (or fall back to content.projects)"]
    F -->|component removed| AB["cleanup → abort() (no state update)"]
```

## Sending data: contact form example

```tsx
import { useState, type FormEvent } from 'react'
import { postJson } from '../api/client'

const [sent, setSent] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')

async function onSubmit(e: FormEvent<HTMLFormElement>) {
  e.preventDefault()                                 // stop the browser reloading the page
  const form = new FormData(e.currentTarget)
  setSent('sending')
  try {
    await postJson('/contact', { name: form.get('name'), email: form.get('email'), message: form.get('message') })
    setSent('done')
  } catch {
    setSent('error')
  }
}
```

Disable the submit button while `sent === 'sending'`, and show a clear success or failure message.

## The backend side: options

### Option A: AWS API Gateway + Lambda (fits your AWS and Python skills)

```mermaid
flowchart LR
    B["Browser"] -->|HTTPS| APIGW["API Gateway<br/>(HTTP API, CORS on)"]
    APIGW --> L1["Lambda: GET /projects<br/>(Python)"]
    APIGW --> L2["Lambda: POST /contact<br/>(Python)"]
    L1 --> DDB["DynamoDB"]
    L2 --> SES["SES → your inbox"]
    L2 -.rate limit / validate.-> L2
```

A minimal Python Lambda for `POST /contact`:

```python
import json, os, boto3

ses = boto3.client("ses")

def handler(event, context):
    body = json.loads(event.get("body") or "{}")
    name, email, message = body.get("name", ""), body.get("email", ""), body.get("message", "")
    if not (name and email and message) or len(message) > 5000:
        return {"statusCode": 400, "body": json.dumps({"error": "Missing or invalid fields"})}
    ses.send_email(
        Source=os.environ["FROM_ADDRESS"],
        Destination={"ToAddresses": [os.environ["TO_ADDRESS"]]},
        Message={"Subject": {"Data": f"Portfolio contact from {name}"},
                 "Body": {"Text": {"Data": f"{name} <{email}>\n\n{message}"}}},
        ReplyToAddresses=[email],
    )
    return {"statusCode": 200, "body": json.dumps({"ok": True})}
```

Addresses come from Lambda **environment variables**, not from code. Set up API Gateway, Lambda and permissions with CDK or Terraform, and the setup itself becomes a portfolio case study.

### Option B: local backend with the Vite proxy

While developing, you can run any backend locally (FastAPI, Express, .NET) and have Vite forward `/api` calls to it. That avoids CORS problems:

```ts
// vite.config.ts
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:8000' } },
  // ...test block unchanged
})
```

Then set `VITE_API_URL=/api` in `.env`. The proxy only works with `npm run dev`; in production, point `VITE_API_URL` at the real API.

### Option C: a third-party API with no backend

Public, keyless APIs such as `https://api.github.com/users/<you>/repos` can be called straight from the browser. Mind their rate limits (GitHub allows 60 requests an hour per visitor without a key), and fall back to static data on errors.

## CORS in one paragraph

Browsers block a page on `codebuildshift.example` from reading responses from `api.codebuildshift.example` unless the API replies with a header allowing it: `Access-Control-Allow-Origin: https://codebuildshift.example`. In API Gateway, turn on CORS and list your site's origin (and `http://localhost:5173` for development). If you see "blocked by CORS policy" in the console, the fix is always on the **server**, not in React.

## Testing code that calls an API

Don't hit the real network in tests. Replace `fetch` with a fake:

```tsx
import { vi } from 'vitest'

it('shows projects from the API', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify([{ title: 'From API', problem: '', role: '', stack: [], outcome: '', year: '2026', status: 'Live' }]))
  )
  render(<LiveProjects />)
  expect(await screen.findByText('From API')).toBeInTheDocument()   // findBy… waits for async updates
})

it('shows an error when the API fails', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 500 }))
  render(<LiveProjects />)
  expect(await screen.findByRole('alert')).toBeInTheDocument()
})
```

`setupTests.ts` already restores mocks after every test.

## Checklist before shipping an API feature

- [ ] Loading, error and success states all shown
- [ ] No secrets in frontend code or in `VITE_` variables
- [ ] `.env` not committed; `.env.example` committed
- [ ] CORS limited to your domains
- [ ] Backend validates input and limits size; contact form has rate limiting or a CAPTCHA
- [ ] Tests mock `fetch`, covering both success and failure
- [ ] Fallback to static content where it makes sense

## When to reach for a library

Once you have several API calls, caching, retries or refetching, use [TanStack Query](https://tanstack.com/query). It replaces `useApi` with `useQuery`, which does all of that for you. Start with the hand-written hook above, though: it teaches you what the library is doing.

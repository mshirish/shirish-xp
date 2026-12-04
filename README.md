# Shirish XP

The portfolio of Shirish Maharjan, a Cloud & Backend Engineer, built as a desktop operating system in the browser, in the style of the Windows XP "Luna" era.

![My Projects open on the Shirish XP desktop](docs/screens/projects-xp/grid.png)

**Live site:** coming soon.

## What you can do

- Boot, log in and use a desktop: icons, a taskbar, a Start menu, and windows you can drag, resize, minimize and maximize.
- Browse **My Projects** in an Internet Explorer–style window: case studies with demo videos, screenshots and architecture diagrams.
- Read **About Me** and **My Resume** (a PDF viewer), or send a message from **Contact Me**, an Outlook Express–style form.
- Type `help` in the **Command Prompt**: `whoami`, `projects`, `open <app>`, `define <term>`, `wallpaper`…
- Hover any tech term for a definition, or open the **Glossary**. Change the wallpaper from **My Pictures**.

Deep links open a window directly, e.g. `#/projects/devpilot`. Below 900 px wide, a plain one-column version of the site renders instead. The same version is prerendered into `index.html` for search engines and visitors without JavaScript.

## Tech stack

- **React 19 + TypeScript** (strict), built with **Vite**
- **Zustand** for the window manager and OS state, **react-rnd** for drag and resize
- **CSS Modules** with design tokens in CSS custom properties; no UI kit
- **Vitest** for unit tests, **Playwright** for end-to-end tests, **oxlint** for linting
- Hosting (planned): **AWS S3 + CloudFront** with **Terraform**; contact form on **API Gateway + Lambda + SES**

## Architecture

1. `App.tsx` is a small phase machine: **boot → login → desktop → shutdown** (`store/os.ts`).
2. On the desktop, every window lives in one **Zustand store** (`store/windows.ts`): open, focus, minimize, maximize, move, resize, close. Each action is unit-tested.
3. Each app is one entry in the **app registry** (`apps/registry.ts`). Desktop icons, the Start menu, the Command Prompt and hash deep links all read the registry, and it types each app's window arguments.
4. Apps are **lazy-loaded**: the shell (`src/os/`) only imports the registry, so the first download stays small (about 125 KB gzipped).
5. All copy and portfolio content lives in **`src/data/`**; components never hardcode it.

```mermaid
flowchart LR
  A["App.tsx<br/>boot → login → desktop → shutdown"] --> W["Window store<br/>store/windows.ts"]
  W --> R["App registry<br/>apps/registry.ts"]
  R -->|React.lazy| P["Lazy-loaded apps<br/>About, Projects, Resume,<br/>Contact, Cmd, Pictures, Glossary"]
  D[("src/data<br/>copy, projects, glossary")] --> P
  D --> A
```

## Run locally

Requires **Node 24** (see `.nvmrc`).

```sh
npm ci
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run build      # production build into dist/
npm run e2e        # Playwright; serves the build, so run `npm run build` first
```

Copy `.env.example` to `.env.local` to set the contact API URL or the public site URL. Without them, the contact form uses a mock sender, and nothing else needs configuring.

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Typecheck, build, then prerender the plain site into `dist/index.html` |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` | oxlint |
| `npm test` | Vitest unit tests |
| `npm run e2e` | Playwright end-to-end tests (Chromium) |
| `npm run wallpapers` | Turn photos in `wallpapers-src/` into WebP wallpapers with all metadata stripped (uses `sharp`) |
| `npm run videos` | Encode project videos from `video-src/` (needs **ffmpeg** and **ffprobe** on your PATH) |
| `npm run check:links` | Request every Glossary docs link (not run in CI) |

The media sources (`wallpapers-src/`, `video-src/`) aren't in the repo; the generated files they produce are committed.

## Folder map

```
src/
  App.tsx, Root.tsx   phase machine; OS or plain site by viewport width
  os/                 the shell: boot, login, desktop, taskbar, Start menu, window chrome, sound
  apps/               one folder per app + registry.ts
  store/              window manager and OS state (Zustand)
  data/               all copy and content: site, projects, experience, glossary, wallpapers…
  plain/              the one-column site for small screens and SEO
  hooks/ styles/ assets/
e2e/                  Playwright tests
scripts/              media pipelines and the build-time prerender
docs/                 reference screenshots, review notes, and docs/process/ (see below)
```

## Testing

- **Unit tests (Vitest)** cover the logic: every window manager action, the OS phase machine, Command Prompt commands, the rich-text and hash-route parsers, contact form validation, project and glossary filtering, and the diagram layout.
- **End-to-end tests (Playwright)** cover what a visitor does: boot and login, deep links, every app, keyboard navigation, the Start menu, video behaviour, accessibility checks, the plain site and the SEO tags.
- CI runs lint, typecheck, unit tests, build and the full e2e suite on every pull request and on `main`.

## Deploy (planned)

- The static site goes to a private **S3** bucket behind **CloudFront** with Origin Access Control, provisioned with **Terraform**.
- GitHub Actions deploys from `main` using **GitHub OIDC**, with no stored AWS keys.
- The contact form posts to **API Gateway → Lambda (Python) → SES**, which checks origin, honeypot, lengths and email format.

The `infra/` and `services/contact/` folders are placeholders until this lands.

## How this was built

This project is a spec-driven build, with **Claude Code** as the AI coding agent. [`CLAUDE.md`](CLAUDE.md) is the spec: the stack, the rules, every app's behaviour and the design tokens. The work ran as a sequence of prompts, each one reviewed, tested and committed separately. [`docs/process/`](docs/process/) holds that playbook, the progress log, the approved project copy and the video recipes. [`docs/code-review.md`](docs/code-review.md) is a full code review of the result and what was done about each finding.

## Assets

- **Icons, the brand mark and the interface** are drawn in code as SVG. No Microsoft logos, icons, cursors or sounds are used.
- **Wallpapers and My Pictures** are Shirish's own photos, with all metadata stripped, except "Jake the Dog", a screenshot from the *Adventure Time* cartoon.
- **Fonts** are self-hosted through Fontsource under the SIL Open Font License: Libre Franklin, Fraunces, DM Sans, Geist and Inter. The interface uses the system's Tahoma.
- **Sounds** are self-made (CC0); see [`src/assets/sounds/CREDITS.md`](src/assets/sounds/CREDITS.md).
- Tech and social icons come from [react-icons](https://react-icons.github.io/react-icons/) (MIT); the brands belong to their owners.

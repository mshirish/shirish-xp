# Shirish XP

The portfolio of Shirish Maharjan, a Cloud & Backend Engineer, built as a desktop operating system in the browser, in the style of the Windows XP "Luna" era.

![My Projects open on the Shirish XP desktop](docs/screens/projects-xp/grid.png)

**Live site:** [shirishmaharjan.dev](https://shirishmaharjan.dev)

## What you can do

- Boot, log in and use a desktop: icons, a taskbar, a Start menu, and windows you can drag, resize, minimize and maximize.
- Browse **My Projects** in an Internet Explorer–style window: case studies with demo videos, screenshots and architecture diagrams.
- Read **About Me** and **My Resume** (a PDF viewer), or send a message from **Contact Me**, an Outlook Express–style form.
- Type `help` in the **Command Prompt**: `whoami`, `projects`, `open <app>`, `define <term>`, `wallpaper`…
- Hover any tech term for a definition, or open the **Glossary**. Change the wallpaper from **My Pictures**.

Deep links open a window directly, e.g. `#/projects/devpilot`. On a narrow desktop window (below 900 px) a plain one-column version of the site renders instead. The same version is prerendered into `index.html` for search engines and visitors without JavaScript.

## Phone version

On a phone or tablet the portfolio is **Shirish OS**, a separate design in the style of an early-2010s smartphone: a lock screen with slide to unlock, a home screen of glossy icons on a glass dock, and apps that open with a zoom and navigate with a back button.

<p>
  <img src="docs/screens/phone/flow-1-lock-iphone-15.png" alt="Shirish OS lock screen: the time, a card with Shirish's name and role, and slide to unlock" width="240">
  <img src="docs/screens/phone/flow-2-home-iphone-15.png" alt="Shirish OS home screen: glossy app icons on a photo wallpaper, with Projects, About Me, Résumé and Mail in the dock" width="240">
  <img src="docs/screens/phone/flow-4-devpilot-iphone-15.png" alt="The DevPilot project page on the phone: the video with a play button, the title and subtitle, and Live demo and View code buttons" width="240">
</p>

- **Projects:** search, filter, and a page per project with its video (tap to play; nothing downloads before that), screenshots, architecture diagram and case study.
- **About Me, Résumé, Mail, Glossary, Photos** (set your own lock and home wallpaper) and a **Calculator**.
- Tap any tech term for a short definition. Deep links work the same as on the desktop.
- The phone and the desktop share only data and logic (`src/data/`, `src/features/`); their designs, components and styles are separate, and a unit test enforces it. Each visitor downloads only one of them.
- Add `?view=desktop`, `?view=phone` or `?view=plain` to the URL to see any version on any device.

The phone spec is [`docs/phone.md`](docs/phone.md).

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
4. Apps are **lazy-loaded**: the shell (`src/os/`) only imports the registry, so the first download stays small: about 117 KB of gzipped JavaScript for the desktop, 100 KB for the phone.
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
npm run e2e        # Playwright; builds its own test version first (npm run build:e2e)
```

Copy `.env.example` to `.env.local` to set the contact API URL or the public site URL. Without the contact API URL, the dev server's contact form uses a mock sender, and a production build shows an "email me instead" notice rather than pretending to send.

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Typecheck, build, then prerender the plain site into `dist/index.html` |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` | oxlint |
| `npm test` | Vitest unit tests |
| `npm run build:e2e` | A production build for the e2e tests, into `dist-e2e/` (its contact API is a stand-in the tests answer) |
| `npm run e2e` | Playwright end-to-end tests: the desktop, and four phones and a tablet-sized device (Chromium and WebKit) |
| `npm run wallpapers` | Turn photos in `wallpapers-src/` into WebP wallpapers with all metadata stripped (uses `sharp`) |
| `npm run videos` | Encode project videos from `video-src/` (needs **ffmpeg** and **ffprobe** on your PATH) |
| `npm run check:links` | Request every Glossary docs link (not run in CI) |

The media sources (`wallpapers-src/`, `video-src/`) aren't in the repo; the generated files they produce are committed.

## Folder map

```
src/
  Root.tsx            picks the version: phone, desktop or the plain site
  App.tsx             the desktop's phase machine
  os/                 the desktop shell: boot, login, desktop, taskbar, Start menu, window chrome, sound
  apps/               one folder per desktop app + registry.ts (appData.ts is shared with the phone)
  phone/              the phone version: lock and home screens, navigation, its own UI kit and apps
  features/           logic shared by both, with no UI: contact, projects, glossary, calculator…
  store/              window manager and OS state (Zustand)
  data/               all copy and content: site, projects, experience, glossary, wallpapers…
  plain/              the one-column site for small screens and SEO
  hooks/ styles/ assets/
e2e/                  Playwright tests
scripts/              media pipelines and the build-time prerender
docs/                 reference screenshots, review notes, and docs/process/ (see below)
```

## Testing

- **Unit tests (Vitest)** cover the logic: every window manager action, the OS phase machine, Command Prompt commands, the rich-text and hash-route parsers, contact form validation and sending, project and glossary filtering, the diagram layout, the calculator, the phone's navigation store, which version a visitor gets, and the import rule between the phone and the desktop.
- **End-to-end tests (Playwright)** cover what a visitor does: boot and login, deep links, every app, keyboard navigation, the Start menu, video behaviour, accessibility checks, the plain site and the SEO tags. On the phone (iPhone SE, iPhone 15, Pixel 7 and iPad Mini sizes): unlocking by drag and by keyboard, every app, back and Home, tap targets, reduced motion and 200% zoom.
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

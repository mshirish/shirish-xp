# CLAUDE.md — Shirish XP

Portfolio of **Shirish Maharjan** (Cloud & Backend Engineer), built as a desktop operating system in the browser. Visitors boot "Shirish XP", log in, and explore a desktop with windows, a taskbar and a Start menu. The feel is **faithful to the Windows XP "Luna" era**; every asset is original.

This file is the source of truth. Read it fully before writing code. When this file and a prompt disagree, ask.

Reference screenshots of the experience we are matching live in `docs/reference/`. Match their **layout, proportions and behavior**. Never copy their assets.

---

## Non-negotiables

- **Original assets only.** No Microsoft logos or the four-colour flag, no "Windows" in the UI, no Bliss photo, no icon, cursor or sound files ripped from Windows or other sites. Icons are drawn by us as SVG components. Sounds are CC0 or self-made, with credits in `src/assets/sounds/CREDITS.md`.
  - **Exception, approved by Shirish on 2026-11-28:** the desktop wallpapers in `src/assets/wallpaper/` may include the Bliss photo and composites built on it (e.g. with the Windows 11 bloom or the Halo ring). They are Shirish's choice and need no credit. Their titles in the UI still never say "Windows".
  - **Exception, approved by Shirish on 2026-12-03:** My Pictures includes "Jake the Dog" (`wallpapers-src/24 Jake the Dog.png`), a screenshot from the Adventure Time cartoon. It is Shirish's choice; no other copied artwork.
- **Brand mark** comes from `src/os/brand/BrandMark.tsx`. Until the final logo lands it renders a placeholder. Never inline the logo anywhere else.
- **All copy lives in `src/data/`.** Components never hardcode portfolio copy. OS chrome labels ("Start", "Log Off", menu names) may live in components.
- **Keep it simple and real.** v1 is a basic but convincing XP experience. No games, no Paint, no media player, no easter eggs until asked.
- Never add a dependency that is not listed under Stack without asking.

## Stack

- Vite + React 19 + TypeScript (strict). Node 24 (`.nvmrc`).
- **CSS Modules + CSS custom properties** for all styling (`*.module.css` beside each component, tokens in `src/styles/tokens.css`). No Tailwind, no UI kits, no XP.css / 98.css.
- **Zustand** for the window manager and OS state.
- **react-rnd** for window drag and resize.
- No router: **hash deep links** (`#/projects/devpilot`) open windows. Hash routing also means S3 needs no SPA rewrites.
- Vitest (unit tests for logic, in node), Playwright (e2e; the only UI test layer, no component-test library), oxlint (with `react/exhaustive-deps`), knip (`npx knip`, config in `knip.json`).
- `sharp` (dev only) for `npm run wallpapers` (`scripts/wallpapers.mjs`, which also generates `src/data/wallpapers.ts`) and `npm run avatar` (`scripts/avatar.mjs`).
- `@lhci/cli` (dev only, pinned, approved 2026-12-06): Lighthouse CI, `npm run lhci` with `lighthouserc.json`.
- `qrcode` (dev only, approved 2026-12-05): `vite.config.ts` turns VITE_SITE_URL into the `virtual:site-qr` SVG at build time; no runtime dependency. Its types are in `types/qrcode.d.ts`.
- react-icons, only for tech and social brand icons referenced from `src/data` (as in the old site's `skills.ts`). OS icons are always our own SVGs.
- Fonts: UI uses the system stack `Tahoma, Verdana, "Segoe UI", sans-serif` (Tahoma ships on Windows and macOS). Wordmark uses **Libre Franklin 900 italic**, self-hosted via `@fontsource/libre-franklin`. Terminal uses `"Lucida Console", Consolas, "Courier New", monospace`. Project banners use each project's own fonts via `@fontsource` (Fraunces 700, DM Sans 400, Geist 400/600, Inter 400/700; latin only), imported only in `apps/projects/banner/fonts.ts`.

## Structure

```
src/
  main.tsx
  Root.tsx                picks the version (hooks/version.ts), live: phone on touch screens under 1024px, desktop at ≥ 900px, else PlainSite; ?view= overrides
  App.tsx                 the desktop shell (lazy): phase machine boot → login → desktop → shutdown
  os/                     the shell; imports apps only through apps/registry.ts
    boot/ login/ shutdown/
    desktop/              Desktop, DesktopIcon, Wallpaper
    taskbar/              Taskbar, StartButton, TaskbarButton, Tray, Clock, Balloon
    startmenu/            StartMenu, AllProgramsFlyout
    window/               Window (chrome), WindowLayer, controls, metrics (chrome sizes)
      explorer/           shared Explorer chrome: MenuBar, Toolbar, AddressBar, StatusBar, TaskPane, ContextMenu
    brand/                BrandMark, Wordmark
    sound/                index (playSound, unlockAudio), player, sounds (the registry)
    links/                ExternalLink, Link, isExternalHref
    richtext/             RichText, LinkButton (the parser is in features/richtext)
    glossary/             Term tooltips (TermLabel, TermToken)
    cx.ts                 class-name joiner
  features/               shared logic, no UI (desktop and phone): contact, cmd, glossary, projects, wallpapers, richtext, resume, calculator
  apps/
    registry.ts           the one list of apps, and each app's window args (AppArgsMap)
    about/ projects/ resume/ pictures/ imageviewer/ contact/ cmd/ glossary/
  plain/                  PlainSite: small-screen + SEO version; prerender.tsx is the SSR entry
  phone/                  the phone version, Shirish OS (lazy): shell, nav, ui kit, apps; see docs/phone.md
  store/                  windows.ts, os.ts
  data/                   site, projects, experience, education, certifications, skills, links, resume, wallpapers (generated), glossary; format.ts fills `{placeholders}`
  assets/                 icons/ (SVG components), wallpaper/, avatar/, sounds/, projects/, certifications/
  hooks/                  useHashRoute + hashRoute, useReducedMotion, useViewport, version (which version)
  styles/                 base.css (shared reset), tokens.css + global.css (desktop only)
  boundaries.test.ts      the import rule: phone/ never reaches desktop code, and the reverse
scripts/                  wallpapers, avatar, videos, prerender, check-glossary-links
e2e/                      Playwright tests: desktop, and phone*.spec.ts on four phone devices (WebKit iPhones/iPad, Chromium Pixel); run on npm run build:e2e
infra/                    Terraform: bootstrap/ (state bucket, local state), envs/prod/, modules/{budgets,static-site,contact-api,github-oidc}; see infra/README.md
services/contact/         planned, not built yet: Lambda handler (Python 3.12) + tests
docs/reference/           inspiration screenshots (read-only)
docs/process/             build playbook (claude-code-prompts.md), progress.md, approved copy, video recipes
docs/screens/             screenshots from each prompt's self-review
```

Phone version: see docs/phone.md.

## App registry

Every app is one entry in `src/apps/registry.ts`:

```ts
type AppId = "about" | "projects" | "resume" | "pictures" | "contact" | "cmd" | "glossary" | "imageviewer"

interface AppArgsMap {           // each app's window args; apps without args take none
  projects: { slug?: string }; glossary: { slug?: string }
  resume: { version?: string }; imageviewer: { wallpaperId?: string }
  // about, pictures, contact, cmd: no args
}

interface AppDef<A extends AppId> {
  id: A
  title: string                  // window title and taskbar label
  windowTitle?: (args?: AppArgs<A>) => string // optional, title from args ("Autumn - Image Viewer")
  icon: IconComponent            // renders at 16, 32 and 48 px
  component: LazyExoticComponent<ComponentType<AppProps<A>>>  // React.lazy
  defaultSize: { w: number; h: number }
  minSize: { w: number; h: number }
  openSize?: (args: AppArgs<A> | undefined, desktop: Size) => Size // sized to content, opens centred
  singleton: boolean             // true for all v1 apps
  desktop: boolean               // shows a desktop icon
  startMenu: "pinned" | "recent" | "programs" | false
}
```

Desktop icons, Start menu entries, cmd's `open <app>` and hash routes all read this list. Adding an app = one entry + one folder (+ its args in `AppArgsMap`). `open("projects", { slug })` is type-checked against that map. Logic for an entry (e.g. the Image Viewer's `openSize`) lives in the app's folder, not in the registry.

## Window manager (`src/store/windows.ts`)

State per window: `id, appId, args, x, y, w, h, z, minimized, maximized, restoreRect`.

- `open(appId, args?)`: singleton apps focus the existing window (restoring it if minimized) and pass new args. Otherwise a new window opens **cascaded** 24px right and down from the last opened, clamped inside the desktop.
- `focus(id)` raises z (monotonic counter). Exactly one window is active; the active title bar uses the active gradient, all others the inactive one.
- `minimize(id)` hides the window and keeps its taskbar button. Clicking a taskbar button: active → minimize; inactive or minimized → restore + focus.
- `toggleMaximize(id)`: fills the desktop above the taskbar. Double-clicking the title bar toggles it. Maximized windows can't be dragged or resized.
- `close(id)` removes the window. Focus passes to the next highest z.
- Drag only by the title bar. The title bar can never leave the viewport (keep at least 80px visible horizontally, top ≥ 0).
- Resize from edges and corners down to `minSize`.
- State is memory-only. A refresh returns to the login screen by design.
- Unit-test every action in Vitest.

## Flow

1. **Boot** (~1.5s): black screen, BrandMark + Wordmark centred, marquee progress bar (three blue blocks sliding in a rounded track). Click or any key skips. `prefers-reduced-motion` skips it.
2. **Login** (every load): Luna login layout from the reference. Left: BrandMark, Wordmark, "To begin, click on Shirish Maharjan to log in". Right: user tile (avatar, name, role). A vertical divider between, dark blue bars top and bottom, footer hint text. Clicking the tile shows "Welcome" for ~600ms, then the desktop.
3. **Desktop**: wallpaper, icons in a left column (About Me, My Projects, My Resume, My Pictures, Contact Me, Command Prompt, Glossary). Mouse: single click selects, double click opens. Touch or keyboard: Enter or one tap opens. Clicking empty desktop clears the selection.
4. **Welcome balloon** from the tray, once per session, 2s after the desktop appears: "Welcome to Shirish XP" + a link that opens About Me. Auto-hides after 10s, closable. Once per **browser session** (sessionStorage via `features/crosspromo/once.ts`, never with `?view=`) it adds "On your phone? This site turns into a completely different OS." with **Scan QR code** (an XP dialog, `taskbar/QrDialog`: the build-time QR code, the site URL, OK; hidden when VITE_SITE_URL is empty) and **Preview here** (`?view=phone` in a new tab). The phone promotes the desktop back (docs/phone.md → Home screen). Copy says "XP-style", never "Windows".
5. **Start menu**. Header: avatar + name. Left column: pinned (My Projects, Contact Me), separator, recent (About Me, Command Prompt, My Resume), "All Programs ▸" flyout listing every Start menu app (not Image Viewer) plus GitHub, LinkedIn, Email. Right column (light blue): GitHub, LinkedIn, Email, separator, My Pictures, About Me, My Resume, Glossary. Footer: **Log Off** (back to login) and **Shut Down** (shutdown screen: "It is now safe to close this tab." + Restart). Esc or an outside click closes it.
6. **Deep links**: `#/about`, `#/projects`, `#/projects/<slug>`, `#/resume`, `#/pictures`, `#/contact`, `#/cmd`, `#/glossary`, `#/glossary/<term id>`. A deep link still shows login but skips boot, then opens that window on the desktop. Opening or focusing a window updates the hash; closing the last window clears it.

## Design tokens (`src/styles/tokens.css`)

Luna-inspired values. Tune by eye against `docs/reference/`, then update this table.

| Token | Value | Use |
|---|---|---|
| `--title-active` | `linear-gradient(180deg,#3D95FF 0%,#0A5FEC 8%,#0054E3 40%,#0055E8 88%,#0047C6 100%)` | Active title bar |
| `--title-inactive` | `linear-gradient(180deg,#A6C0F2 0%,#7E9EE6 10%,#7594E0 88%,#6A88D6 100%)` | Inactive title bar |
| `--frame-active` | `#0055EA` | 3px window frame |
| `--frame-inactive` | `#7A96DF` | |
| `--window-bg` | `#ECE9D8` | Window body, menus, dialogs |
| `--taskbar` | `linear-gradient(180deg,#3168D5 0%,#4993E6 3%,#2157D7 10%,#2663E0 92%,#1941A5 100%)` | Taskbar, 30px tall |
| `--start` | `linear-gradient(180deg,#3C9A32 0%,#5BB64A 10%,#3A9A2C 50%,#2E8424 100%)` | Start button |
| `--tray` | `linear-gradient(180deg,#0C59B9 0%,#139EE9 6%,#18B5F2 12%,#139BEB 90%,#1290E8 100%)` | Notification area |
| `--login-bg` | `#5A7EDC` | Login centre band |
| `--login-bar` | `#00309C` | Login top and bottom bars |
| `--close` | `linear-gradient(180deg,#F59A82 0%,#E0482B 45%,#C7361B 100%)` | Close button |
| `--text` | `#000000` | Text on window bg |
| `--link` | `#0033CC` | Links in chrome |
| `--select` | `#316AC5` | Selection, menu hover |
| `--startmenu-bar` | `linear-gradient(180deg,#1868CE 0%,#0E60CB 12%,#1164CF 32%,#1E70D9 54%,#297AE0 65%,#3786E5 79%,#4791EB 100%)` | Start menu header |
| `--startmenu-footer` | `linear-gradient(180deg,#4282D6 0%,#3B85E0 4%,#418AE3 8%,#3A85E0 40%,#3780DC 60%,#1C5AC7 100%)` | Start menu footer |
| `--startmenu-frame` | `#2D6ED9` | Start menu and flyout border |
| `--startmenu-right` | `#D3E5FA` | Start menu right column |
| `--startmenu-right-border` | `#95BDEE` | Divider left of the right column |
| `--startmenu-accent` | orange `#E59700` fading at both ends | 2px line under the Start menu header |
| `--menu-text-strong` | `#00136B` | Bold text in the right column |
| `--balloon-bg` | `#FFFFE1` | Tray balloon |
| `--brand-orange` | `#F0621E` | The "xp" superscript, brand accent only |

- Base UI font size **13px** (XP used 11px; scaled for modern screens). Title text bold 13px white with a 1px dark text shadow.
- Window controls 21×21, 3px radius, 1px white border, glossy. Close is red.
- Title bar 30px tall with a 16px app icon on the left.
- Icons: 32px on the desktop with a white label + text shadow, selected state is a blue tint + dotted focus box. 16px in title bars and taskbar, 32px in the Start menu.
- Light source top-left on every glossy surface. Corners: windows 8px top radius, square bottom.
- Focus rings: XP-style 1px dotted outline, always visible for keyboard users.

## Apps (v1)

**About Me** — XP Explorer layout as in the reference. Toolbar (Back, Forward, My Projects, My Resume), address bar "About Me". Left task pane with collapsible blue boxes: Social Links, Skills (from `skills.ts`), Certifications. Main area on a blue gradient: bio paragraphs with small illustrations, then Experience and Education from data.

**My Projects** — Internet-Explorer-style window: menu bar (File, View, Tools, Help), toolbar (Back, Forward, Home), address bar showing `https://shirish.xp/projects[/slug]`, status bar. The page inside is a **clean XP-era web page that matches About Me** (mockups `docs/reference/projects-xp-grid.png`, `projects-xp-page.png`): white, Tahoma 13px, black text. Header bar 56px (`linear-gradient(180deg,#4A80E8,#2456C8)`, 2px `#1941A5` bottom border): BrandMark 28px with a 2px white border, "Shirish Maharjan" white bold 19px (text-shadow 1px 1px `#0A246A`) + "· Projects" in `#D6E4FF`; search input (white, 1px `#7F9DB9`, 23px tall, 240px) + XP "Search" button; GitHub and LinkedIn as white underlined text links. Left: the About Me task pane, 220px. On the grid its boxes are "Filter projects" (All projects, Cloud, Backend, AI, Hackathon with counts; active is bold `#0A246A` with ▸) and "Other places" (About Me, My Resume, Contact Me). Grid: heading (filter name, bold 19px `#0A246A`) + muted count, a 2px rule `linear-gradient(90deg,#3A6FD8,transparent)`, 2-column grid (gap 18px) of cards (1px `#D4D0C8` border, 6px padding; hover/focus `#316AC5` border on `#E8EEF9`): the project's banner (16:9, drawn in code by `ProjectBanner` from `banner` in `projects.ts`, aria-hidden) with one "1 Video · N images" pill (black 65%, white 11px, radius 3px), then title (bold 14px) and categories (12px `#5A5A5A`); on hover or focus the video crossfades in over the banner, muted and looping (not under reduced motion). Project page: breadcrumb (Projects › name), title bold 24px `#0A246A`, subtitle 14px `#333`; then the video in a beveled frame (1px `#ACA899`, 4px `#ECE9D8` padding, ~470px; banner in its place until it plays; muted autoplay once, none under reduced motion; no loop; banner returns when it ends; pauses on minimize, close or another project) beside the summary, Live demo / Repo / extra links, and the demo and wake notes as an XP tooltip (`#FFFFE1`, 1px black, 12px). Then a "Screenshots" gallery, then the sections in this order (copy approved in `docs/process/project-copy.md`): What it is (overview) → What I built → How it works → Tech (tags styled as XP buttons) → Architecture (diagram with tabs, then any evidence gallery) → Design decisions → Limitations → Credits, each under the same blue heading + gradient rule; diagram, tabs and gallery use light surfaces, XP-blue accents and Tahoma. The task pane on a project page shows "Project tasks" (Open the live demo, View source on GitHub, Back to all projects; only those with a link) and "Details" (highlight, credits line). Back and Forward work inside the window. `warmupUrl` is fetched once per session when the project is first viewed.

**My Resume** — a PDF viewer window: toolbar with a version picker (Software Engineer default, Full Stack), Download and Open in new tab. Body embeds the PDF from `public/resume/`. The PDFs are git-ignored until they're re-exported without the phone number. Until then the Resume app works locally only. Remind me before the first deploy.

**Contact Me** — Outlook-Express-style compose window as in the reference. To (fixed: Shirish Maharjan), From (visitor email), Subject, Message; Send Message toolbar button; LinkedIn button. Client validation, a hidden honeypot field, limits (subject 150, message 5000 chars). POSTs JSON to `import.meta.env.VITE_CONTACT_API_URL`. Status bar shows sending / sent / error. Without the env var, a development build uses a mock that resolves after 800ms (the `shirish:contact-mock` localStorage flag set to `500` makes it fail); a production build never pretends: it shows "The contact form isn't available right now. Email me at …" with a mailto link and disables Send (the phone's Mail too). e2e runs on `npm run build:e2e`, a production build whose API is a stand-in the tests answer.

**My Pictures** — Shirish's own photos (from `wallpapers-src/`, see Performance). Explorer layout like About Me: menu bar, toolbar (Back, Forward, greyed), address bar "My Pictures", status bar ("N objects", the selected picture's size, "Desktop background changed"). Task pane: "Picture Tasks" (Set as desktop background, disabled until a picture is selected) and "Details" (title, dimensions, credit). Main area: white Thumbnails view, each whole picture fitted inside a 160px white frame (portrait ones letterboxed) with the title below; the current wallpaper has a "Current" badge. **Portrait photos** (taller than wide) show in My Pictures and the Image Viewer but can't be the desktop background: "Set as desktop background" is disabled for them (task pane, context menu, Image Viewer), the status bar says "Portrait photos can't be used as the background.", cmd `wallpaper` numbers only landscape photos, and a saved portrait id falls back to the default. Click selects, double-click or Enter opens Image Viewer, arrows move, right-click or Shift+F10 opens a context menu (**Open** bold, Set as Desktop Background). Thumbnails are buttons named by title (", current desktop background" on the current one).

**Image Viewer** — not on the desktop or in All Programs; opened with `{ wallpaperId }` (none = current wallpaper). The body is a flex column: the photo area takes the remaining height, never scrolls, and fits the photo with `object-fit: contain` on light grey; a fixed 40px toolbar (Previous, Next, Set as Desktop Background, disabled when it already is or for a portrait photo) sits below it, never over the photo. It opens centred and sized to the photo's shape: the photo fitted within 85% of the desktop (never enlarged), plus margin, toolbar, title bar and frame (`openSize` in the registry, from the sizes in `wallpapers.ts`), at least `minSize`. Previous / Next keep the window's size; resizing or maximizing refits the photo. Window title "<title> - Image Viewer". Arrow keys go previous/next and wrap.

**Command Prompt** — black body, `#C0C0C0` text, terminal font. Banner: `Shirish XP [Version 1.0.2026]` / `(C) Shirish Maharjan. All rights reserved.`, prompt `C:\Users\Shirish>`. Commands: `help`, `whoami`, `projects`, `open <app>`, `resume`, `contact`, `wallpaper` (lists the numbered landscape backgrounds, marks the current one), `wallpaper <number>` (sets it), `define <term>` (short line + docs URL; matches id, term or alias), `glossary` (opens the app), `ver`, `cls`, `exit`. Unknown commands print the classic "is not recognized as an internal or external command, operable program or batch file." Up/Down history, Tab completes app ids, click anywhere focuses the input. Commands are a table in `features/cmd/commands.ts` with unit tests.

**Glossary** — Explorer layout like About Me: toolbar (Back, Forward, greyed), address bar "Glossary", status bar with the term count. Task pane: "Categories" (All, Cloud, DevOps, Backend, Data, AI, Frontend, Tools with counts) and "Other places" (About Me, My Projects). Main: search box (term, aliases, description), then the terms A–Z in the chosen category: term bold `#0A246A`, its short line, an "Official docs" link (new tab). Opened with `{ slug: <term id> }` it scrolls to and highlights that term. Desktop icon (a blue book), Start menu under All Programs and in the right column.

**Term tooltips** — tech tags and the About Me skills get one automatically (term or alias, case-insensitive); in copy, `[label](term:<id>)` marks only the first mention of each term per page (About Me is one page, each project page is one). Dotted underline; XP tooltip (`#FFFFE1`, 1px black, Tahoma 12px, max 260px, term in bold + its short line) after 400 ms on hover, right away on keyboard focus, Esc hides it, `aria-describedby`. Click or Enter opens the Glossary on that term; on touch, the first tap shows the tooltip and the second opens the Glossary.

## Sound

- Registry (`os/sound/sounds.ts`): `startup` (after login), `balloon`, `error` (unknown cmd command, form error), `shutdown`. Components call `playSound(name)` from `os/sound`.
- Nothing plays before the first user gesture. The login click is that gesture, so the startup sound plays when the desktop appears.
- Tray speaker icon toggles mute; the choice is saved in localStorage inside try/catch.
- Short files (< 60KB each, .mp3 or .ogg), preloaded after login.

## Small screens, SEO, accessibility

- **Phones and tablets** (touch, shorter side under 1024px) get the phone version, Shirish OS: see `docs/phone.md`.
- **Desktop windows below 900px wide** render `PlainSite` instead of the OS: one semantic column (hero, projects, experience, education, certifications, contact links, resume download, glossary; term links point to its entries) built from the same `src/data`, with a banner "Shirish XP is best on a desktop browser." `?view=plain` (the phone's "Simple view" link) shows it anywhere.
- **SEO**: at build time, prerender `PlainSite` to static HTML inside `index.html` (react-dom/server) so crawlers and no-JS visitors get real content. Title, meta description, Open Graph and Twitter tags come from `site.ts`.
- **Accessibility**: windows are `role="dialog"` with `aria-labelledby` the title; focus moves into a window when it opens; every icon, taskbar item and menu item is a real `<button>` or `<a>`; Start menu is keyboard navigable; text contrast ≥ 4.5:1 inside windows; `prefers-reduced-motion` disables boot and window animations.
- **New-tab links** always use `ExternalLink`/`Link` from `os/links` (never a bare `target="_blank"`): screen readers hear "(opens in a new tab)"; a visible ↗ only in page content (project pages, the About body, Glossary), never in menus, toolbars or task panes.

## Motion

- XP was quick, not floaty. Window open: 120ms scale 0.96 → 1 + fade, first open only (restoring a minimized window doesn't replay it). Start menu: 100ms slide-up. Nothing bounces.
- Minimize/restore (150ms move toward/from the taskbar button): **deferred to the polish prompt**. Today minimize hides the window instantly.
- CSS transitions only. No animation library.

## Performance

- Each app is `React.lazy`; the shell must not import app code.
- Initial JS ≤ 200KB gzipped. Images WebP with width/height set. Project videos: no posters (the banner stands in); sources in git-ignored `video-src/<slug>/brag.mp4`, `npm run videos` writes `src/assets/projects/<slug>/video.mp4` (1280×720, H.264 CRF 26, `+faststart`, AAC 128k only when the source has audio, ≤ 6 MB per 30 s). Cards use `preload="none"`; the open project page uses `preload="metadata"`, so only its video loads. Wallpapers:
  - Sources are Shirish's photos in `wallpapers-src/` (git-ignored: they carry EXIF/GPS), named `NN Title.jpg|jpeg|png`. `NN` sets the order (equal numbers sort by title) and the first landscape photo is the default; the title is the rest of the file name, exactly as written; the id is its slug (`photo-NN` if empty).
  - `npm run wallpapers` rotates each photo by its EXIF orientation, strips **all** metadata (EXIF, GPS, camera, XMP, ICC) and reads every output back to prove it, then writes `<id>-1920.webp` (≤ 350KB), `<id>-2560.webp` (≤ 600KB) and `<id>-thumb.webp` (≤ 30KB), all by long edge and never upscaled (a photo too detailed for a budget is shrunk 10% at a time). It deletes outputs no photo produces and generates `src/data/wallpapers.ts` (title, width, height, orientation). Commit only the `.webp` outputs and the generated data; it prints each photo's size and the total.
  - The desktop uses CSS `image-set()` (1920 at 1x, 2560 at 2x), `background-size: cover`, centred, and crossfades 300ms on change (instant under reduced motion).
  - Only the current wallpaper loads (preloaded on the login screen); others load on demand (thumbnails in My Pictures, full size in Image Viewer).
- **Profile photo:** source `avatar-src/avatar.jpg` (git-ignored, square). `npm run avatar` strips all metadata (read back to prove it) and writes `src/assets/avatar/avatar-{64,128,256,512}.webp` (≤ 40 KB each, imported `?no-inline` so none becomes base64). Use it only through `avatarImage(size)` in `src/data/avatar.ts` (src, srcset, sizes, width, height). Desktop: the login tile (56px) and the Start menu header (48px) inside their white XP frames; PlainSite: 128px round beside the name. `alt=""` wherever the name is beside it, `alt="Shirish Maharjan"` when it stands alone.
  - The choice is saved in localStorage (`shirish-xp:wallpaper`) inside try/catch; an unknown or missing id falls back to the default.
- Lighthouse (desktop) ≥ 90 for performance and accessibility on the deployed site.

## Data

- Ported from the previous portfolio (`../Portfolio/src/data` and `src/assets`). Keep its interfaces; extend them rather than rename (e.g. add `categories: ("cloud" | "backend" | "ai" | "hackathon")[]` to `Project`).
- `draft: true` on a project blocks CI, as before.
- Tool and technical term descriptions live only in `src/data/glossary.ts` (source: `docs/process/glossary.md`). `npm run check:links` (not in CI) requests every docs link.
- Projects in order: Levant Table (cloud, backend), DevPilot (ai, backend), CityFix AI (ai, hackathon), CartTweak (hackathon, backend).
- Facts to keep consistent everywhere (site, cmd `whoami`, PlainSite): role **Cloud & Backend Engineer**; contact email **mshirish2002@gmail.com**; Clover Tech Nepal is **DevOps Intern, Apr 2023 – Jul 2023**; bachelor's school is **Islington College (London Metropolitan University)**. No phone number anywhere.
- Never publish unverified impact numbers (e.g. hackathon README metrics). Every claim must be backed by the project's code or my resume.

## Infrastructure and deploy

**In progress**, following `docs/process/infra-prompts.md` (replaces Prompts 10 and 11). Done: Prompt A, the foundation: the state bucket (`infra/bootstrap`), `envs/prod` (S3 backend with `use_lockfile`, AWS provider `~> 6.0`, default_tags `project`/`env`/`managed-by`) and the budgets module ($1 actual, $5 forecast). Prompt B, the static site (`infra/modules/static-site`, see its README): private site bucket of immutable `releases/<sha>/`, a KeyValueStore release pointer read by a viewer-request function (generated by `npm run cf-function`), prod and staging distributions, and security headers with a strict CSP defined in `security-headers.json` (vite preview sends the same headers, so e2e runs under it; `e2e/csp.spec.ts`). Keep the page CSP-clean: no inline `<script>`/`<style>`, no `style=""` in prerendered HTML, no `data:` media, new fetch origins added to `connect-src`. Releases are never expired by age; only the pipeline prunes (last 10 + whatever prod/staging point at). Release builds set `VITE_BUILD_SHA`, which makes the Vite base `/releases/<sha>/` (assets and lazy chunks load from their own release) and fills `/version.json` and cmd `ver`; the `release-base` Playwright projects run against a build with that base, served through the function's logic. Prompt C checkpoint 1: `infra/modules/github-oidc` (OIDC provider; release, plan, apply roles; the `shirish-xp-boundary` permission boundary every project role carries). CI's `infra` job (only when `infra/**` changes) runs fmt, validate, tflint and trivy (HIGH/CRITICAL fail; every `#trivy:ignore` has its reason above it). Never run `terraform apply` or AWS commands that change resources; give Shirish the commands. Prompt C: `release.yml` (after green CI on main: build once → staging pointer + smoke → your approval → prod pointer + smoke, auto-rollback + issue on failure, release note, prune), `rollback.yml`, `infra.yml` (checks + plan comment on PRs; saved plan → approved apply on main); `npm run smoke` (`smoke/`, against `BASE_URL`); infra/README.md lists the GitHub environments and variables. `services/contact/` is still a placeholder (Prompt D).

- Static site on **S3 (private) + CloudFront with Origin Access Control**. Immutable releases under `releases/<sha>/`, served through a KeyValueStore pointer per stage (prod, staging); hashed assets cached a year, everything else revalidates; no invalidations.
- Infra in Terraform under `infra/`, remote state in S3. Every resource tagged `project = shirish-xp`. An AWS Budgets alert at $1/month.
- GitHub Actions: CI on PRs (lint, typecheck, test, build, e2e). Actions are pinned to commit SHAs (`# vN` comment); Dependabot updates npm and Actions weekly, grouped. CI also runs `npm audit` (prod deps), the bundle-size budget (`npm run size`) and Lighthouse CI (`npm run lhci`, desktop, performance and accessibility ≥ 90). On `main`: release.yml (see above), using **GitHub OIDC** (no stored AWS keys).
- Contact API: API Gateway HTTP API (throttled) → Lambda (Python 3.12) → SES, delivering to mshirish2002@gmail.com. Lambda checks Origin, honeypot, lengths and email format, sets Reply-To to the visitor, and logs no message bodies. CORS allows only the site's origins.
- Custom domain **shirishmaharjan.dev** (registered outside AWS, delegated to a Route 53 hosted zone; `infra/modules/domain`): prod on the apex and www (301 to the apex in the viewer-request function), staging on staging.shirishmaharjan.dev, one ACM certificate (us-east-1, DNS-validated), CAA allows only amazon.com. HSTS stays (`.dev` is HSTS-preloaded as a TLD).

## Git

- Branch per prompt/feature, conventional commits (`feat:`, `fix:`, `docs:`, `chore:`), PR into `main`.
- **I run all git commands myself.** Never run `git commit`, `git push`, `git merge`, `git reset` or anything that changes history or the remote. Read-only commands (`git status`, `git diff`, `git log`) are fine.
- When work reaches a good checkpoint (a prompt finished, or a meaningful piece working with lint, typecheck and tests passing), tell me **"Good point to commit"** and give me a ready-to-paste block for **Git Bash on Windows (forward slashes, cp/rm/export; never cmd or PowerShell syntax)**: `git status`, `git add`, `git commit -m "<conventional message>"`, and `git push` with the right branch. Mention anything that shouldn't be committed. When a branch is ready to merge, also give the steps to open the PR and the commands to update `main` and start the next branch afterwards.
- Before any commit block, check `.gitignore` covers `node_modules`, `dist`, `.env*`, Playwright output and Terraform state/`.terraform`.
- Never commit `.env*`, Terraform state or AWS credentials.

## Don'ts

- No Microsoft trademarks or copied assets (see Non-negotiables).
- No hardcoded portfolio copy outside `src/data`.
- No Tailwind, UI kits, animation libraries or new dependencies without asking.
- No scroll-jacking, auto-playing audio before a gesture, or auto-playing video with sound.
- No `localStorage` without try/catch; nothing personal stored client-side.
- Don't put the phone number on the public site.

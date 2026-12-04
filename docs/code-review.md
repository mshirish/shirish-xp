# Code review — Shirish XP

Date: 2026-12-03 · Scope: `src/`, `scripts/`, `e2e/`, `.github/workflows/ci.yml`, `package.json`, root docs, checked against `CLAUDE.md`. Read-only review: nothing in the code was changed.

## Summary

**Verdict.** The codebase is in good shape and reads like the work of someone who cares. TypeScript is strict with no `any`, lint is clean, 227 unit tests and about 55 Playwright tests pass, every app is lazy-loaded, and the initial bundle is 124 KB gzipped against a 200 KB budget. The shell/app boundary from CLAUDE.md holds: the shell only imports `apps/registry.ts`. The weak spots are about first impressions and repetition, not bugs. There is **no README**. Small patterns are copied across apps (external links, `{placeholder}` filling, Explorer chrome assembly, arrow-key navigation, ~345 hard-coded colours). A few files have grown past 250 lines. CLAUDE.md no longer matches the folder layout. The one real runtime issue is that dragging a window re-renders every open window and its app.

| # | Area | Score | Note |
|---|---|---|---|
| 1 | Structure | **Good** | Shell → registry only; store/os/apps/data roles are clear. Small leaks: Image Viewer sizing lives in the registry, PlainSite imports from `apps/projects`. |
| 2 | Readability | **Needs work** | Good comments overall; 8 components over 220 lines; a few stale or process-specific comments. |
| 3 | Duplication | **Needs work** | External links (8 variants), template fill (6), task-pane state (4), arrow-key focus (6), Explorer skeleton (3–4). |
| 4 | TypeScript | **Good** | No `any`. ~10 avoidable `!` assertions; window args are an untyped `Record<string, string>`. |
| 5 | React | **Good** | Every timer, listener, observer, fetch and video is cleaned up. One perf issue: drag re-renders. |
| 6 | CSS | **Needs work** | Tokens exist but ~345 hex literals bypass them, including colours that already have tokens. |
| 7 | A11y and performance | **Good** | Dialog roles, focus management, labels and reduced motion are all handled; bundle is well under budget. Menus aren't roving-tabindex. |
| 8 | Tests | **Good** | Store, cmd, parser, validation and history are well covered. Gaps: Contact error path, Term keyboard/touch, video on project switch. |
| 9 | Security and hygiene | **Good** | Every `_blank` has `noopener`/`noreferrer`, no secrets, `npm audit` is clean, `.gitignore` is complete. Minor: untracked tool files. |
| 10 | Docs | **Needs work** | No README; CLAUDE.md is out of date on the folder map and motion. |

## Tool results

All were run on `main` at `485a1f5` with a clean tree (apart from the untracked `.codex/`, `AGENTS.md` and `docs/recipe-*.md`).

| Check | Result |
|---|---|
| `npm run lint` (oxlint) | Pass: 0 errors, 0 warnings |
| `npm run typecheck` (`tsc -b`) | Pass |
| `npm test` (Vitest) | Pass: 17 files, 227 tests, 5.0 s |
| `npm run build` | Pass; prerender wrote 48.0 KB of PlainSite HTML |
| `npm audit --omit=dev` | 0 vulnerabilities |
| `npm run e2e` | Not run (not requested) |

**Bundle (gzipped, client build).**

| Chunk | Raw | Gzip |
|---|---|---|
| `index.js` (shell + data + React) | 383.2 KB | **118.4 KB** |
| `index.css` | 21.7 KB | 6.2 KB |
| `fonts.css` | 1.3 KB | 0.3 KB |
| **Initial total** | | **≈ 124.9 KB of 200 KB** |
| AboutApp.js | 34.4 KB | 14.0 KB |
| ProjectsApp.js | 26.6 KB | 9.0 KB |
| CmdApp.js | 6.3 KB | 2.6 KB |
| PicturesApp.js | 6.3 KB | 2.6 KB |
| ContactApp.js | 6.2 KB | 2.4 KB |
| ExplorerChrome.js (shared) | 4.9 KB | 1.8 KB |
| GlossaryApp.js | 4.2 KB | 1.8 KB |
| ToolbarIcons.js | 4.6 KB | 1.2 KB |
| ImageViewerApp.js | 3.2 KB | 1.4 KB |
| ResumeApp.js | 2.7 KB | 1.2 KB |
| TaskPane.js / Term.js / LinkButton.js | 2.5 / 2.2 / 0.2 KB | 1.1 / 1.0 / 0.2 KB |
| App CSS chunks (largest: ProjectsApp.css) | 11.0 KB | 3.0 KB |

**`npx knip`.**

- Unused files: `src/apps/AppPlaceholder.tsx`. `src/plain/prerender.tsx` is a false positive: it's the SSR entry used by the build script.
- Unused exports: `commands` (commands.ts:68), `OS_MIN_WIDTH` (useViewport.ts:4), `Term` (Term.tsx:24, used only inside its file), `useSound` (useSound.ts:7), `transitions` (os.ts:10), `clampToViewport` (windows.ts:62), `DEFAULT_DESKTOP` (windows.ts:78).
- Unused exported types (11): `Command`, `Box`, `IconComponent`, `AboutIllustrationId`, `Role`, `SkillItem`, `LinkKind`, `SoundName` (re-export), `ContextMenuItem`, `MenuEntry`, `Rect`.
- Unlisted binaries: `ffmpeg`, `ffprobe` (used by `scripts/videos.mjs`; system tools, need a mention in the README).

## Status after the pre-deploy batch

Applied on 2026-12-03 in five commits on `main`: `5b307c5` (hygiene, process docs), `8f115db` (code fixes), `7552211` (README, CLAUDE.md), `4f14f43` and `0c6964a` (Prettier). Decisions as taken: D1 Prettier, D2 Playwright only, D3 defer the minimize animation (replay fixed), D4 "(opens in a new tab)" everywhere and ↗ in page content only, D5 process files moved to `docs/process/`, D6 deferred, D7 done, D8 deferred, D9 left as is, D10 Dependabot.

| Status | Findings |
|---|---|
| Fixed | R1, R2, R3, R4, R8, R10, R11, R12, R13, R14, R15, R19, R20, R21, R22, R23 |
| Partly fixed | R16 (replay fixed; animation deferred) |
| Deferred | R5, R6, R7, R9, R17, R18 (listed under "After deploy" in `docs/process/progress.md`) |
| Won't fix | none |

After the batch: lint clean, typecheck passes, 231 unit tests and 61 e2e tests pass, main bundle 118.3 KB gzipped (≈ 125 KB initial of the 200 KB budget).

---

## Findings

Sorted by impact. Effort: **S** under 30 min, **M** about 2 h, **L** half a day or more.

### R1 — No README
- **Status:** **Fixed** in `7552211`: README.md added.
- **Area:** Docs · **File:** repo root (missing `README.md`)
- **What's wrong:** Nothing explains what the project is, how to run it, test it, build it or deploy it. The only root docs are CLAUDE.md (an agent brief) and the prompt playbook.
- **Why it matters:** A README is the first file a hiring manager or engineer opens, and without one the repo looks unfinished.
- **Fix:** Add a README with: a one-paragraph pitch and screenshot, a live link once deployed, the stack, `npm ci` / `dev` / `test` / `e2e` / `build`, the media scripts (`wallpapers`, `videos` need ffmpeg), env vars (`.env.example`), a folder map (from CLAUDE.md → Structure, corrected), the architecture in 5 lines (phase machine → window store → registry → lazy apps), deploy status (Prompt 10/11 pending), and asset/licence notes.
- **Effort:** M · **Risk:** low

### R2 — Dragging a window re-renders every window, every app and the taskbar
- **Status:** **Fixed** in `8f115db`: `Window` and `TaskbarButton` are memoized.
- **Area:** React / performance · **File:** [src/os/window/WindowLayer.tsx:8](../src/os/window/WindowLayer.tsx#L8), [src/os/window/Window.tsx:19](../src/os/window/Window.tsx#L19), [src/os/taskbar/Taskbar.tsx:11](../src/os/taskbar/Taskbar.tsx#L11)
- **What's wrong:** `onDrag` and `onResize` call `move`/`resize` on every pointer move. `WindowLayer` and `Taskbar` subscribe to the whole `windows` array, and neither `Window` nor `TaskbarButton` is memoized. So each frame re-renders every open window, every app body (About Me rebuilds its whole page) and every taskbar button.
- **Why it matters:** With 4–5 windows open, dragging does far more work than needed, and anyone reading the code will spot it.
- **Fix:** Wrap `Window` and `TaskbarButton` in `memo`. `patch()` already keeps unchanged window objects by reference, so only the moved window re-renders. Optionally also memo the app body (`const Body = memo(app.component)` once per app in the registry).
- **Effort:** S · **Risk:** low

### R3 — Eight ways to render an external link; the shared one lives inside an app
- **Status:** **Fixed** in `8f115db`: `src/os/links/` (`ExternalLink`, `Link`, `isExternalHref`) is used for every new-tab link, with D4 applied.
- **Area:** Duplication / structure · **File:** [src/apps/projects/links.tsx:6](../src/apps/projects/links.tsx#L6), [src/apps/about/AboutApp.tsx:78](../src/apps/about/AboutApp.tsx#L78) (+122, 178, 216), [src/os/startmenu/StartMenu.tsx:183](../src/os/startmenu/StartMenu.tsx#L183), [src/os/startmenu/AllProgramsFlyout.tsx:32](../src/os/startmenu/AllProgramsFlyout.tsx#L32), [src/apps/glossary/GlossaryApp.tsx:140](../src/apps/glossary/GlossaryApp.tsx#L140), [src/apps/projects/ProjectsApp.tsx:183](../src/apps/projects/ProjectsApp.tsx#L183), [src/plain/PlainSite.tsx:44](../src/plain/PlainSite.tsx#L44)
- **What's wrong:** "Is this external?" is decided three ways: `startsWith("http")`, `!startsWith("mailto:")`, or hard-coded. `rel` is `noreferrer` in some places and `noopener noreferrer` in others. The "opens in new tab" screen-reader text is present in some places only. `ExternalLink` sits in `apps/projects/`, so PlainSite imports app code to use it.
- **Why it matters:** Inconsistent link behaviour and a11y text, and a shared helper living inside one app blurs the os/apps boundary.
- **Fix:** Move `ExternalLink` to `src/os/links/ExternalLink.tsx` with an `isExternalHref(href)` helper and an optional `arrow` prop. Use it everywhere that opens a new tab. Leave the visual (↗) decision to D4.
- **Effort:** S (move + helper) · **Risk:** low

### R4 — `{placeholder}` template filling written six times
- **Status:** **Fixed** in `8f115db`: `src/data/format.ts` (`format`, `plural`) replaces seven copies.
- **Area:** Duplication · **File:** [src/apps/cmd/commands.ts:36](../src/apps/cmd/commands.ts#L36), [src/apps/contact/validate.ts:27](../src/apps/contact/validate.ts#L27), [src/apps/pictures/PicturesApp.tsx:23](../src/apps/pictures/PicturesApp.tsx#L23), [src/apps/resume/ResumeApp.tsx:53](../src/apps/resume/ResumeApp.tsx#L53), [src/apps/projects/HomePage.tsx:21](../src/apps/projects/HomePage.tsx#L21), [src/apps/glossary/GlossaryApp.tsx:24](../src/apps/glossary/GlossaryApp.tsx#L24)
- **What's wrong:** Each file has its own `fill`/`.replace("{count}", …)`, and they behave differently: some replace only the first match, some leave unknown keys, some take numbers.
- **Why it matters:** Copy in `src/data` relies on one placeholder syntax, so it should have one implementation with one test.
- **Fix:** One `format(template, values)` in `src/data/format.ts` (or `src/lib/format.ts`), plus `plural(n, { one, other })` for the count strings. Reuse the existing `fill` tests from `commands.test.ts`.
- **Effort:** S · **Risk:** low

### R5 — Explorer windows assemble the same chrome by hand
- **Status:** **Deferred** to after deploy (D6: small shared pieces).
- **Area:** Duplication · **File:** [src/apps/about/AboutApp.tsx:41-67](../src/apps/about/AboutApp.tsx#L41-L67), [src/apps/pictures/PicturesApp.tsx:48](../src/apps/pictures/PicturesApp.tsx#L48), [src/apps/pictures/PicturesApp.tsx:115-148](../src/apps/pictures/PicturesApp.tsx#L115-L148), [src/apps/glossary/GlossaryApp.tsx:36](../src/apps/glossary/GlossaryApp.tsx#L36), [src/apps/glossary/GlossaryApp.tsx:65-115](../src/apps/glossary/GlossaryApp.tsx#L65-L115), [src/apps/projects/ProjectsTaskPane.tsx:36-56](../src/apps/projects/ProjectsTaskPane.tsx#L36-L56)
- **What's wrong:** Repeated in 3–4 apps: the File → Close / disabled Help menus; the greyed Back/Forward pair with the same comment; `useState({a: true, b: true})` plus an inline toggle for task boxes; the "▸ Filter (count)" list (Projects and Glossary, with duplicated `.filter`/`.marker` CSS); and the "No results + Show all" empty state (HomePage and Glossary).
- **Why it matters:** Each new Explorer app copies ~40 lines, and the copies have already drifted, for example in their CSS class names.
- **Fix:** Add small pieces to `os/window/explorer/`: `useTaskBoxes(ids)`, `<FilterList>`, `<EmptyState>`, `<GreyedHistoryButtons>` and `withCloseMenu(menus, onClose)`. Prefer these over one big `<ExplorerWindow>` wrapper (see D6).
- **Effort:** M · **Risk:** low

### R6 — Arrow-key list navigation implemented six times
- **Status:** **Deferred** to after deploy, together with R17 (D8).
- **Area:** Duplication / a11y · **File:** [src/os/desktop/Desktop.tsx:30](../src/os/desktop/Desktop.tsx#L30), [src/os/startmenu/StartMenu.tsx:41](../src/os/startmenu/StartMenu.tsx#L41), [src/os/window/explorer/ContextMenu.tsx:51](../src/os/window/explorer/ContextMenu.tsx#L51), [src/os/window/explorer/ExplorerChrome.tsx:55-78](../src/os/window/explorer/ExplorerChrome.tsx#L55-L78), [src/apps/pictures/PicturesApp.tsx:88](../src/apps/pictures/PicturesApp.tsx#L88), [src/apps/projects/diagram/CloudTabs.tsx:37](../src/apps/projects/diagram/CloudTabs.tsx#L37)
- **What's wrong:** Each does `querySelectorAll` → `indexOf(document.activeElement)` → step and wrap → `focus()`, with small differences: some wrap and some don't, and some handle Home/End.
- **Why it matters:** Keyboard behaviour is a selling point here, and six copies are six places for it to diverge.
- **Fix:** One pure helper `nextIndex(i, delta, length, { wrap })` (unit-tested) plus `focusInList(container, selector, delta)`. It's also the base for roving tabindex (R17).
- **Effort:** M · **Risk:** med (keyboard regressions; e2e covers most paths)

### R7 — ~345 hard-coded colours bypass `tokens.css`
- **Status:** **Deferred** to after deploy.
- **Area:** CSS · **File:** [src/apps/projects/ProjectPage.module.css](../src/apps/projects/ProjectPage.module.css) (51), [src/os/window/explorer/ExplorerChrome.module.css](../src/os/window/explorer/ExplorerChrome.module.css) (29), [src/apps/projects/ProjectsApp.module.css](../src/apps/projects/ProjectsApp.module.css) (26), and 12 more
- **What's wrong:** Colours repeat across files: `#ACA899` (XP bevel) ×14, `#0A246A` (heading navy) ×13, `#7F9DB9` (input border) ×9, `#003C74` ×6, `#D6D0C5` ×6. Some already have tokens but are written out: `#ECE9D8` = `--window-bg` (×4) and `#316AC5` = `--select` (3 files).
- **Why it matters:** CLAUDE.md says tokens are the source of truth, and tuning "XP blue" today means a search-and-replace.
- **Fix:** Use the existing tokens first (S). Then add `--bevel`, `--heading`, `--input-border`, `--button-border` and `--muted-text` and replace the repeats. Leave one-off gradient stops inline.
- **Effort:** M · **Risk:** low (visual diff check with the e2e screenshots)

### R8 — CLAUDE.md has drifted from the code
- **Status:** **Fixed** in `7552211`.
- **Area:** Docs · **File:** [CLAUDE.md](../CLAUDE.md) → Structure, Sound, Motion
- **What's wrong:**
  - Structure omits `Root.tsx`, `os/window/explorer/`, `os/richtext/`, `os/glossary/`, `hooks/hashRoute.ts`, `data/resume.ts` and `apps/imageviewer`'s test location.
  - `os/sound` is `player.ts` + `sounds.ts` + a `useSound.ts` barrel, not "useSound, sound registry".
  - Motion promises a 150 ms minimize/restore animation that doesn't exist: `Window.tsx:53` uses `display: none`, and `--dur-minimize` is unused.
  - `infra/` and `services/contact/` are only `.gitkeep`, which is fine but not stated.
- **Why it matters:** CLAUDE.md is "the source of truth", and agents and readers will trust it over the code.
- **Fix:** Update Structure and Sound; mark infra/contact as "Prompt 10/11, not built yet"; settle Motion per D3.
- **Effort:** S · **Risk:** low

### R9 — Several components and one stylesheet are doing too much
- **Status:** **Deferred** to after deploy.
- **Area:** Readability · **File:** [src/os/window/explorer/ExplorerChrome.tsx](../src/os/window/explorer/ExplorerChrome.tsx) (244 lines, 7 components), [src/os/startmenu/StartMenu.tsx](../src/os/startmenu/StartMenu.tsx) (280), [src/apps/contact/ContactApp.tsx](../src/apps/contact/ContactApp.tsx) (277), [src/apps/pictures/PicturesApp.tsx](../src/apps/pictures/PicturesApp.tsx) (257), [src/apps/about/AboutApp.tsx](../src/apps/about/AboutApp.tsx) (233), [src/apps/projects/ProjectPage.module.css](../src/apps/projects/ProjectPage.module.css) (439 lines, used by 5 components)
- **What's wrong:**
  - ExplorerChrome bundles MenuBar, Toolbar, ToolbarButton, ToolbarLink, AddressBar and StatusBar.
  - StartMenu mixes keyboard navigation, outside-click handling and three columns of rendering.
  - ContactApp mixes the send state machine with the form view.
  - AboutApp inlines the rich-text link renderer and the Experience/Education timelines.
  - ProjectPage.module.css is imported by ProjectPage, ProjectVideo, Gallery, CloudTabs and ArchitectureDiagram, against CLAUDE.md's "`*.module.css` beside each component".
- **Why it matters:** These are the files a reviewer opens first, and each one takes a while to hold in your head.
- **Fix:**
  - Split ExplorerChrome into `MenuBar.tsx`, `Toolbar.tsx`, `AddressBar.tsx` and `StatusBar.tsx`, with an `index.ts` re-export so imports don't change.
  - Extract `useContactForm()` from ContactApp.
  - Extract `<Timeline>` and an `AppRichText` link renderer (shared with `Prose`) from AboutApp.
  - Extract `useStartMenuKeys()` from StartMenu, which comes with R6.
  - Split the CSS per component.
- **Effort:** L (all) / M each · **Risk:** low

### R10 — Avoidable non-null assertions and casts
- **Status:** **Fixed** in `8f115db`. The `diagram/layout.ts` assertions stay (see Leave as is).
- **Area:** TypeScript · **File:** [src/apps/projects/ProjectVideo.tsx:17](../src/apps/projects/ProjectVideo.tsx#L17), [src/apps/pictures/PicturesApp.tsx:81](../src/apps/pictures/PicturesApp.tsx#L81) (+111, 239, 242, 244), [src/store/os.ts:58](../src/store/os.ts#L58), [src/apps/projects/catalog.ts:37](../src/apps/projects/catalog.ts#L37), [src/os/startmenu/StartMenu.tsx:149](../src/os/startmenu/StartMenu.tsx#L149), [src/os/richtext/parse.ts:31](../src/os/richtext/parse.ts#L31)
- **What's wrong:**
  - `ProjectVideo` takes a `Project` and asserts `project.video!`; the caller already checked it.
  - The Pictures context menu runs `wallpapers.find(...)!` three times.
  - `resolveWallpaperId` returns `id!` after a `.some()`.
  - `site.startMenu[app.id as keyof …]` and `kind as LinkKind` are casts that type guards could replace.
- **Why it matters:** Each `!` is a promise the compiler can't check, and these are all easy to remove.
- **Fix:**
  - Pass `video` as a prop.
  - Compute `const menuPicture = wallpapers.find(...)` once and render the menu only if it exists.
  - Use `backgrounds.find(w => w.id === id)?.id ?? DEFAULT`.
  - Add an `isLinkKind()` guard and type `site.startMenu` as `Partial<Record<AppId, string>>`.
- **Effort:** S · **Risk:** low

### R11 — Window args are an untyped `Record<string, string>`
- **Status:** **Fixed** in `8f115db` (D7): `AppArgsMap`, generic `open()` and `AppProps<A>`.
- **Area:** TypeScript · **File:** [src/apps/registry.ts:17](../src/apps/registry.ts#L17)
- **What's wrong:** `{ slug }`, `{ wallpaperId }` and `{ version }` are all `AppArgs`. A typo like `open("projects", { slgu: "x" })` compiles, and each app reads `args?.slug` on trust.
- **Why it matters:** The registry is the central contract, and its loosest type is the one every app depends on.
- **Fix:** Add `interface AppArgsMap { projects: { slug?: string }; glossary: { slug?: string }; resume: { version?: string }; imageviewer: { wallpaperId?: string }; … }` and type `open<A extends AppId>(id: A, args?: AppArgsMap[A])`. See D7.
- **Effort:** M · **Risk:** low

### R12 — Image Viewer sizing lives in the registry and duplicates chrome constants
- **Status:** **Fixed** in `8f115db`: `apps/imageviewer/openSize.ts` and `os/window/metrics.ts`.
- **Area:** Structure · **File:** [src/apps/registry.ts:31-52](../src/apps/registry.ts#L31-L52), [src/store/windows.ts:36](../src/store/windows.ts#L36), [src/apps/imageViewerSize.test.ts](../src/apps/imageViewerSize.test.ts)
- **What's wrong:** The registry, meant as "the one list of apps", holds layout maths and reads `useOsStore` directly. `TITLE_BAR = 30` (registry), `TITLE_BAR_HEIGHT = 30` (windows.ts) and `--titlebar-height` (CSS) are three copies of one number. The test sits at the root of `src/apps/` instead of next to the app.
- **Why it matters:** Readers expect the registry to be data. Logic there is surprising and couples it to the OS store.
- **Fix:** Move `imageViewerSize` and its constants to `apps/imageviewer/openSize.ts` (with its test). Export the chrome sizes once from `store/windows.ts` (or `os/window/metrics.ts`) and import them in both places.
- **Effort:** S · **Risk:** low

### R13 — Dead code found by knip
- **Status:** **Fixed** in `5b307c5`: placeholder deleted, `sound/index.ts`, 6 exports made file-local, `knip.json` added.
- **Area:** Readability / hygiene · **File:** [src/apps/AppPlaceholder.tsx](../src/apps/AppPlaceholder.tsx) (+ `.module.css`), [src/os/sound/useSound.ts:7](../src/os/sound/useSound.ts#L7), [src/store/windows.ts:62](../src/store/windows.ts#L62), [src/store/windows.ts:78](../src/store/windows.ts#L78), [src/store/os.ts:10](../src/store/os.ts#L10), [src/hooks/useViewport.ts:4](../src/hooks/useViewport.ts#L4), [src/apps/cmd/commands.ts:68](../src/apps/cmd/commands.ts#L68), [src/os/glossary/Term.tsx:24](../src/os/glossary/Term.tsx#L24)
- **What's wrong:** The placeholder from Prompt 1 is never used. The `useSound()` hook is unused: everything calls `playSound` from a file named like a hook. Seven exports are used only inside their own file.
- **Why it matters:** Dead code makes a newcomer wonder what still depends on it.
- **Fix:** Delete AppPlaceholder and its CSS. Drop the `useSound` hook and rename `useSound.ts` → `sound/index.ts` (or import from `player.ts`). Un-export the seven symbols. Add a `knip.json` declaring `src/plain/prerender.tsx` and `scripts/*.mjs` as entries, so the next run is clean.
- **Effort:** S · **Risk:** low

### R14 — Lint covers two React rules, and nothing enforces formatting
- **Status:** **Fixed**: `react/exhaustive-deps` enabled in `8f115db` (no violations found); Prettier (D1) added in `4f14f43`, codebase formatted in `0c6964a`.
- **Area:** Readability · **File:** [.oxlintrc.json:5](../.oxlintrc.json#L5)
- **What's wrong:** Only `rules-of-hooks` and `only-export-components` are enabled; there's no exhaustive-deps check. There's no formatter, so formatting is inconsistent:
  - [ProjectsApp.tsx:139](../src/apps/projects/ProjectsApp.tsx#L139) is one 170-char line while the next button is split across lines.
  - [LoginScreen.tsx:49](../src/os/login/LoginScreen.tsx#L49) has an odd attribute break.
  - The [ProjectsApp.tsx:45](../src/apps/projects/ProjectsApp.tsx#L45) doc comment is unwrapped.
- **Why it matters:** Inconsistent formatting is the first thing a reviewer notices, and missing deps checks are the most common React bug class.
- **Fix:** Enable oxlint's `react/exhaustive-deps` (warn) and fix or annotate what it reports. Choose a formatter per D1.
- **Effort:** S (lint) · **Risk:** low

### R15 — Comments that refer to the build process, or are stale
- **Status:** **Fixed** in `5b307c5`.
- **Area:** Readability · **File:** [src/apps/contact/validate.ts:3](../src/apps/contact/validate.ts#L3), [vite.config.ts:6](../vite.config.ts#L6), [src/os/window/explorer/ExplorerChrome.tsx:5](../src/os/window/explorer/ExplorerChrome.tsx#L5)
- **What's wrong:**
  - "(Prompt 11)" and "Prompt 12 regenerates it" mean nothing outside the playbook.
  - ExplorerChrome says it is "shared by About Me and My Projects", but six apps use it.
- **Why it matters:** A first-time reader can't follow "Prompt 11".
- **Fix:** Change these to "shared with the contact API (`services/contact`)", "placeholder until the final logo" and "shared by every Explorer-style app".
- **Effort:** S · **Risk:** low

### R16 — Minimize/restore animation promised but not built
- **Status:** **Partly fixed** in `8f115db`: the open animation no longer replays on restore. The minimize/restore animation is **deferred** to the polish prompt (D3).
- **Area:** Docs / motion · **File:** [src/os/window/Window.tsx:53](../src/os/window/Window.tsx#L53), [src/styles/tokens.css:53](../src/styles/tokens.css#L53)
- **What's wrong:** CLAUDE.md → Motion specifies "Minimize/restore: 150 ms move toward/from the taskbar button". The window is hidden with `display: none`, and `--dur-minimize` is a dead token. Also, the `open` keyframe re-runs on restore because `display` toggles, so restore plays the *open* animation.
- **Why it matters:** Code and spec disagree, and the restore effect is accidental, not designed.
- **Fix:** See D3.
- **Effort:** M (implement) / S (drop from spec) · **Risk:** med (implement) / low (drop)

### R17 — Menus aren't roving-tabindex: every item is a Tab stop
- **Status:** **Deferred** to after deploy, together with R6 (D8).
- **Area:** Accessibility · **File:** [src/os/window/explorer/ExplorerChrome.tsx:85](../src/os/window/explorer/ExplorerChrome.tsx#L85), [src/os/startmenu/StartMenu.tsx:134](../src/os/startmenu/StartMenu.tsx#L134)
- **What's wrong:** The menu bar uses `role="menubar"`/`menuitem`, but each top item (File, Edit, View, Tools, Help) is a separate Tab stop. ARIA expects one stop with arrow keys inside, which is already implemented. The Start menu has the same issue (~15 Tab stops).
- **Why it matters:** Screen-reader users hear "menubar" and expect the menubar pattern, while keyboard users tab through five greyed menus per window.
- **Fix:** `tabIndex={i === focused ? 0 : -1}` on the menu items, built on the R6 helper. See D8.
- **Effort:** M · **Risk:** med

### R18 — Test gaps on a few important behaviours
- **Status:** **Deferred** to after deploy (D2: Playwright stays the only UI test layer).
- **Area:** Tests · **File:** [e2e/resume-contact.spec.ts:55](../e2e/resume-contact.spec.ts#L55), [e2e/projects.spec.ts:117](../e2e/projects.spec.ts#L117), [e2e/about.spec.ts:97](../e2e/about.spec.ts#L97), [vite.config.ts:91](../vite.config.ts#L91)
- **What's wrong:** Well covered: the window manager (34 tests), cmd (35), the parser, validation, `send`, history, the diagram layout and hash routes. Not covered:
  - Contact's error path (API returns 500 → status "error", form kept) and abort-on-close.
  - The project video pausing on **project switch / close** (only minimize is tested).
  - Term tooltips by keyboard (focus shows, Esc hides) and touch (first tap shows, second opens).
  - Wallpaper fallback when `localStorage` throws.
  - No coverage report. Vitest runs in `node`, so components can't be unit-tested at all.
- **Why it matters:** These are exactly the behaviours CLAUDE.md calls out as rules.
- **Fix:**
  - Add three Playwright cases: Contact with `page.route` returning 500; open project A → project B and assert A's video is gone or paused; Term focus/Esc.
  - Add one unit test for `readWallpaperId` with a throwing storage.
  - Leave the component-test setup to D2.
- **Effort:** M · **Risk:** low

### R19 — ProjectVideo reads `matchMedia` directly
- **Status:** **Fixed** in `8f115db`.
- **Area:** React / consistency · **File:** [src/apps/projects/ProjectVideo.tsx:34](../src/apps/projects/ProjectVideo.tsx#L34)
- **What's wrong:** Everywhere else uses `useReducedMotion()`; this one reads `window.matchMedia` inside an effect.
- **Why it matters:** Readers have to check whether the difference is intentional, and it isn't.
- **Fix:** `const reducedMotion = useReducedMotion()` and `if (reducedMotion) return` in the mount effect, keeping `[]` deps so it still runs once.
- **Effort:** S · **Risk:** low

### R20 — ProjectCard reaches into ProjectPage and computes its badge twice
- **Status:** **Fixed** in `8f115db`: `DraftTag.tsx`; badge computed once.
- **Area:** Structure / React · **File:** [src/apps/projects/ProjectCard.tsx:9](../src/apps/projects/ProjectCard.tsx#L9), [src/apps/projects/ProjectCard.tsx:77](../src/apps/projects/ProjectCard.tsx#L77)
- **What's wrong:** `DraftTag` is exported from `ProjectPage.tsx`, so the card imports the whole page module. `badge(project)` runs twice per render.
- **Why it matters:** It's a small coupling, and the double call is the kind of thing a reviewer comments on.
- **Fix:** Move `DraftTag` to its own `DraftTag.tsx`; `const label = badge(project)` once.
- **Effort:** S · **Risk:** low

### R21 — Three different `className` joining styles
- **Status:** **Fixed** in `8f115db`: `src/os/cx.ts`.
- **Area:** Readability · **File:** [src/os/window/Window.tsx:46](../src/os/window/Window.tsx#L46), [src/os/brand/Wordmark.tsx:15](../src/os/brand/Wordmark.tsx#L15), [src/os/window/explorer/TaskPane.tsx:8](../src/os/window/explorer/TaskPane.tsx#L8), [src/os/richtext/LinkButton.tsx:6](../src/os/richtext/LinkButton.tsx#L6), [src/os/glossary/Term.tsx:92](../src/os/glossary/Term.tsx#L92)
- **What's wrong:** `[...].filter(Boolean).join(" ")`, `cond ? \`${a} ${b}\` : a`, and template strings are all used.
- **Why it matters:** It's a minor inconsistency, and many call sites read the same way once unified.
- **Fix:** A 3-line `cx(...classes)` in `src/os/cx.ts` (no dependency).
- **Effort:** S · **Risk:** low

### R22 — Repo hygiene: untracked tool files and leftover `.gitkeep`s
- **Status:** **Fixed** in `5b307c5`.
- **Area:** Hygiene · **File:** [.gitignore](../.gitignore), `src/plain/.gitkeep`, `src/assets/wallpaper/.gitkeep`
- **What's wrong:**
  - `.codex/` and `AGENTS.md` are untracked and not ignored.
  - `.claude/settings.local.json` isn't covered: `*.local` doesn't match `.local.json`.
  - `.gitkeep` files remain in folders that now have content.
- **Why it matters:** A stray `git add .` could commit local agent settings.
- **Fix:** Add `.claude/settings.local.json` (and `.codex/` if it stays local) to `.gitignore`, delete the two redundant `.gitkeep`s, and decide on `AGENTS.md` per D5.
- **Effort:** S · **Risk:** low

### R23 — CI actions pinned by tag, no dependency updates
- **Status:** **Fixed** in `8f115db`: actions pinned to SHAs, Dependabot weekly and grouped (D10).
- **Area:** Security · **File:** [.github/workflows/ci.yml:20](../.github/workflows/ci.yml#L20) (+30, 46)
- **What's wrong:** `actions/checkout@v7`, `setup-node@v7` and `upload-artifact@v7` are pinned to mutable tags. There's no Dependabot or Renovate. (`permissions: contents: read` is already good.)
- **Why it matters:** A cloud engineer's portfolio repo will be read for supply-chain hygiene, and the deploy job (Prompt 10) will get AWS OIDC rights.
- **Fix:** Pin the three actions to commit SHAs with a `# v7` comment. Add `.github/dependabot.yml` for `npm` and `github-actions` (see D10).
- **Effort:** S · **Risk:** low

---

## Safe to fix now

Low risk, size S, no behaviour change:

**R2, R4, R8, R10, R12, R13, R15, R19, R20, R21, R22, R23**, plus the move-only part of **R3** (relocate `ExternalLink` and add `isExternalHref`, without changing how any link looks).

Suggested order: R13 → R15 → R22 → R12 → R10 → R20 → R19 → R4 → R21 → R3 (move) → R2 → R8 → R23. Run lint, typecheck, unit and e2e after the batch.

## Decisions for Shirish

**D1. Formatter (R14).** No formatter today; adding one is a new dev dependency.
- A. Add Prettier (`printWidth: 120`, no semicolons, to match the current style) and run one formatting-only commit.
- B. Add `oxfmt` (same oxc toolchain as oxlint, smaller, newer).
- C. No formatter; fix the worst lines by hand.
- **Recommend A.** It's the most familiar to reviewers, and the one-time diff is easy to review on its own.

**D2. Component tests (R18).** Vitest runs in `node`, so React components can only be tested through Playwright.
- A. Add `@testing-library/react` + `jsdom` (2 dev deps) for focused component tests (Term, ContactApp, Gallery).
- B. Keep Playwright as the only UI test layer and add the missing e2e cases from R18.
- C. B plus `@vitest/coverage-v8` (1 dev dep) to report coverage of the logic modules.
- **Recommend B now, C later.** Playwright already covers UI behaviour well, so a second UI layer adds dependencies for little gain.

**D3. Minimize/restore animation (R16).** The spec promises it; the code doesn't have it.
- A. Build it: animate `transform` toward the taskbar button's rect over 150 ms, then hide; reverse on restore; skip under reduced motion.
- B. Drop it from CLAUDE.md for v1, delete `--dur-minimize`, and stop the open animation replaying on restore.
- C. Defer it to Prompt 12 (polish) and note that in CLAUDE.md.
- **Recommend C.** It's real polish but not v1-critical. Fix the accidental replay either way.

**D4. How new-tab links look (R3).** Project pages show "↗" plus hidden "opens in new tab" text; About Me, the Start menu and the Glossary show neither.
- A. ↗ and screen-reader text everywhere.
- B. Screen-reader text everywhere; ↗ only in page content (project pages, About body, Glossary), not in menus or the task pane.
- C. Keep as is.
- **Recommend B.** Menus in XP never had arrows, but every user should hear that a new tab opens.

**D5. Process files at the repo root.** `claude-code-prompts.md`, `next.md`, `.claude/commands/next.md`, `docs/progress.md`, `docs/recipe-*.md`, and the untracked `AGENTS.md` and `.codex/`.
- A. Move them to `docs/process/`, and add a short "How this was built" README section saying it was built with AI coding agents from a written spec.
- B. Keep them at the root as they are.
- C. Remove them from the public repo (keep them locally, gitignored).
- **Recommend A.** It's honest, it shows a spec-driven workflow (a plus for many hiring managers), and it cleans up the root.

**D6. Shape of the shared Explorer pieces (R5).**
- A. One `<ExplorerWindow menus toolbar address taskPane status>` layout component used by every Explorer app.
- B. Small building blocks (`useTaskBoxes`, `FilterList`, `EmptyState`, `GreyedHistoryButtons`, `withCloseMenu`), with each app keeping its own layout JSX.
- **Recommend B.** Projects (an IE window) and Contact (Outlook) don't fit one layout, and B keeps each app readable top to bottom.

**D7. Typed window args (R11).**
- A. `AppArgsMap` keyed by app id; `open` and `AppProps` become generic.
- B. Keep `Record<string, string>` and document the keys per app in the registry.
- **Recommend A.** It's a contained change, and it turns the registry into a compile-checked contract.

**D8. Menu keyboard model (R17).**
- A. Full ARIA menubar/menu pattern with roving tabindex (one Tab stop per menu bar or Start menu).
- B. Drop the `menubar`/`menuitem` roles and treat them as plain buttons in a toolbar.
- C. Keep as is.
- **Recommend A**, done together with R6, since the arrow-key handling already exists.

**D9. Split the initial bundle by viewport.** `Root.tsx` imports both PlainSite and the OS eagerly, so wide screens download PlainSite and narrow screens download the OS.
- A. `lazy()` both behind the viewport check.
- B. Leave as is: 124 KB of 200 KB, and the prerendered HTML already covers first paint.
- **Recommend B** for now. Revisit if the budget gets tight after the final assets land.

**D10. Dependency updates (R23).**
- A. Dependabot for npm + GitHub Actions, weekly, grouped.
- B. Renovate (more control, more config).
- C. Manual `npm outdated` before each release.
- **Recommend A.** It's built in and needs one small file.

## Leave as is

- **Non-null assertions in `diagram/layout.ts`** (lines 148–199). They're Map and array lookups over ids built from the same data a few lines earlier, under `noUncheckedIndexedAccess`, and covered by `layout.test.ts`. Guarding each would hurt readability more than it would help.
- **`store/windows.ts` → `apps/registry.ts` import.** The registry only references apps through `React.lazy`, so the shell stays free of app code. The store is injectable (`createWindowsStore(getApp)`) and tested without the registry.
- **Setting state during render** (`seenArgPage` in ProjectsApp, `seenTarget` in Glossary, `seenArg` in Resume). This is React's documented way to adjust state when a prop changes, and it's better than an effect. Each case is already commented.
- **Every `Term` portals a hidden tooltip into `<body>`.** `aria-describedby` needs the target in the DOM at all times, and ~40 hidden spans is negligible.
- **Glossary subscribes to the window's `z`** to re-scroll when asked for the same term again. It's unusual, but it's commented and it avoids an extra "request counter" in the store.
- **`useHashRoute` runs on every store change.** `replaceHash` exits early when the hash is unchanged, so it costs a string compare.
- **Module-level state** (`warmup.ts` `fired`, cmd `nextLineId`, the sound cache). It's meant to last per page load, and each one is commented.
- **CmdApp's focus heuristics.** They're dense, but the comment explains every case and `e2e/cmd.spec.ts` covers them.
- **Hard-coded colours inside SVG icon components and `BrandMark`.** Icons are artwork, not theme, and they shouldn't change with tokens.
- **Data files over 200 lines** (`site.ts`, `projects.ts`, `glossary.ts`, generated `wallpapers.ts`) and **`commands.ts` (209)**. They're data and a command table, and they read linearly.
- **`rel="noreferrer"` without `noopener`** in AboutApp. `noreferrer` implies `noopener` in every current browser; R3 makes it consistent anyway.
- **`createRoot` (not `hydrateRoot`) over the prerendered HTML.** On wide screens the OS replaces PlainSite entirely, so hydration would mismatch by design.
- **Inline `<script>`/`<style>` in `index.html`.** They hide the prerendered PlainSite before CSS loads. When CloudFront security headers are added (Prompt 10/12), allow them by hash in the CSP.
- **knip's "unused exported types"** (`Role`, `SkillItem`, `MenuEntry`, …). They describe the public shape of data and chrome modules, so keeping them exported is harmless documentation.
- **knip's "unlisted binaries" `ffmpeg`/`ffprobe`.** They're system tools for an offline script, not npm packages. Document them in the README (R1).

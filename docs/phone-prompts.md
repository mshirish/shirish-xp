# Phone version — prompt playbook

Run in order, one fresh Claude Code session per prompt (`/clear` between). Work on a branch `feat/phone` and merge to main when Prompt 4 is done, so main stays shippable. Each prompt stops at its checkpoints with git commands.

Before Prompt 1: save the phone mockups as `docs/reference/phone-lock.png`, `phone-home.png`, `phone-projects.png`, `phone-project-page.png` and `phone-mail.png`, and put `docs/phone.md` in the repo.

---

## Prompt 1 — Foundation

```
Read CLAUDE.md, then docs/phone.md fully (the phone spec; it wins for anything phone-related). Look at docs/reference/phone-*.png once. Add one line to CLAUDE.md under Structure: "Phone version: see docs/phone.md."

CHECKPOINT A — shared logic (no behaviour change)
Move app logic with no UI into src/features/ (contact validate/send, cmd commands, glossary search/matching, project catalog/filters/warmup, wallpaper store/fallback). Desktop screens import from there. Lint, typecheck, unit tests and the full e2e suite must pass unchanged.

CHECKPOINT B — version switch
src/Root.tsx per docs/phone.md → "Which version": ?view override, coarse pointer + short side < 1024 → phone, ≥ 900 → desktop, else PlainSite. Desktop and Phone are React.lazy. Add the import-boundary rule (phone/ ↔ os/ and desktop apps). Report gzipped initial JS for each path.

CHECKPOINT C — phone tokens and UI kit
src/phone/styles/tokens.css and src/phone/ui/: StatusBar, NavBar, BackButton/NavButton, GroupedList, Cell, SectionHeader, GlossyButton (blue/grey), SearchBar, ActionSheet, AlertView, Popover, Spinner. Accessible per docs/phone.md. Unit-test anything with logic.

CHECKPOINT D — shell
LockScreen (live clock, lock widget, slide to unlock with keyboard fallback, Simple view link), HomeScreen (wallpaper, grid, glass dock, original glossy icons), NavStack (zoom from icon, push/pop slide, Home button, reduced motion), phone store, hash routes (deep link → lock → screen). Registry gets the phone fields; every app opens a placeholder screen titled with its name. GitHub/LinkedIn icons open links.ts URLs.
Add Playwright device projects (iPhone SE, iPhone 15, Pixel 7, iPad Mini) and tests: unlock by drag and keyboard, open each app and go Home, deep link.

Screenshots of lock and home at iPhone 15 size into docs/screens/phone/, compared once against the mockups. Then the commit commands.
```

---

## Prompt 2 — About Me, Résumé, Glossary, Photos, Calculator

```
Read CLAUDE.md and docs/phone.md → Apps. Build the phone screens for About Me, Résumé, Glossary (list, detail, the term Popover used by About Me's skills and marked words), Photos (grid, full-screen viewer, Set as Wallpaper with its own storage key) and Calculator (src/features/calculator/engine.ts with thorough unit tests: decimals, chaining, %, ±, divide by zero, AC/C).

Checkpoint after About + Résumé, and after Glossary + Photos + Calculator. Tests: popover open/close, set wallpaper → reload → still set, calculator keyboard input. One screenshot per app (iPhone 15) into docs/screens/phone/. Commit commands at each checkpoint.
```

---

## Prompt 3 — Projects and Mail

```
Read CLAUDE.md, docs/phone.md → Apps, and look once at docs/reference/phone-projects.png, phone-project-page.png and phone-mail.png.

CHECKPOINT A — Projects
The list (search, Filter action sheet, grouped rows with mini banners) and the project page (tap-to-play video in the banner frame with no autoplay, Live demo / View code buttons, every section in the desktop order as grouped boxes, tech pills with glossary popovers, the diagram in a horizontal scroll box, the swipe gallery). Pause the video on back, Home or leaving the app. Tests: filter, search, open a project, play the video, back pauses it.

CHECKPOINT B — Mail
The compose screen per the spec, using features/contact. Sending state in the nav title, success and error alert views; the signature is not sent. Tests: Send disabled until valid, success (mock), a 500 error keeps the form, honeypot.

Screenshots of the list, the DevPilot page and Mail into docs/screens/phone/. Commit commands at each checkpoint.
```

---

## Prompt 4 — Finish

```
Read CLAUDE.md and docs/phone.md fully, then check the whole phone version against them.

1. Accessibility: run axe on the lock screen, home and every app at iPhone 15 size; fix serious and critical issues. Keyboard-only and screen-reader pass: unlock, open each app, the action sheets, the alerts, back, Home. Focus moves to the nav title on push/pop. Tap targets ≥ 44px. Reduced motion.
2. Performance: report initial gzipped JS for the phone and desktop paths (each ≤ 150 KB), lazy screens and images; no video preloads.
3. Run the full e2e matrix (four device projects + desktop) and fix any flakiness.
4. Docs: README gets a "Phone version" section with a screenshot; update CLAUDE.md's Structure; docs/phone.md is updated where the build differs from the spec, with the reason.
5. Mark the phone as done in docs/process/progress.md.

Screenshots of the full flow (lock → home → Projects → a project → Mail) into docs/screens/phone/. Then the commit commands and the steps to merge feat/phone into main.
```

---

## Prompt 5 — spare

Keep for fixes after you test on your own phone: open the dev server from your phone on the same Wi-Fi (`npm run dev -- --host`, then the Network URL), note what feels off, and give Claude Code a short list.

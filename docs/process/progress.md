# Shirish XP — build progress

| # | Prompt | Branch | Status | Date |
|---|---|---|---|---|
| 1 | Foundation | main | done | 2026-11-27 |
| 2 | Window manager | feat/window-manager | done | 2026-11-27 |
| 3 | Desktop, Start menu and tray | feat/desktop-shell | done | 2026-11-27 |
| 4 | Boot and login | feat/boot-login | done | 2026-11-27 |
| 5 | About Me | feat/about | done | 2026-11-27 |
| 6 | My Projects | feat/projects | done | 2026-11-27 |
| 7 | My Resume and Contact Me | feat/resume-contact | done | 2026-11-27 |
| 8 | Command Prompt | feat/cmd | done | 2026-11-27 |
| 9 | Small screens, SEO, accessibility | feat/plain-seo-a11y | done | 2026-11-27 |
| 9b | My Pictures and desktop backgrounds | feat/pictures | done | 2026-11-28 |
| 9c | Project videos + banners | feat/project-videos | done | 2026-11-29 |
| 9d | Phone version, Shirish OS (docs/phone.md, docs/phone-prompts.md 1–4) | feat/phone | done | 2026-12-05 |
| 10 | AWS hosting | feat/infra | | |
| 11 | Contact backend | feat/contact-api | | |
| 12 | Polish and launch | feat/launch | | |

## Waiting on Shirish
- Review CityFix AI "built" bullets, then remove `draft: true`
- Re-export both resumes without phone number (with mshirish2002@gmail.com), then un-ignore `public/resume/*.pdf` — before Prompt 10
- Pick logo direction and avatar style — before Prompt 12
- Review the app icons and the new Log Off / Shut Down / speaker icons (`src/assets/icons/`, screenshots in `docs/screens/prompt-3/`)
- Decide: desktop icons are 32px per CLAUDE.md → Design tokens; the reference (03-desktop.png) shows them closer to 48px. Keep 32 or switch to 48? (One-line change in `DesktopIcon.tsx`.)
- Replace the four silent placeholder sounds in `src/assets/sounds/` with CC0 files (< 60KB each) and update `CREDITS.md` — before Prompt 12
- Check the Start menu and balloon copy in `src/data/site.ts` (`startMenu`, `balloon`)
- Check the login footer copy in `src/data/site.ts` (`login.footer`): line 1 is now the prompt's "After you log on, the system's yours to explore."; line 2 "Every window holds a piece of my work." is ours. Keep, change or drop line 2.
- Hash links use `history.replaceState`, so the browser Back button leaves the site rather than stepping back through windows. Say if you want Back/Forward to move between windows instead.
- ~~Decide: the minimize/restore animation~~ Decided 2026-12-03 (code review D3): deferred to the polish prompt; see "After deploy".
- Write About Me paragraphs 2–4 in `src/data/site.ts` (`about.paragraphs`, each starts with `[TODO]` and says what it should cover). Paragraph 1 is drafted from `site.bio`; check it.
- Review the four About Me illustrations (cloud, server, graduation cap, rocket) in `src/assets/icons/AboutIllustration.tsx`. They're placeholders; say if you want different subjects or a character style like the reference.
- About Me's Back/Forward are always greyed (it's a single page). Help in the menu bar is greyed too, as in the reference. Say if you want either to do something.
- Review the My Projects page copy in `src/data/site.ts` (`projectsPage`): status texts, filter labels, section names, not-found page.
- Levant Table's three storefront screenshots have no captions (the gallery shows "1 / 3" with no text). Add captions if you want them; I didn't write any because I can't check what each one shows against the code.
- CityFix AI still has `draft: true` (shown as a "Draft" tag in My Projects). CI's draft check will fail this PR until you review its "built" bullets and remove the flag, the same as in earlier PRs.
- The My Projects header shows your name beside a plain accent square, not the BrandMark. Say if you want the BrandMark there instead.
- Decide: the in-page site uses the system sans-serif stack (`system-ui, "Segoe UI", …`), not the old site's Space Grotesk / Inter / JetBrains Mono, because CLAUDE.md lists no web fonts beyond Libre Franklin. Adding those fonts would be a new dependency.
- **Phone number is still in both resume PDFs** (seen while screenshotting Prompt 7). The contact line in `docs/screens/prompt-7/resume-*.png` is blacked out; the PDFs stay git-ignored until you re-export them.
- Check the Resume and Contact Me copy in `src/data/site.ts` (`resumePage`, `contactPage`): status texts, error messages, "Message sent. Thanks, I'll reply by email."
- Contact Me requires From, Subject and Message. Say if Subject should be optional (Prompt 11's Lambda will mirror whatever we pick).
- Contact Me's View menu has one entry ("LinkedIn profile"); Edit, Tools and Help are greyed as in the reference. Ctrl+Enter sends.
- Check the Command Prompt copy in `src/data/site.ts` (`cmd`): help descriptions, `whoami` labels, error messages.
- Command Prompt extras beyond the prompt, say if you'd rather drop them: `open projects <slug>` and `open resume <version>`, `resume <version>`, Shift+Tab cycles back, Esc clears the line. A wrong app, slug or version also plays the error sound (the prompt only named unknown commands).
- The cmd input has no dotted focus ring; the blinking caret shows focus, as in a real console. On an empty line Tab leaves the window (so keyboard users aren't trapped); on a non-empty line it completes.
- **Approve or decline `@axe-core/playwright`** (dev dependency). Prompt 9 asks for an axe audit, but CLAUDE.md says to ask before adding dependencies and the install was blocked. `e2e/a11y.spec.ts` is a hand-written subset of axe's serious/critical rules for now; say yes and I'll swap axe in.
- Decide: XP-palette text on gradients is below 4.5:1 outside windows: login text on `--login-bg` (~3.9:1), clock on the tray (~3:1), taskbar button labels (~4.3:1), Start label (~3.4:1), Start menu footer (~3.9:1), inactive title bars (exempt as inactive UI). Inside windows everything checked passes. Keep for XP fidelity, or darken?
- Start menu item subtitles went from XP's `#808080` (3.95:1) to `#6E6E6E` (5.0:1); the Explorer "Address" label from `#6B6A60` to `#5F5E55`. Check they still look right.
- Check the PlainSite copy in `src/data/site.ts` (`plain`). PlainSite shows hero, projects, experience, education, certifications, contact and resume as listed; no skills section. Say if you want skills there too.
- PlainSite's resume links point at `public/resume/*.pdf`, so they 404 on a deploy until the PDFs are re-exported and un-ignored.
- `public/og.png` is a placeholder (BrandMark + name on login blue). Set `VITE_SITE_URL` at build time (Prompt 10) so `og:image`, `twitter:image` and the canonical link become absolute; link previews need that.
- `index.html` now has a one-line inline `<script>` (marks JS as on, so the prerender stays hidden on wide screens). A Content-Security-Policy in Prompt 10 needs to allow it (hash or `'unsafe-inline'` for that script).
- Wallpapers 01, 02 and 05 are the Bliss photo or built on it (02 adds the Windows 11 bloom, 05 the Halo ring); 03 looks like a filtered copy of XP's "Autumn" sample. You approved using them (2026-11-28), and CLAUDE.md now records that exception. They're public once deployed; swap them any time by replacing the sources and running `npm run wallpapers`.
- Check the wallpaper titles in `src/data/wallpapers.ts`: Default, Night Bloom (file `02-windows-11`; renamed so the UI never says "Windows"), Autumn, Green Field, Halo.
- Check the My Pictures, Image Viewer and cmd `wallpaper` copy in `src/data/site.ts` (`picturesPage`, `imageViewer`, `cmd.wallpaper`).
- Green Field's source is 2560×1440, so its "3840" file is 2560 wide (not upscaled). A 3840 source would look sharper on 4K screens.
- My Pictures' View menu is greyed (Thumbnails is the only view) and there's no slide show, as the prompt said.
- **Levant video: verify AWS lines + remove Stripe 'Save my information' frame, then `npm run videos`.** The shipped cut shows the ticked Link box with the Mobile number field (~15.5 s) and AWS card lines the stack doesn't back (see `docs/process/video-recipe.md` §10). Before Prompt 10's first deploy.
- Check the new video notes and descriptions in `src/data/projects.ts` (Levant: "Recorded on a local copy with placeholder store data and Stripe test mode."; DevPilot: "Recorded on a local copy indexing a small demo repository; the answer is real."). CityFix's is the one you gave; CartTweak's is unchanged.
- Check the CityFix copy changes (subtitle, summary, How it works "Score" and "Act", case-study overview). CityFix keeps `draft: true`, so CI still blocks merging.
- The CityFix logo on its banner leaves out the source logo's yellow AI sparkle (the prompt said pin + skyline). Say if you want the sparkle back.
- Sound control: the project video uses the browser's controls. Chromium and Safari show a volume button only when the file has audio (CartTweak); Firefox shows a greyed one on silent clips.

## After deploy

Deferred from the code review (`docs/code-review.md`, applied 2026-12-03). None of these blocks the first deploy.

- **R5: shared Explorer pieces** (D6). Small building blocks in `src/os/window/explorer/`: `useTaskBoxes(ids)`, `<FilterList>` (Projects and Glossary), `<EmptyState>` ("Show all"), `<GreyedHistoryButtons>`, `withCloseMenu()`. Each app keeps its own layout.
- **R6 + R17: one keyboard helper + roving tabindex** (D8). One tested `nextIndex`/`focusInList` helper replacing the six arrow-key implementations (Desktop, Start menu, ContextMenu, MenuBar, My Pictures, CloudTabs), then the ARIA menubar pattern: one Tab stop per menu bar and Start menu.
- **R7: colour tokens.** Use `--window-bg` and `--select` where their hex values are written out, then add tokens for the repeats (`#ACA899` bevel, `#0A246A` heading, `#7F9DB9` input border, …). Check visually against the e2e screenshots.
- **R9: split large files.** `ExplorerChrome.tsx` into MenuBar/Toolbar/AddressBar/StatusBar (keep an index re-export), `useContactForm()` out of ContactApp, `<Timeline>` and a shared rich-text link renderer out of AboutApp, `useStartMenuKeys()` (with R6), and `ProjectPage.module.css` split per component.
- **R16: minimize/restore animation** (D3, polish prompt). 150ms `transform` toward the taskbar button and back, skipped under reduced motion. The open-animation replay is already fixed.
- **R18: missing e2e tests** (D2, Playwright only):
  - Contact Me with the API returning 500 (`page.route`): status shows the error, the form keeps its text.
  - Project video on project switch: open project A, then B; A's video is gone or paused.
  - Term tooltip by keyboard: focus shows it, Esc hides it.
  - A unit test for `readWallpaperId` when `localStorage` throws (falls back to the default).
- Record the Shirish XP tour video (30 s, docs/process/video-recipe.md): boot → login → desktop → open My Projects → a project → Glossary tooltip → Command Prompt `define terraform` → end card.

## Notes for later prompts
- Explorer chrome for Prompt 6: `src/os/window/explorer/ExplorerChrome.tsx` has `MenuBar` (keyboard-navigable dropdowns), `Toolbar`/`ToolbarButton`/`ToolbarSeparator`, `AddressBar` (read-only input; pass `onGo` to enable Go) and `StatusBar`. `NavArrowIcon` draws Back/Forward with a `disabled` look.
- `SkillItem.colorOnLight` is the icon color for light OS surfaces (task panes); fall back to `color`.
- Hash routing is in `src/hooks/hashRoute.ts` (pure, tested) + `useHashRoute.ts` (used by `Desktop`). The hash mirrors the active window's `appId` + `args.slug`, so Prompt 6 only needs `open("projects", { slug })` when navigating inside My Projects to keep `#/projects/<slug>` in sync.
- My Projects (Prompt 6): `open("projects", { slug })` from anywhere (for example cmd `open projects devpilot` in Prompt 8) adds that page to the window's own Back/Forward history. Pure logic is in `src/apps/projects/history.ts` and `catalog.ts`.
- Contact API contract (Prompt 11): `POST` JSON `{ email, subject, message, website }` (`website` is the honeypot; the client never sends when it's filled). Limits in `src/features/contact/validate.ts` → `LIMITS` (subject 150, message 5000, email 254). Any non-2xx is shown as a send error; the client doesn't read the response body.
- **Contact API URL at deploy (Prompt 10, required):** the contact mock now works only in development (`import.meta.env.DEV`). A production build without `VITE_CONTACT_API_URL` shows "The contact form isn't available right now. Email me at …" with a mailto link, and Send stays disabled, on the desktop and the phone. CI has no deploy job yet, so there's nothing to check today. When Prompt 10 adds it, add a step before `npm run build` in the deploy job that fails without the URL, e.g. `test -n "$VITE_CONTACT_API_URL" || { echo "::error::VITE_CONTACT_API_URL is not set"; exit 1; }`, with the URL set from a repository variable in that job's `env`. The e2e build (`npm run build:e2e`) uses a stand-in on the reserved `.invalid` domain that the tests answer; it's never deployed (it builds into `dist-e2e/`).
- My Resume accepts `open("resume", { version: "full-stack" })` (for cmd `resume` in Prompt 8). It HEAD-checks the PDF and shows a "not available" message when the response isn't `application/pdf`, so a deploy without the PDFs degrades cleanly.
- Shared chrome gained `ToolbarLink` (a real `<a>` styled as a toolbar button) and `StatusBar`'s `aside` panel. The status bar is now 24px; at 22px its text was clipped in every Explorer-style window.
- Windows set `body[data-window-drag]` while dragging/resizing so iframes don't swallow the pointer, and a click into an iframe focuses its window.
- Vitest on Windows: run from an upper-case `C:\...` path. From a lower-case `c:\...` cwd every suite fails with "Vitest failed to find the runner" (two copies of the module load because of drive-letter casing).
- Command Prompt (Prompt 8): commands are a table in `src/apps/cmd/commands.ts` (pure; side effects go through `CmdContext.open/exit`), history and Tab completion in `lineEditor.ts`. The output is a `role="log"` region named "Command Prompt output"; the input is a textbox named "Command".
- Build is three steps (`package.json` → `build`): client build, SSR build of `src/plain/prerender.tsx` into `dist-ssr/`, then `scripts/prerender.mjs` puts PlainSite's HTML inside `#root` and deletes `dist-ssr/`. Initial JS after Prompt 9: 110 KB gzipped (budget 200 KB).
- `src/Root.tsx` picks PlainSite (< 900px, `hooks/useViewport.ts`) or the OS. Once the OS starts it stays mounted (hidden) when the window narrows. `html[data-os]` locks page scrolling only while the OS shows.
- Wallpapers: `npm run wallpapers` (sharp) regenerates the `.webp` files from the git-ignored `src/assets/wallpaper/NN-<id>.*` sources. State is `wallpaperId` / `setWallpaper` in `store/os.ts`; the desktop layer exposes `data-wallpaper-id` for tests.
- Shared Explorer pieces now include `TaskPane`/`TaskBox` (moved from About Me) and `ContextMenu` in `src/os/window/explorer/`. Apps can set `windowTitle(args)` in the registry for a dynamic title bar and taskbar label.
- Project videos: sources in git-ignored `video-src/<slug>/brag.mp4`; `npm run videos` re-encodes all of them. Banner data is `banner` in `projects.ts`, drawn by `apps/projects/banner/ProjectBanner.tsx` (sizes are px at 480px wide, scaled by `--u`). Fonts load from `apps/projects/banner/fonts.ts` (own chunk; PlainSite imports it on demand).

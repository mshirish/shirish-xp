# Shirish XP — build progress

| # | Prompt | Branch | Status | Date |
|---|---|---|---|---|
| 1 | Foundation | main | done | 2026-11-27 |
| 2 | Window manager | feat/window-manager | done | 2026-11-27 |
| 3 | Desktop, Start menu and tray | feat/desktop-shell | done | 2026-11-27 |
| 4 | Boot and login | feat/boot-login | done | 2026-11-27 |
| 5 | About Me | feat/about | | |
| 6 | My Projects | feat/projects | | |
| 7 | My Resume and Contact Me | feat/resume-contact | | |
| 8 | Command Prompt | feat/cmd | | |
| 9 | Small screens, SEO, accessibility | feat/plain-seo-a11y | | |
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
- Decide: the minimize/restore animation (150ms toward the taskbar button, CLAUDE.md → Motion) isn't built yet; Prompt 2 only asked for the open animation. Still not built after Prompt 3; say if you want it, and when.

## Notes for later prompts
- Hash routing is in `src/hooks/hashRoute.ts` (pure, tested) + `useHashRoute.ts` (used by `Desktop`). The hash mirrors the active window's `appId` + `args.slug`, so Prompt 6 only needs `open("projects", { slug })` when navigating inside My Projects to keep `#/projects/<slug>` in sync.
- Vitest on Windows: run from an upper-case `C:\...` path. From a lower-case `c:\...` cwd every suite fails with "Vitest failed to find the runner" (two copies of the module load because of drive-letter casing).

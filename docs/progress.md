# Shirish XP — build progress

| # | Prompt | Branch | Status | Date |
|---|---|---|---|---|
| 1 | Foundation | main | done | 2026-11-27 |
| 2 | Window manager | feat/window-manager | done | 2026-11-27 |
| 3 | Desktop, Start menu and tray | feat/desktop-shell | done | 2026-11-27 |
| 4 | Boot and login | feat/boot-login | | |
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
- Decide: the minimize/restore animation (150ms toward the taskbar button, CLAUDE.md → Motion) isn't built yet; Prompt 2 only asked for the open animation. Still not built after Prompt 3; say if you want it, and when.

## Notes for later prompts
- Prompt 4: opening/focusing a window should update the hash (`useHashRoute`); the window store has no hash logic yet.

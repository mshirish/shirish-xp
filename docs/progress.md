# Shirish XP — build progress

| # | Prompt | Branch | Status | Date |
|---|---|---|---|---|
| 1 | Foundation | main | done | 2026-11-27 |
| 2 | Window manager | feat/window-manager | done | 2026-11-27 |
| 3 | Desktop, Start menu and tray | feat/desktop-shell | | |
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
- Review the five app icons (`src/assets/icons/`, screenshots in `docs/screens/prompt-2/`) — redraw any you don't like before Prompt 3 puts them on the desktop
- Decide: the minimize/restore animation (150ms toward the taskbar button, CLAUDE.md → Motion) isn't built yet; Prompt 2 only asked for the open animation. Suggest adding it in Prompt 3 once taskbar button positions are final.

## Notes for later prompts
- Prompt 3: remove `src/os/desktop/DevPanel.tsx`; the e2e smoke test clicks its Log Off / Shut Down buttons, so switch it to the Start menu at the same time.
- Prompt 4: opening/focusing a window should update the hash (`useHashRoute`); the window store has no hash logic yet.

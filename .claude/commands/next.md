---
description: Run the next prompt from the Shirish XP playbook, self-review, and stop at a commit point
argument-hint: "[prompt number to force, optional]"
---

You are running the Shirish XP build playbook one step at a time.

1. Read `CLAUDE.md` fully, then `docs/process/claude-code-prompts.md`, then `docs/process/progress.md` (create it from the template below if it doesn't exist; mark Prompt 1 done).
2. Pick the prompt to run: `$ARGUMENTS` if given, otherwise the first prompt in `docs/process/progress.md` not marked done. Tell me in one line which prompt you're starting.
3. **Before starting, check for blockers.** If the prompt needs something only I can provide (AWS credentials or console steps, `terraform apply`, SES verification, GitHub repo variables, final logo / avatar / wallpaper / sound files, content I must confirm), stop now and list exactly what you need from me. Do any part that doesn't depend on it only if I say so.
4. Run the prompt exactly as written, following CLAUDE.md. If the prompt and CLAUDE.md disagree, CLAUDE.md wins; note the conflict.
5. Self-review before you say it's done:
   - lint, typecheck, unit tests, build, and the Playwright e2e tests all pass
   - screenshot the new UI with Playwright, compare it against the matching images in `docs/reference/`, and fix visible differences (sizes, spacing, gradients, fonts)
   - save the final screenshots to `docs/screens/prompt-<N>/`
6. Update `docs/process/progress.md`: mark the prompt done with today's date, and add anything I need to decide, review or do by hand under "Waiting on Shirish".
7. Stop. Don't start the next prompt. Finish with:
   - a short summary (what was built, anything that differs from the prompt and why)
   - what I should look at in the browser (URL and clicks)
   - **"Good point to commit"** and the Windows cmd block per CLAUDE.md → Git (add, commit with a conventional message, push the feature branch), plus the PR steps and the commands to update `main` and create the next prompt's branch
   - a reminder to run `/clear` before the next `/next`

Never run git commands that change history or the remote. Never run `terraform apply`, AWS CLI commands that create or change resources, or anything that costs money.

## Template for docs/process/progress.md

```
# Shirish XP — build progress

| # | Prompt | Branch | Status | Date |
|---|---|---|---|---|
| 1 | Foundation | main | done | |
| 2 | Window manager | feat/window-manager | | |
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
```

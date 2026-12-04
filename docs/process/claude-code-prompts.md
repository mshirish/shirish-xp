# Claude Code Prompt Playbook — Shirish XP

Run these in order, one per session. Start each in a fresh Claude Code session from the repo root on a new branch. Review in the browser and merge before moving on. `CLAUDE.md` must be in the repo root before Prompt 1.

---

## Before Prompt 1 (by hand, ~15 min)

1. Create an empty repo `shirish-xp` next to your old one, so `../Portfolio` exists:
   ```
   ~/code/Portfolio      ← old site (data + assets come from here)
   ~/code/shirish-xp     ← new repo
   ```
2. Put `CLAUDE.md` and this file in the root of `shirish-xp`.
3. Save the 8 inspiration screenshots in `docs/reference/` (names like `01-boot.png`, `02-login.png`, `03-desktop.png`, `04-start-menu.png`, `05-projects.png`, `06-about.png`, `07-contact.png`, `08-contact-closeup.png`).
4. Put **web versions** of your resumes (no phone number) in `public/resume/`:
   `shirish-maharjan-cloud-software-engineer.pdf` and `shirish-maharjan-software-engineer.pdf`.
5. Give Claude Code eyes, so it can screenshot and fix its own UI:
   ```
   claude mcp add playwright -- npx @playwright/mcp@latest
   ```
6. `echo 24 > .nvmrc`, `git init`, first commit.

---

## Prompt 1 — Foundation

> Read CLAUDE.md fully before writing any code. It is the source of truth. Also look at every image in docs/reference/.
>
> Scaffold Shirish XP: Vite + React 19 + TypeScript (strict), CSS Modules, Zustand, react-rnd, Vitest, Playwright, oxlint, Node 24. Use exactly the structure in CLAUDE.md → Structure.
>
> 1. `src/styles/tokens.css` with every token from CLAUDE.md → Design tokens, and `global.css` (reset, full-viewport app, no page scroll, UI font stack, 13px base, XP dotted focus ring).
> 2. Port content from `../Portfolio`: copy `src/data/*` and `src/assets/projects` + `src/assets/certifications`. Then apply these corrections (CLAUDE.md → Data has the rules):
>    - Add `categories` to the Project interface and fill it per CLAUDE.md → Data.
>    - `site.ts`: role and tagline → "Cloud & Backend Engineer". Keep the rest.
>    - `experience.ts`: Clover Tech Nepal → DevOps Intern, Apr 2023 – Jul 2023, summary: "Containerized six .NET Core services and deployed them to Amazon EKS through GitHub Actions, cutting deployment time from about an hour to 15 minutes; configured Kubernetes autoscaling and CloudWatch monitoring for peak traffic."
>    - `education.ts`: bachelor's school → "Islington College (London Metropolitan University)", href https://islington.edu.np.
>    - `skills.ts`: add Kubernetes, GitHub Actions, Linux and Bash (react-icons, contrast comments like the existing entries).
>    - Add the CityFix AI project from Appendix B of claude-code-prompts.md, third in the list. For its media, clone https://github.com/adnannazirahmed/CityFixAI into a temp folder, convert `.github/assets/cityfix-demo.gif` to `src/assets/projects/cityfix/demo.mp4` (`ffmpeg -i cityfix-demo.gif -movflags faststart -pix_fmt yuv420p -c:v libx264 -crf 26 demo.mp4`) and grab the first frame as `poster.webp`. Keep `draft: true` on it; I'll remove it after reviewing.
> 3. `App.tsx` phase machine (`boot | login | desktop | shutdown`) in `src/store/os.ts`, with simple stub screens for each phase so I can click through.
> 4. `src/os/brand/BrandMark.tsx` (placeholder: a glossy blue rounded square with a white "S", size prop) and `Wordmark.tsx` ("Shirish" in Libre Franklin 900 italic + orange superscript "xp" + optional subtitle prop), with @fontsource/libre-franklin.
> 5. A placeholder wallpaper as an SVG component: blue sky gradient, soft clouds, one rolling green hill. The real image replaces it later.
> 6. Scripts: dev, build (typecheck + build), preview, lint, test, e2e. GitHub Actions CI on PRs and main: lint, typecheck, test, build, plus the draft-project guard from the old repo's CI.
>
> Don't build windows, the taskbar or apps yet. When done, run the dev server, screenshot each phase with Playwright, and summarise the structure.

---

## Prompt 2 — Window manager

> Read CLAUDE.md → App registry, Window manager, Design tokens and Motion. Look at docs/reference/ for window chrome.
>
> 1. `src/apps/registry.ts` with the five v1 apps. Each app is a React.lazy stub for now that shows its name. Draw five 16/32/48px SVG icons in `src/assets/icons/` (original, glossy, light from the top-left: an info/person icon for About Me, a blue globe with an orbit ring for My Projects (no letter "e", nothing resembling Internet Explorer's logo), a PDF document for My Resume, an envelope with an arrow for Contact Me, a black prompt window for Command Prompt).
> 2. `src/store/windows.ts` implementing every rule in CLAUDE.md → Window manager, with Vitest tests for open (singleton + cascade + clamping), focus/z-order, minimize/restore, maximize/restore, close (focus handoff).
> 3. `Window` chrome: 30px Luna title bar (active/inactive gradients), 16px icon, title, minimize/maximize/close buttons (21×21, glossy, red close), 3px frame, beige body, drag by title bar with react-rnd, resize from edges, double-click title to maximize, open animation per Motion.
> 4. `Taskbar`: 30px Luna taskbar, green Start button (BrandMark at 18px + italic "start"), a button per open window (pressed look when active), tray with a clock (h:mm AM/PM) on the right. Taskbar click rules from CLAUDE.md.
> 5. A temporary dev-only panel to open each app so I can test.
>
> Accessibility per CLAUDE.md. Screenshot with Playwright: 3 overlapping windows, one minimized, one maximized. Compare against docs/reference/ and fix differences in chrome before finishing.

---

## Prompt 3 — Desktop, Start menu and tray

> Read CLAUDE.md → Flow (steps 3–5), Sound, Design tokens. Look at docs/reference/03-desktop.png and 04-start-menu.png.
>
> 1. Desktop icons from the registry in a left column: select on click, open on double-click, Enter/tap opens, click on empty desktop clears selection, white labels with text shadow, XP selection look.
> 2. Start menu exactly as CLAUDE.md → Flow step 5: header (avatar placeholder + "Shirish Maharjan"), two columns, All Programs flyout, Log Off and Shut Down footer, keyboard navigation, Esc / outside click closes. GitHub, LinkedIn and Email come from `links.ts`.
> 3. Tray: speaker icon (mute toggle), clock, and the welcome balloon (once per session, link opens About Me).
> 4. Shutdown screen with "It is now safe to close this tab." and Restart.
> 5. Sound system per CLAUDE.md → Sound with silent placeholder files and `CREDITS.md`. I'll add real CC0 sounds later.
>
> Remove the dev panel from Prompt 2. Screenshot desktop, open Start menu and the All Programs flyout; compare with the references and fix spacing before finishing.

---

## Prompt 4 — Boot and login

> Read CLAUDE.md → Flow steps 1, 2 and 6. Look at docs/reference/01-boot.png and 02-login.png.
>
> Build the boot screen (BrandMark + Wordmark with "Cloud & Backend Engineer" subtitle, marquee progress bar, ~1.5s, skip on click/key, skipped under reduced motion) and the login screen (dark blue bars, centre band, divider, left side brand + "To begin, click on Shirish Maharjan to log in", right side user tile with avatar placeholder, name and role, footer hint "After you log on, the system's yours to explore."). Clicking the tile shows "Welcome", plays the startup sound, then the desktop.
>
> Then implement hash deep links (`useHashRoute`) per Flow step 6, with a Playwright e2e test: load `#/projects`, log in, expect the My Projects window focused.
>
> Match the references' proportions at 1440×900 and 1920×1080. Screenshot both screens at both sizes.

---

## Prompt 5 — About Me

> Read CLAUDE.md → Apps → About Me. Look at docs/reference/06-about.png.
>
> Build the About Me window (default 1000×720): Explorer-style toolbar (Back, Forward, My Projects, My Resume — the last two open those apps), address bar, collapsible left task pane (Social Links, Skills, Certifications with the AWS badge and credential link), and the blue main area with bio paragraphs, then Experience and Education timelines. Everything from `src/data` — add an `about` field to `site.ts` with 3–4 paragraphs and leave `[TODO]` placeholders where I'll write them. Small decorative icons beside each paragraph can be our own SVG icons for now.
>
> Screenshot it and compare with the reference before finishing.

---

## Prompt 6 — My Projects

> Read CLAUDE.md → Apps → My Projects and Performance. Look at docs/reference/05-projects.png. Also read `../Portfolio/src/components/ProjectModal.tsx`, `ArchitectureDiagram.tsx` and `CloudTabs.tsx` — port their logic and content structure, restyled for the dark in-browser page.
>
> 1. IE-style chrome: menu bar, toolbar (Back, Forward, Home), address bar (`https://shirish.xp/projects` → `/projects/<slug>`), status bar ("Select a project to view"). In-window history so Back/Forward work.
> 2. Home page: dark site header (name, search box filtering by name/tech, GitHub + LinkedIn icons), left filter list (All, Cloud, Backend, AI, Hackathon), 2-column card grid: thumbnail with "N images" / "1 video" badge, title, category line, highlight if present.
> 3. Project page with every field the data has, in this order: media (gallery with arrows and captions, or video with poster and `preload="none"`), name, subtitle, highlight, tech chips, Live demo / Repo / extra links, demo note and wake note, How it works, case study (overview, what I built), architecture diagram with tabs, decisions, credits, limitations. Fire `warmupUrl` once per session on first view.
> 4. Deep links `#/projects/<slug>` open the window on that project.
>
> Lazy-load images. Screenshot the home page and each project page.

---

## Prompt 7 — My Resume and Contact Me (frontend)

> Read CLAUDE.md → Apps → My Resume and Contact Me. Look at docs/reference/07-contact.png and 08-contact-closeup.png.
>
> 1. My Resume: viewer window with a version picker (Software Engineer default, Full Stack), Download and Open in new tab buttons, PDF embedded from `public/resume/`.
> 2. Contact Me: Outlook-Express compose window matching the reference — menu bar, toolbar (Send Message, New Message, cut/copy/paste disabled-look, LinkedIn), To / From / Subject fields, message area, status bar. Validation, honeypot, length limits, mock sender in dev, real POST to `VITE_CONTACT_API_URL` when set. Show "Message sent" in the status bar and clear the form; play the error sound on failure.
>
> Vitest tests for validation. Screenshot both windows.

---

## Prompt 8 — Command Prompt

> Read CLAUDE.md → Apps → Command Prompt.
>
> Build the cmd window (default 680×420) with the banner, prompt, commands table and behaviours exactly as specified: `help` (lists commands with one-line descriptions), `whoami` (name, role, location, status from `site.ts`), `projects` (lists name + slug, with a hint to type `open projects`), `open <app>` (any registry id), `resume`, `contact`, `ver`, `cls`, `exit`. History with Up/Down, Tab completion of app ids, the "not recognized" message plus error sound for unknown commands. Unit-test every command.

---

## Prompt 9 — Small screens, SEO and accessibility pass

> Read CLAUDE.md → Small screens, SEO, accessibility and Performance.
>
> 1. `PlainSite`: one semantic column from `src/data`, with the "best on a desktop browser" banner, shown below 900px wide.
> 2. Build-time prerender of PlainSite into index.html, hidden once the app mounts on a wide screen. Meta, Open Graph and Twitter tags from `site.ts` (OG image placeholder at `public/og.png`).
> 3. Accessibility audit with Playwright + axe on login, desktop with every app open, and PlainSite. Fix everything serious or critical. Check keyboard-only: open each app from the desktop and the Start menu, move between windows, close them.
> 4. Bundle check: report initial JS gzipped size and fix anything over 200KB.

---

## Prompt 9b — My Pictures and desktop backgrounds

> Read CLAUDE.md fully first. Before writing code: add this prompt here and a row to docs/process/progress.md; update CLAUDE.md (registry ids "pictures" and "imageviewer", My Pictures and Image Viewer under Apps, My Pictures in the Start menu right column above About Me, the wallpaper rules under Performance). `sharp` is approved as a dev dependency for the image script.
>
> Source images are numbered `NN-<id>.jpg|png` (first = default). They live in `src/assets/wallpaper/` and are git-ignored (the prompt first said `wallpapers-src/`; Shirish kept them where they were).
>
> 1. Image pipeline: `scripts/wallpapers.mjs` (sharp) → `<id>-1920.webp` (≤ 400 KB), `<id>-3840.webp` (≤ 900 KB) and `<id>-thumb.webp` (480px, ≤ 40 KB). Commit only the outputs. npm script `wallpapers`.
> 2. Data: `src/data/wallpapers.ts`: id, title, width, height, credit (optional), the three imports. Default = first entry.
> 3. State: `wallpaperId` in `src/store/os.ts` with `setWallpaper(id)`, persisted in localStorage inside try/catch; an unknown or missing id falls back to the default. The desktop uses CSS `image-set()` with 1920/3840, cover, centred. 300 ms crossfade (instant under reduced motion). Preload only the current wallpaper.
> 4. My Pictures (id "pictures", singleton, desktop icon, our own SVG: yellow folder with a photo): Explorer layout like About Me (Back, Forward, address "My Pictures", status bar); task pane "Picture Tasks" (Set as desktop background, disabled until a picture is selected; no slide show) and "Details" (title, dimensions, credit); Thumbnails view, 160px thumbnails in a white frame with the title below, "Current" badge. Click selects, double-click or Enter opens the Image Viewer, right-click or Shift+F10 opens a context menu (Open, Set as Desktop Background). After setting: status "Desktop background changed" and the badge moves.
> 5. Image Viewer (id "imageviewer", not on desktop, args `{ wallpaperId }`): picture fitted on light grey, bottom toolbar Previous, Next, Set as Desktop Background; window title "<title> - Image Viewer"; arrow keys previous/next.
> 6. Command Prompt: `wallpaper` (numbers and titles, marks the current one) and `wallpaper <number>`. Update help. Unit tests.
> 7. Deep link `#/pictures`.
> 8. Tests: Vitest for setWallpaper, persistence and fallback. Playwright: open My Pictures, set the 3rd picture via right-click, reload, log in, expect the 3rd as the background.
>
> Accessibility per CLAUDE.md. Screenshots in `docs/screens/prompt-9b/`.

---

## Prompt 9c — Project videos + banners

> Read CLAUDE.md. Sources: `video-src/<slug>/brag.mp4` for levant-table, devpilot, cityfix-ai; copy CartTweak's old `brag.mp4` into `video-src/carttweak/`. No poster images: the banner is the poster.
>
> 0. CityFix copy (`docs/process/video-notes/cityfix.md` is the truth): the app doesn't sort by priority, and the dashboard blends AI and rule-based scores. Subtitle "Residents report city problems with a photo; staff see AI-scored priorities"; remove every "ranked by priority" claim; describe scoring as it really works. Video note "Demo mode: a saved GPT-4o result, no live AI calls." Keep `draft: true`.
> 1. `scripts/videos.mjs` + npm `videos` (ffmpeg): `src/assets/projects/<slug>/video.mp4`, 1280×720, H.264 CRF 26, +faststart, ≤ 6 MB per 30 s; AAC 128k only if the source has audio. Git-ignore `video-src/`. Delete the old CartTweak `brag.mp4` and `poster.webp`.
> 2. `ProjectBanner` drawn in code, 16:9, radius 12px, centred: logo + name (~44px), optional accent rule, one line (17px), from a `banner` field per project (colours, fonts and lines as specified for Levant Table, DevPilot, CityFix AI and CartTweak). Fonts via @fontsource, latin only, only those weights, imported only in the projects chunk. Banner is aria-hidden; contrast ≥ 4.5:1.
> 3. Data: each project gets `video { src, description, note, hasAudio }`. Video is the primary media; screenshots stay below as a "Screenshots" gallery (keep Levant's AWS evidence).
> 4. Card: banner + title + category. Badges "1 Video" (+ "N images"), black 65%, white 12px. Hover/focus: video crossfades in, muted, looped; fades back on leave. `preload="none"`. Reduced motion: banner only. PlainSite uses the banner too.
> 5. Project page: banner until the video can play; playsInline, controls, muted autoplay once (none under reduced motion), no loop, banner returns when it ends. Sound control only if `hasAudio`. `preload="metadata"`, only the open project's video loads. Pause on minimize, close or another project.
> 6. e2e: `#/projects/devpilot` → video muted; minimize → paused.
>
> Screenshots of the grid and one project page in `docs/screens/prompt-9c/`.

---

## Prompt 10 — AWS hosting (Terraform + deploy)

> Read CLAUDE.md → Infrastructure and deploy.
>
> In `infra/`: Terraform for a private S3 bucket, CloudFront distribution with Origin Access Control (default root index.html, compression, cache policies: hashed assets 1 year immutable, index.html no-cache), a GitHub OIDC provider + deploy role limited to that bucket and distribution, an AWS Budgets alert at $1/month to my email, and tags `project = shirish-xp`. Remote state bucket bootstrapped in `infra/bootstrap/`. Outputs: CloudFront domain, bucket name, role ARN.
>
> GitHub Actions: on `main`, build → `aws s3 sync dist/` with the right cache headers → invalidate `/index.html`, authenticating via OIDC. Document every manual step (bootstrap, first apply, repo variables) in `infra/README.md`. Don't run `terraform apply` yourself; give me the commands.
>
> My AWS account is on the new **Free plan**, which can't use CloudFront flat-rate plans. Use a standard (pay-as-you-go) distribution, which stays inside the always-free allowance at portfolio traffic. Note in the README that after I upgrade to the Paid plan (before the Free plan's 6 months end) I can attach the flat-rate Free plan.
>
> Final step: Update the shirish-xp project: demoUrl (label it 'You're using it'), architecture views (S3 + CloudFront + GitHub OIDC; contact API on API Gateway + Lambda + SES) with decisions, and confirm every 'What I built' line is true.

---

## Prompt 11 — Contact backend (API Gateway + Lambda + SES)

> Read CLAUDE.md → Infrastructure and deploy → Contact API, and Apps → Contact Me.
>
> 1. `services/contact/handler.py` (Python 3.12): validate JSON (email format, subject ≤ 150, message ≤ 5000, honeypot empty), check Origin against an allow-list env var, send via SES from my verified identity to my verified address with Reply-To set to the visitor, return clear 400/403/429/500 JSON errors, log no message bodies. Pytest tests with SES mocked (moto).
> 2. Terraform in `infra/contact.tf`: Lambda (least-privilege role: `ses:SendEmail` on my identity + logs), HTTP API with a single `POST /contact` route, throttling (burst 5, rate 2/s), CORS for the CloudFront origin and localhost:5173, log retention 14 days. Output the endpoint URL.
> 3. Set `VITE_CONTACT_API_URL` in the deploy workflow from a repo variable.
>
> SES stays in sandbox mode: sender and recipient are my own verified address, which is all a contact form needs. List the manual SES verification steps in `infra/README.md`.
>
> Final step: Update the shirish-xp project: demoUrl (label it 'You're using it'), architecture views (S3 + CloudFront + GitHub OIDC; contact API on API Gateway + Lambda + SES) with decisions, and confirm every 'What I built' line is true.

---

## Prompt 12 — Polish and launch

> Read CLAUDE.md fully again, then go through the deployed site against it and against docs/reference/.
>
> 1. Replace placeholders: BrandMark/Wordmark with the final logo in `src/os/brand/`, avatar, wallpaper (`src/assets/wallpaper/`, WebP/AVIF ≤ 400KB), real CC0 sounds with CREDITS.md, favicon set and OG image generated from the logo.
> 2. Cross-browser check in Chromium, Firefox and WebKit via Playwright at 1280×800, 1440×900 and 1920×1080.
> 3. Lighthouse desktop on the CloudFront URL: performance and accessibility ≥ 90. Fix what's below.
> 4. Write a launch checklist in `docs/launch.md` (domain + ACM later, SES out of sandbox not needed, AWS plan upgrade, budget alert confirmed).

---

## Iteration tips

- One prompt per branch. If a session drifts, stop, commit what's good, and restart with a narrower prompt.
- When something looks off, attach a screenshot and the reference side by side: "Make the title bar match 03-desktop.png: height, gradient, button spacing."
- Ask Claude Code to screenshot with Playwright and self-review before it says it's done.
- Update CLAUDE.md whenever you decide something new (a token, a rule). It's the memory between sessions.
- Small follow-ups are cheaper than big prompts: "Only change the Start menu's right column padding."

---

## Appendix — wallpaper image prompt

For an image generator (your own creation, not the Bliss photo):

> Wide 16:9 photograph-style landscape, early 2000s desktop-wallpaper mood. A single smooth rolling hill of vivid green grass under a deep blue sky with soft white cumulus clouds. The word "SHIRISH" is mown into the grass in huge block letters following the curve of the hill, visible as darker cut grass with natural shadows. A few small yellow wildflowers in the foreground. Bright midday light, high saturation, very clean, no people, no buildings, no text other than SHIRISH. 3840×2160.

---

## Appendix B — CityFix AI project entry

Written from the CityFixAI repo's code (scoring in `src/lib/scoring/priority.ts`, AI in `src/lib/openai/`, schema in `supabase/migrations/001_initial.sql`) and your resume. The README's impact numbers (95% faster, 3× more, 2.4×) are left out because nothing in the code backs them. Fill the two `[CONFIRM]` items, check that "What I built" matches your part, then remove `draft: true`.

```ts
import cityfixVideo from "../assets/projects/cityfix/demo.mp4"
import cityfixPoster from "../assets/projects/cityfix/poster.webp"

{
  slug: "cityfix-ai",
  name: "CityFix AI",
  subtitle: "Residents report city problems with a photo; staff get an AI-scored, priority-ranked queue",
  summary:
    "A civic reporting platform: GPT-4o Vision classifies each photo report and scores its urgency, and city staff work from a dashboard ranked by priority instead of arrival time.",
  highlight: "2nd of 15 teams · Clark IEEE Hackathon 2026",
  categories: ["ai", "hackathon"],
  tech: ["Next.js 14", "TypeScript", "Supabase PostgreSQL", "OpenAI GPT-4o", "Zod", "Leaflet", "Tailwind CSS"],
  backdrop: "#1D4ED8",
  images: [cityfixPoster],
  repoUrl: "https://github.com/adnannazirahmed/CityFixAI",
  // demoUrl: add once hosted
  video: {
    src: cityfixVideo,
    poster: cityfixPoster,
    aspect: "16/9",
    description: "CityFix AI demo: a pothole report, its AI scores, and the city dashboard.",
    note: "Demo mode with sample reports.",
  },
  credits: {
    text: "Built in 24 hours at the Clark IEEE Hackathon, April 2026, with",
    people: [
      { name: "Adnan", href: "https://github.com/adnannazirahmed" },
      { name: "[CONFIRM: full name]", href: "https://github.com/Rjshrestha" },
    ],
  },
  howItWorks: [
    "Report: a resident uploads a photo, pins the location and describes the issue, or reports through a chat in one of 8 languages.",
    "Analyze: GPT-4o Vision classifies the issue from what the photo shows, flags a mismatch with the description, and returns severity, scores and a formal civic summary as JSON validated with Zod.",
    "Score: priority is 60% urgency and 40% impact, with boosts near schools, hospitals and transit stops, for duplicate reports of the same issue within 300 m, for days unresolved, and for accessibility hazards.",
    "Act: staff see reports ranked by priority on a dashboard with a map, duplicate clusters and an equity heatmap of neighborhoods with many unresolved issues.",
  ],
  caseStudy: {
    overview:
      "City issue reporting runs on hotlines and web forms that produce vague, unranked complaints, so staff spend their time triaging instead of fixing. CityFix AI turns a resident's photo into a scored report and gives staff a queue ranked by priority.",
    built: [
      "The multilingual chat intake: residents describe an issue in any of 8 languages; GPT-4o mini asks follow-up questions, maps it to a city category and department with its response-time target, flags emergencies for escalation, and writes a formal English report for staff.",
      "Photo-based assessment: GPT-4o Vision classifies the issue from the image, flags when the photo doesn't match the description, and returns severity, urgency, impact and a confidence score, validated against a Zod schema, with a keyword-based fallback when no API key is set.",
      "Location-aware severity scoring: base urgency and impact per category, scaled by severity, with boosts within 200 m and 500 m of schools, hospitals, bus stops and intersections, capped at 100.",
      "The PostgreSQL schema: reports, duplicate clusters, status history and neighborhood insights, with 0–100 check constraints on every score and indexes for the dashboard's status, priority, category, neighborhood and recency filters.",
    ],
    limitations: [
      "Not hosted yet; the repo runs in a zero-config demo mode with 25 sample reports.",
      "Schools, hospitals and transit stops are hard-coded demo points, not a live city dataset.",
      "Admin access is one shared login with a cookie session.",
    ],
  },
  draft: true, // [CONFIRM] remove after checking "built" reflects your part
},
```

# Phone version — Shirish OS

Source of truth for the phone version. CLAUDE.md still applies (data rules, honesty, accessibility, tests, git), except where this file says otherwise for the phone.
Mockups: `docs/reference/phone-*.png` (lock, home, projects, project page, mail). Match their layout; the values below win if they differ.

## The rule that matters most

**Desktop (Shirish XP) and phone (Shirish OS) are two separate designs.**
- `src/phone/` never imports from `src/os/` or the desktop screens in `src/apps/`, and they never import from `src/phone/`. Enforce it with oxlint `no-restricted-imports` (or a unit test that scans imports if the rule isn't available).
- They share only: `src/data/`, `src/features/` (logic, no UI), `src/hooks/` that have no styling, and the app registry's data.
- The phone has its own tokens (`src/phone/styles/tokens.css`, `--ph-` prefix), its own UI kit and its own icons. No XP colour, font, icon or component ever appears on the phone, and the reverse.
- The feel is classic, skeuomorphic, iOS-6 era: glossy icons, a glass dock, blue-grey nav bars, pinstripes, grouped lists. Everything is original: no Apple logos, icons, wallpapers, names ("iPhone", "iOS") or carrier names. The status bar says "Shirish OS".

## Which version a visitor gets (`src/Root.tsx`)

1. `?view=desktop|phone|plain` in the URL forces a version (for testing and sharing; not persisted).
2. Touch device (`pointer: coarse`) and its shorter screen side is under 1024px → **Phone**. This includes tablets.
3. Otherwise, viewport width ≥ 900px → **Desktop**.
4. Otherwise → **PlainSite** (narrow desktop windows). PlainSite is also still prerendered into index.html for search engines and no-JS visitors.

Desktop and Phone are each `React.lazy`, so a visitor downloads only one shell (this closes code-review D9). Budget: each path ≤ 150 KB gzipped initial JS.

**It stays live** (`useVersion` in `src/hooks/version.ts`). When `(pointer: coarse)` or the viewport size changes (Chrome DevTools device mode, resizing the window, a tablet joining a keyboard), the rule runs again 250 ms after the last change and switches only if the result is another shell: phone ↔ desktop or PlainSite. Desktop ↔ PlainSite is not a switch: `DesktopOrPlain` already follows the width and keeps the desktop session mounted. On a switch:
- the hash route showing at that moment is carried across (Root puts it back after the old shell unmounts, since the desktop clears the hash as it closes its windows);
- the new version starts at its own lock or login screen (the phone always restarts its store; the desktop, switched in mid-visit, starts at login with no windows, not at boot), then opens that route after unlocking or logging in;
- the other shell's chunk loads only then.

`?view=` forces a version and turns switching off.

**Size:** the phone UI is a portrait column, max 430px wide, height 100dvh. On wider screens (tablets, phones held sideways) it's centred on a black background. Nothing rotates or reflows for landscape.

## Structure

```
src/
  Root.tsx                 picks the version (above)
  features/                shared logic, no UI
    contact/ cmd/ glossary/ projects/ wallpapers/ calculator/ resume/ richtext/
  apps/appData.ts          the registry's shared data: ids, window args, and `phoneApps` ({ id, label, place: "dock" | "grid", order })
                           (registry.ts re-exports the ids; the phone's icon and screen per app are in phone/apps/index.ts,
                           so the desktop bundle never carries phone code and the phone never carries XP icons or stores)
  phone/
    PhoneRoot.tsx          the column (<main>), status bar, lock or home, the zooming app layer
    shell/                 LockScreen, LockWidget, SlideToUnlock (+ slider.ts), HomeScreen, Dock, Wallpaper, clock.ts, useNow
    nav/                   NavStack, Screen (nav bar + body, Home or back), navContext, routes.ts, usePhoneHash
    ui/                    StatusBar, NavBar (NavButton, BackButton), GroupedList (Cell, SectionHeader), GlossyButton,
                           SearchBar, ActionSheet, AlertView (useModalDialog), Popover (+ placement.ts), Spinner, Avatar,
                           NewTabLink, device (the column, for popovers)
    content/               RichText (copy with term/project/app links), Term (TermWord, TermPill, TermPopover)
    icons/                 app icons (original glossy SVG components)
    store/phone.ts         locked, the open app, a navigation stack per app, the wallpaper
    styles/                tokens.css, phone.css (global phone styles)
    apps/                  index.ts (icon + lazy screen per app), about/ projects/ resume/ mail/ glossary/ photos/ calculator/
```

Shared with the desktop as data, not UI: `src/assets/projects/logos.tsx` (each project's own logo artwork) and `features/projects/diagramLayout.ts` (the architecture diagram's layout). `src/boundaries.test.ts` enforces the import rule.

GitHub and LinkedIn are home-screen icons that open `links.ts` URLs in a new tab; they aren't apps.

## Tokens (starting values, from the mockups)

| Token | Value |
|---|---|
| `--ph-font` | "Helvetica Neue", Helvetica, Arial, sans-serif |
| `--ph-statusbar` | #6D84A2 (inside apps); rgba(0,0,0,0.55) on lock/home |
| `--ph-navbar` | linear-gradient(180deg,#B3C0D1 0%,#8EA0B8 50%,#7389A6 51%,#6D84A2 100%), bottom border #2D3642 |
| `--ph-navbutton` | linear-gradient(180deg,#8FA3C0,#58719A), border #3B4C66, radius 6px |
| `--ph-pinstripe` | repeating-linear-gradient(90deg,#C5CCD4 0 5px,#CBD2D8 5px 7px) |
| `--ph-group-header` | #4C566C, bold 16px, text-shadow 0 1px 0 #FFFFFF |
| `--ph-cell-border` | #ABABAB, radius 10px; separators #E0E0E0 |
| `--ph-button-blue` | linear-gradient(180deg,#7DB2FA 0%,#3C7FE6 50%,#2A6AD4 51%,#3378E0 100%), border #1E4FA0 |
| `--ph-button-grey` | linear-gradient(180deg,#FFFFFF 0%,#EEEEEE 50%,#E2E2E2 51%,#EBEBEB 100%), border #8A8F96 |
| `--ph-lock-band` | linear-gradient(180deg,rgba(70,70,70,.75) 0%,rgba(20,20,20,.72) 50%,rgba(0,0,0,.75) 51%,rgba(0,0,0,.7) 100%) |
| `--ph-icon` | 62px, radius 14px, gloss overlay on the top half, shadow 0 2px 4px rgba(0,0,0,.55) |

Check text contrast ≥ 4.5:1 on the pinstripes and adjust the values if needed.

As built, four of these are darker for contrast (see `src/phone/styles/tokens.css`): `--ph-statusbar` #5A7194, `--ph-navbar` #A6B4C8 → #647B9B, `--ph-navbutton` #7489AB → #435B88 (border #344766) and `--ph-button-blue` #6AA3F5 → #2A6BD2. Reason: white text on the starting values was under 4.5:1 (3:1 for the large nav title).

## Shell

**Lock screen** (shown on every load, like the desktop login):
- Status bar: signal bars + "Shirish OS", lock icon, battery.
- Clock band: live local time, ~78px light, and the date.
- Lock widget: the profile photo (`ui/Avatar`, 44px), "Shirish Maharjan", role from `site.ts`, "Portfolio".
- `ui/Avatar` is the photo from `src/data/avatar.ts` in a rounded square (radius 12% of its size), a 1px dark edge and a gloss over the top half; `alt=""` because the name is always beside it.
- A small "Simple view" link (→ `?view=plain`).
- Slide to unlock: drag the knob to the end → unlock; released early → springs back. The text shimmers (static under reduced motion). Keyboard and screen readers get a real "Unlock" button (Enter/Space).
- Deep links (`#/projects/devpilot`) still show the lock screen, then open that screen after unlocking.

**Home screen:**
- The wallpaper (see Photos).
- Grid, 4 columns: Glossary, Photos, Calculator, GitHub, LinkedIn.
- Glass dock: Projects, About Me, Résumé, Mail. The About Me icon is the profile photo (`AppIcon` with `image`) under the standard radius and gloss; its label stays "About Me".
- Labels 12px white with a shadow. One page, no page dots.
- **Desktop promo banner** (`shell/PromoBanner`): ~1.5s after unlocking, once per browser session (sessionStorage, `features/crosspromo/once.ts`; never with `?view=`), a dark glossy notification slides down under the status bar: a small Shirish OS icon, bold "Shirish OS", grey "now", "Open this site on a computer to try the XP-style desktop version." Hides after 6s, on ✕ ("Dismiss notification") or a swipe up. A tap opens an AlertView "Desktop version" with the site URL (VITE_SITE_URL, else this origin), **Copy Link** (clipboard API → "Link copied") and **OK**. `aria-live="polite"`; reduced motion fades it in and hides it at once.
- The status bar shows the time.

**Navigation:**
- Opening an app zooms it out from its icon (~300ms). The root screen of every app has a **Home** button (left of the nav bar) that zooms back to the home screen.
- Inside an app, screens push from the right and pop back with the arrow-shaped back button (~300ms slide).
- No swipe-back gesture.
- Under reduced motion, every transition is an instant cut or a short fade.
- Focus moves to the new screen's title. Hash routes stay the same as on the desktop.

## Apps

- **Projects:**
  - **List:** nav "Home · Projects · Filter". Filter opens an action sheet: All, Cloud, Backend, Frontend, AI, Hackathon, Cancel. Search bar. One grouped list with rows of mini banner, name, categories (and placing, if any), chevron. Footer: count.
  - **Project page:** back "Projects". The video sits in the banner frame with a play button and its duration. It **does not autoplay on phones** (saves data): tap to play inline, with controls. Then title and subtitle; buttons Live demo (blue) and View code (grey), hidden if there's no link; then the same sections and order as the desktop, as grouped boxes. Tech is a cell of small grey pills. The architecture diagram is in a horizontal scroll box with its caption. Screenshots are a horizontal swipe gallery.
- **About Me:**
  - In the style of a classic settings list. Icons are decorative (`aria-hidden`); the row or heading beside each carries the words.
  - **Contact card:** the 64px profile photo, the name bold 20px, the role grey; under it three grey GlossyButtons in one row: Mail (opens Mail), LinkedIn (opens the profile in a new tab), Résumé (opens Résumé).
  - **Paragraphs:** each about paragraph is its own grouped section. Its heading (an `h2`, bold 16px in the group-header style) shows a 29px glossy icon and the paragraph's `title`; the text sits in a white rounded box below, with its term underlines and popovers. Titles and icon ids live in `site.ts` (`about.paragraphs[].title` / `.icon`, shared data); the desktop keeps its own illustrations.
  - **The section icons** (`src/phone/icons/about/SettingsTile.tsx`, original SVG): 29×29 rounded squares, radius 7, a gloss on the top half, a white glyph, a 1px darker edge. About: cloud, blue #5AA0F0 → #2A6AD4. How I got here: gear, grey #A8ADB5 → #6B7078. Education: graduation cap, purple #A57BE8 → #6E43C2. Hackathons: trophy, gold #F7C948 → #D99A0B. What I'm looking for: briefcase, green #5FCB72 → #2E9A45.
  - **Experience and Education:** rows with a 29px glossy initials tile (the company's or school's first two initials, brackets ignored; each place gets the next colour of a fixed six-colour palette in order of appearance, so one company's roles share a colour; every colour keeps white text at ≥ 4.5:1), the title bold, the place grey on a second line, the dates right-aligned in grey.
  - **Certifications:** rows with the badge at 29px (the gold trophy tile when there's no badge image), opening the credential when it has a real URL.
  - **Skills:** rows with a 29px white glossy tile holding the skill's icon in its own colour; a known glossary term opens its popover.
  - A "Simple view" link at the bottom.
- **Résumé:** with one version (today), a single row that opens the PDF in a new tab (phones show PDFs natively, with their own save and share; no embedding). With several, grouped rows per version (the default first), each with Open and Download.
- **Mail:**
  - **Compose:** as mocked. Nav: Home · New Message · Send. To: a fixed "Shirish Maharjan" bubble. From, Subject, message, and a "Sent from Shirish OS" signature that is NOT sent. Uses `features/contact` (validation, honeypot, limits, send). Send is disabled until the form is valid. In a production build without `VITE_CONTACT_API_URL` it shows "The contact form isn't available right now. Email me at …" with a mailto link and Send stays disabled (the desktop does the same); only development uses the mock.
  - **While sending:** the nav title reads "Sending…" with a spinner.
  - **Result:** success shows an alert view ("Message Sent", OK) and clears the form. An error shows an alert with the reason, and the form is kept.
  - "Prefer LinkedIn? Open my profile" bar at the bottom.
- **Glossary:** search bar, Filter action sheet with the categories, A–Z grouped list. Tap → a detail screen with the term, its short line, its category and an "Official docs" blue button. Terms elsewhere on the phone (tech pills, skills, marked words) open a small dark glossy **popover** with the short line and a "More" link to this detail screen.
- **Photos:** a 4-column thumbnail grid. Tap → a full-screen black viewer with swipe/prev/next and a bottom toolbar with "Set as Wallpaper" (sets the lock and home screen). Portrait and landscape photos are both allowed on the phone. The phone's wallpaper choice is stored separately from the desktop's (its own localStorage key, try/catch, falls back to the first photo).
- **Calculator:** a classic look: dark display, glossy keys, orange operators. Digits, `.`, + − × ÷, %, ±, C/AC, =. Logic is a pure function in `features/calculator/engine.ts`: handles decimals without float noise (round to 10 significant digits), standard order of operations (× and ÷ before + and −, so 2 + 3 × 4 = 14), chained operations and repeated `=`, divide by zero → "Error". Phone-style `%`: after + or − it's a percentage of the first number (200 + 10 % = 220; 200 − 10 % = 180); after × or ÷, or on its own, it divides by 100 (50 × 10 % = 5). C clears the number being typed, AC everything. The operator waiting for its second number is highlighted. Fully unit-tested. Keyboard input works too.

## Accessibility and quality

- Real buttons and links; every tap target ≥ 44×44px.
- Nav titles are headings, and focus moves on push and pop.
- Action sheets and alerts are modal dialogs that trap focus; Esc and Cancel close them.
- Respects reduced motion, and text stays readable at 200% zoom.
- Playwright device projects: iPhone SE (375×667), iPhone 15 (393×852), Pixel 7 (412×915), iPad Mini (768×1024, phone column centred), plus the existing desktop run.
- Flows to cover: unlock by drag and by keyboard; open every app; back and Home; deep link → lock → page; tap-to-play video; Mail validation, success and a mocked 500; set a wallpaper and reload; Filter action sheet; a glossary popover; calculator unit tests.

## As built: where the build differs from this spec, and why

Recorded at the end of Prompt 4 (2026-12-05). The sections above still describe the intent; these are the decisions made while building it.

- **Registry split.** The phone's fields aren't on `apps/registry.ts`: the shared data (`phoneApps`: label, dock or grid, order) is in `apps/appData.ts`, the icon and screen per app in `phone/apps/index.ts`. Why: the desktop shell imports `registry.ts`, so phone components there would ship to every desktop visitor (and XP icons and stores to phones).
- **Import rule as a unit test.** `src/boundaries.test.ts` instead of oxlint `no-restricted-imports`. Why: oxlint matches import strings, so a rule for `apps/` would also block the phone's own `phone/apps/`; the test resolves real paths and follows the phone's imports transitively.
- **Status bar battery.** The icon only, without the mockup's "86%". Why: there's no real battery level to show.
- **This site's banner on the phone** is its name as text ("Shirish" + an orange "xp") in the phone's font. Why: the desktop's BrandMark and Wordmark are XP components the phone mustn't use.
- **Project video.** `preload="none"`; the duration on the banner comes from `video.duration` in `projects.ts` (whole seconds, read with ffprobe; `src/data/projects.test.ts` checks each against its file). Why: `preload="metadata"` fetched about 635 KB of video before any tap.
- **Wallpaper file.** The lock and home screens always use the 1920 file (≤ 350 KB). Why: the 2560 one (≤ 600 KB) on 3× screens doubled the first load for little visible gain.
- **Home grid at 200% zoom.** Four columns on any phone, fewer when four 62px icons don't fit (an iPhone at 200% is 196 CSS px wide). Why: readable at 200% zoom without sideways scrolling.
- **Nav bar title** sits between two equal-width sides and ellipsizes, instead of fixed insets. Why: at 200% zoom the fixed insets left it no room.
- **Reduced motion** turns CSS transitions off entirely (`src/styles/base.css`), not just shortens them. Why: a 0.01ms transition still delayed `visibility`, so focus couldn't move to the title of a screen you went back to.
- **Tap targets.** Tech pills are 44px buttons around a 32px pill; the search field and Mail's From/Subject inputs are 44px tall with the same look. Why: the 44×44 rule, measured by `e2e/phone-a11y.spec.ts`. Marked words and links inside sentences are exempt, as in WCAG 2.5.8.
- **Calculator key names.** C and AC are named "C (clear)" and "AC (all clear)". Why: axe's label-in-name rule (voice control users say what they see).
- **Mail.** Covered above: the notice and disabled Send in a production build without the contact API.
- **Glossary detail** also lists the term's other spellings ("Also: …"), as the desktop does.
- **Tests.** The iPhone and iPad projects run on WebKit, Pixel 7 on Chromium. e2e runs on `npm run build:e2e`, a production build whose contact API is a stand-in the tests answer. Accessibility: `e2e/phone-a11y.spec.ts` (the shared audit in `e2e/audit.ts`, tap targets, keyboard only, reduced motion, 200% zoom); a full axe-core run (4.14, from a scratch install, not a dependency) found nothing on any screen. The mockups were renamed to `phone-lock.png` etc.
- **Not yet checked on a real phone:** Safari's own quirks (address bar resizing the screen, the bottom safe area). That's Prompt 5.

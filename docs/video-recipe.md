# Project videos: house style and recipe

One style for every project video in My Projects (and anywhere else a project clip is shown). It merges the DevPilot and Levant Table recipes: **DevPilot's** caption band, privacy filters and problems-and-fixes list; **Levant's** end card in each project's own fonts and colours. The last section lists what each existing video must change to match.

Audience: recruiters and hiring managers watching inside a portfolio window, often with the sound off.

---

## 1. Output

| | |
|---|---|
| Length | **30.0 s** exactly |
| Size and rate | **1920×1080, 30 fps** |
| Audio | **None.** No audio track at all, so the clip can autoplay muted. |
| Encoding | H.264, `yuv420p`, `-movflags +faststart` |
| Poster | One frame from the clip's key beat (the moment that shows the main claim), exported as WebP when it goes into `src/assets/projects/<slug>/` |
| Files | `<slug>.mp4` and `<slug>-poster.webp` |

## 2. Frame layout

**App shots: screen above, caption band below.** Captions never cover the UI.

| Element | Value |
|---|---|
| Background | Vertical gradient `#0F1727` (top) → `#070C16` (bottom), full frame |
| Screen | Capture at 1920×1080 device pixels, scale to **1600×900** (5/6), placed at **x 160, y 36**. No border, no shadow. |
| Caption band | **y 936–1080** (144 px), on the same background |
| Caption text | Segoe UI Bold, **44 px**, white `#FFFFFF`, centred, vertically centred on **y 1008**, one line, sentence case, no full stop |

**Cards** (end card, and an optional info card): full frame, 1920×1080, no band, no captions.

## 3. Timing

- **Shots are 4–5 s.** A shot runs longer only when **one** real action takes longer (indexing that runs 7 s, typing a question at natural speed). Write the reason next to that shot in the project's timeline. No shot is shorter than 4 s.
- **Never speed up, slow down or cut into a real action.** Everything plays at 1.0×. A shot starts before its action begins and ends after the action has visibly finished. Cuts fall *between* actions. If the story doesn't fit in 30 s, drop a beat; don't compress one.
- **0.4 s crossfades** between shots, centred on the boundary. Each clip carries 0.2 s of extra footage on each inner edge, so boundaries land exactly on the timeline.
- **Captions:**
  - Each caption is **fully opaque for at least 3.5 s**. The fades come on top of that.
  - Captions fade in and out over **0.4 s**. When one caption follows another directly, they crossfade (the next fades in while the last fades out).
  - Captions live on the final timeline, not inside the clips, so a shot crossfade never dims them.
  - At most one caption per shot, unless the shot is long enough for two (2 × 3.5 s + fades).
- **End card: 4–5 s** (it counts as a shot), crossfading in from the last app shot and holding to 30.0 s.
- **Input looks human:** the cursor glides with easing over 0.4–0.85 s depending on distance, on a real clock. Typing runs at 90–130 ms per character.
- **Cursor:** don't put a cursor element into the page. Log the mouse positions during recording and draw a standard arrow pointer in compositing at 30 fps. It looks the same in every video and can't break the app.

## 4. End card

Levant's layout, filled with each project's own design tokens:

- Background: the project's page background colour.
- Everything centred horizontally, block centred vertically:
  1. **Accent rule**: 120×5 px, rounded ends, the project's accent colour, about 60 px above the title.
  2. **Title**: the project name, in the project's **heading font**, ~128 px, its main text colour.
  3. **Subtitle**: the project's `subtitle` from `src/data/projects.ts`, word for word, in the project's **body font**, ~44 px, its muted text colour, **one line**, at most 1600 px wide. If it doesn't fit, shorten `subtitle` in the data (so the site and video match) rather than wrapping.
- No URL, no logo, no caption.
- Take the fonts and colours from the project's own CSS, not by eye from screenshots. Write them down in the project's notes (section 9).

An **info card** (like Levant's AWS card) is allowed: one at most, 4–5 s, full frame, same fonts and colours as the end card. Lines may reveal 0.8 s apart. Every line on it must pass the claims rule (section 6).

## 5. Privacy

- **Placeholder data only.** Use names like Demo Customer, `demo@example.com`, `hello@example.com`, "123 Example Street, Springfield". Phone numbers only in the fictional `555-01xx` range, and only where the app requires one.
- **Never shown:** real emails other than the owner's public contact, tokens, API keys, account or resource IDs, internal URLs, or the browser address bar.
- **The owner's own public identity is fine** (GitHub name and avatar) when the owner chose to show it.
- **Filter lists in the browser, display only, so nothing private shows.** For example, the repository list shows only the demo repo, and chat sessions or orders created before the run are hidden so the thread starts empty. The backend, data and results stay real. Say in the project notes what was filtered.
- **Payments in test mode only:** the Sandbox/test badge stays visible, and only test cards are used (4242 4242 4242 4242, 12/34, 123). Untick every "save my information" / Link box *before* the shot, so no phone field appears.
- **Throwaway everything:** a fresh browser profile, a throwaway app stack or database where possible, and an env file for keys. Delete all three after recording.
- **Before encoding**, look at a full-resolution frame of every form and every list in the cut.

## 6. Claims

- Every caption and card line must be backed by the project's code or the resume (CLAUDE.md → Data). Name the code that backs it in the project notes.
- No unverified numbers or capacity claims ("hundreds of users", "scales automatically") unless they were tested and the evidence is in the repo.
- Show the real app working. No mock screens, staged results or landing-page tours.

## 7. Build pipeline

1. **Record** with Playwright against the real app: off-camera sign-in, human-paced input, and shot markers (`<shot>_in` / `<shot>_out`) plus mouse positions written to JSON. For sharp 1080p from a smaller viewport, use `Page.captureScreenshot` with `clip.scale` (see section 8).
2. **Check** a contact sheet of key frames, and any recorded output (such as an AI answer) against the source code.
3. **Compose** (Pillow or ffmpeg): scale the screen into the frame, draw the cursor, crossfade the shots, add the captions on the final timeline, then add the cards.
4. **Encode** to the spec in section 1 and export the poster.
5. **Review** a frame at every beat, one full-resolution crop for sharpness, and the privacy check from section 5. Confirm with `ffprobe`: 30.000 s, 1920×1080, 30 fps, no audio stream.
6. **Clean up:** delete the throwaway profile, stack and env file.

Recording folders (`video-src/<project>/`, takes, frames) are not committed.

## 8. Problems and fixes

From the DevPilot and Levant recordings, plus what reviewing the finished cuts turned up.

| Problem | Fix |
|---|---|
| Google/GitHub sign-in is rejected in automated browsers | Sign in once by hand in a normal Chrome window using the throwaway profile, then drive that profile with Playwright (`channel: "chrome"`). |
| The app's session cookie dies with the browser (the GitHub cookie doesn't) | The recorder clicks the sign-in button off camera; GitHub approves without a prompt. |
| A cursor element injected before React hydrates breaks the page | Never inject a cursor. Log positions and draw the cursor in compositing. |
| CDP screencast frames are capped at the CSS size (1280×720 even at 1.5×) | Use `Page.captureScreenshot` with `clip.scale = 1.5` for true 1080p (about 15 fps; fine for UI). |
| `captureScreenshot`'s clip is in document coordinates; scrolled pages come out blank | Follow the scroll position (`Page.getLayoutMetrics().cssVisualViewport.pageX/pageY`). |
| The app navigates by itself (e.g. opens the chat when indexing finishes) | Wait for the URL change, not for a button that may never appear. |
| A finished item has no "start" button (a READY repo shows only "Open") | Reset the demo item to its initial state before every take. |
| A real step is fast (indexing a small repo takes ~2 s) | Show it at real speed; don't stretch it. |
| A shot is too long for 4–5 s | Re-record with less in the shot, or cut at an action boundary. Never speed it up. |
| A shot crossfade dims a caption | Put captions on the final timeline, not inside clips. |
| A caption box over the UI hides parts of the screen (Levant covered Stripe's consent text) | Captions go in the band under the screen. |
| Stripe Link's "Save my information" box is pre-ticked and opens a phone field; it ended up ticked in the shipped Levant cut | Untick it in the recorder, then confirm on a full-resolution frame before encoding. |
| Seeded product photos don't match the product | Fix or clear mismatches before recording (Levant: Date Syrup, Greek Yogurt and Halloumi fall back to letter tiles). |
| Two captions in one long shot leave each under 3.5 s at full opacity | Crossfade them, starting the first at 0.0 s (see the DevPilot changes). |

## 9. Project notes

Each project keeps its own timeline, claims and reproduce steps here. The general rules above win.

### DevPilot

- **Story:** connect a repo → index → ask in plain English → answer streams with citation chips → the cited file opens on GitHub → end card.
- **Claims and the code behind them:** indexing into embeddings (`IndexingService`, `VectorBatchWriter`); streaming answers (`ChatStreamHandler`, SSE); citations list the files of the retrieved chunks (`CitationMapper`). No line numbers, because `CodeChunker` doesn't set `startLine`/`endLine`. The question "How does the quiz check answers and keep score?" is checked against `Quiz App/js/app.js` (`submitQuiz`, `getAnswer`, `data.correct`, `right++`/`wrong++`, `index++`).
- **Privacy:** the real GitHub name and avatar are shown (owner's choice). The repo list is filtered to `mshirish/quiz-app`. Chat sessions from before the run are hidden.
- **Reproduce:**
  1. Run `docker compose up -d` with demo mode on and `DEMO_REPOS` containing `mshirish/quiz-app`.
  2. Sign in by hand with a fresh Chrome profile.
  3. Reset quiz-app to not indexed: delete its `vector_store` rows and set `index_status='PENDING'` with zeroed counts.
  4. Run `node record.js <profile> <take>`, then `python -I compose.py <take> devpilot-portfolio.mp4`. Shot source times in `SHOTS` are relative to the `dashboard` marker.
  5. Delete the profile.
- **End-card tokens:** take them from DevPilot's CSS (still to be recorded here).

### Levant Table

- **Story:** browse the menu → add to cart (unit, per-pound and cake-size pricing) → pick a pickup date in the store-hours window → pay the deposit with Stripe Checkout (test mode) → order confirmed → AWS info card → end card.
- **Claims and the code behind them:** `CategoryKind`, the price fields, `get_pickup_window`, the advance payment, and `confirm_paid_session` (an order is confirmed only after Stripe verifies payment). AWS: the heading says "Provisioned", not "runs on", because the live site is on Render and the Terraform stack was verified, then destroyed.
- **Privacy:** throwaway stack (own Postgres, port 8010), placeholder store details and Demo Customer, Stripe test keys in a temporary `demo.env`.
- **Reproduce:**
  1. Start `levant-demo-db` (`postgres:16-alpine`) and `levant-demo-web` (`storewebsite-web`, `-p 8010:8000`) on the `levant-demo` network.
  2. Seed: `seed`, `seed_product_images --catering-limit 0`, the placeholder SiteConfiguration and the demo user.
  3. Run `reset_demo.py`, then `node record.js`, `node cards/card.js` and `bash build.sh`.
  4. Remove the containers and network, and delete `demo.env`.
- **End-card tokens:** background `#EEE6DA` cream, accent `#724330` brown, text `#28140A`. Fraunces for headings, DM Sans for body.

---

## 10. What each existing video must change

Measured from the finished files in `video-src/` on 2026-11-29. Both already match section 1: 30.000 s, 1920×1080, 30 fps, H.264 `yuv420p`, no audio track.

### DevPilot (`devpilot-portfolio.mp4`)

Already matches: the caption band layout (1600×900 screen at x 160, y 36, 44 px white captions on navy), 0.4 s caption and shot fades, the post-drawn cursor, the privacy filters, real speed throughout.

1. **Three captions are under 3.5 s at full opacity.** Measured visible / fully opaque:
   - "Connect a GitHub repository": 0.33–4.30 / **3.23 s**
   - "DevPilot indexes the code for search": 4.33–7.90 / **2.83 s**
   - "Ask a question in plain English": 8.23–13.60 / 4.63 s (fine)
   - "The answer streams in live": 13.93–17.60 / **2.93 s**
   - "Answers cite the source files they're based on": 17.63–24.10 / 5.73 s (fine)

   **Fix:** crossfade consecutive captions instead of dipping to nothing between them:

   | Caption | Fade in | Fully opaque | Fade out |
   |---|---|---|---|
   | Connect a GitHub repository | 0.0–0.4 | 0.4–3.9 | 3.9–4.3 |
   | DevPilot indexes the code for search | 3.9–4.3 | 4.3–7.8 | 7.8–8.2 |
   | Ask a question in plain English | 8.2–8.6 | unchanged | |
   | The answer streams in live | 13.6–14.0 | 14.0–17.5 | 17.5–17.9 |
   | Answers cite the source files they're based on | 17.5–17.9 | 17.9 to its current end | |

2. **Shots 3 and 4 run over 5 s and hold more than one action.**
   - Shot 3 (13.6–19.0, 5.4 s) is the answer streaming, *then* a cursor move and a click on the citation chip.
   - Shot 4 (18.6–24.4, 5.8 s) is the GitHub page opening, then a scroll to `submitQuiz`.

   **Fix:** end shot 3 when the last token has landed, and start shot 4 with the cursor move and click. Then shot 4 must fit in 5 s, or the note must show that the open-and-scroll is one continuous action. Use `markers.json` for the real durations.
   - Shots 1 (8.0 s: Index → Ready, one action that the app itself carries through) and 2 (6.4 s: natural typing) are allowed. Add their reasons to the timeline; the old recipe already explains them.
3. **The end card runs 6.0 s** (24.0–30.0). **Fix:** 4–5 s.
4. **The end card isn't in DevPilot's own style.** It uses Segoe UI on dark navy, with the accent rule *under* the title and the subtitle wrapped onto two lines.

   **Fix:** use the Levant layout from section 4, with DevPilot's background, accent, heading font and body font taken from its CSS (the app UI is light with a green accent). The rule goes above the title, and the subtitle sits on one line (it fits at ~44 px, about 1560 px wide).
5. **Fixes 2 and 3 shorten the video to about 28 s, so it needs about 2 s of new real footage.** Shots 1 and 2 are fixed lengths and the rest are capped at 5 s, so there's no other way to reach 30 s.

   **Decision for you:** add one 4–5 s shot (for example, a follow-up question in the same thread, if the code backs it), or show that shot 3 or 4 is a single action long enough to fill the gap.

### Levant Table (`levant-table.mp4`)

Already matches: the end card layout (cream `#EEE6DA`, 120 px brown rule above a Fraunces title, a one-line DM Sans subtitle that equals `projects.ts` → `subtitle`, no URL), shot crossfades, placeholder data, Stripe test mode.

1. **Captions cover the UI.** It's full-bleed, with captions in a 52 px cream-on-brown box drawn over the page at y ≈ 876–984. At 15.5 s the box hides Stripe's Link consent text and the Bank payment row.

   **Fix:** re-composite every app shot into the section 2 layout: 1600×900 screen, captions in the band under it, in the house caption style (Segoe UI Bold 44 px white). The AWS card and end card stay full frame.
2. **Captions don't fade.** The box cuts on at 0.40 s and off at 21.03 s, and the text switches instantly at each shot boundary. **Fix:** 0.4 s fades, with crossfades between consecutive captions, each fully opaque for at least 3.5 s. The last caption ("Order confirmed only after Stripe verifies payment", now 3.55 s visible) will need its shot lengthened (see fix 4).
3. **Shots are sped up 1.13–1.20×.** The old rule allowed up to 1.2×; the house style allows none.
   - Also, the Stripe shot ends after the expiry, and the CVC, name, ZIP and Pay steps play inside the crossfade. That shows parts of real actions, at speed, inside a fade.

   **Fix:** re-record at 1.0×. Plan each shot around whole actions. For Stripe, for example, the shot shows the card number and expiry being typed in full and cuts after the expiry is complete; the next shot starts on the confirmation page. Nothing gets typed during a crossfade.
4. **The confirmation shot is 3.5 s** (17.5–21.0). **Fix:** at least 4 s. Rebalance the timeline to keep the total at 30.0 s.
5. **Stripe's "Save my information for faster checkout" box is ticked in the shipped cut,** and the Mobile number field (Stripe's placeholder "(201) 555-0123") is visible at about 15.5 s. The old recipe said to untick it.

   **Fix:** untick it in `record.js` before the card number, and check a full-resolution frame before encoding.
6. **The cursor is an injected dot.** **Fix:** log mouse positions and draw the house arrow cursor in compositing, the same as DevPilot.
7. **The AWS card makes claims the stack doesn't back.** The old recipe itself says nothing was load-tested, the Auto Scaling group has no scaling policies, and desired capacity is 1 instance with single-AZ RDS. So these lines aren't backed by the stack:
   - "Hundreds of shoppers at once"
   - "Scales up automatically when busy"
   - "Stays online if a server fails"

   They're your chosen wording, but they break CLAUDE.md → Data ("every claim must be backed by the project's code").

   **Fix (your call on the words):** describe what Terraform provisions, for example "Load balancer in front of the app", "Auto Scaling group, one instance by default" and "PostgreSQL on RDS". Or test the claims and keep them.
8. **Poster.** Re-export it from the new composite (same beat: Tahini ×2 just added, with the toast and cart badge), as WebP for the site.

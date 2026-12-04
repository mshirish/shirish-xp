### CityFix AI

- **Story:** pick the pothole sample photo on /report → GPT-4o analysis with urgency, impact and priority scores → submit → the report on the admin dashboard with its priority → its pin and popup on the public map → end card.
- **Timeline** (take 7; all shots 5.0 s at 1.0×, 0.4 s crossfades):

  | Shot | Timeline | Source (s) | What happens |
  |---|---|---|---|
  | pick | 0–5 | 3.43–8.43 | glide + click the Pothole tile; photo, description and location fill |
  | analyze | 5–10 | 9.65–14.65 | wheel-scroll to the form, click Analyze, saved GPT-4o result appears |
  | submit | 10–15 | 14.65–19.65 | scores held ~3.9 s, click Submit, "Report Submitted!"; the cut lands 0.38 s before the app's own redirect to /report/success |
  | dash | 15–20 | 24.97–29.97 | wheel-scroll to Recent Reports; the new row reads "High · 81"; cursor points at the badge from below |
  | map | 20–25 | 34.35–39.35 | click the new report's pin; popup with photo, title, HIGH |
  | end card | 25–30 | | |

- **Captions and the code behind them:**
  - "A resident reports a pothole with a photo": `src/components/forms/report-form.tsx` (sample photo picker, description, location).
  - "GPT-4o classifies the issue from the photo": `src/lib/openai/analysis-shared.ts` (`SYSTEM_PROMPT`: classify from what the photo shows). The result on screen is a **saved** GPT-4o output (`src/data/demo-sample-analyses.json` → `pothole`, `source: "gpt-4o"`, model `gpt-4o-2024-08-06`), produced by `scripts/demo/generate-sample-analyses.ts` with the app's own prompt and schema. The UI labels it "Saved GPT-4o result … not live"; demo mode makes no live AI calls.
  - "It scores urgency, impact and priority": `AnalysisSchema` (`urgency_score`, `impact_score`, `priority_score`).
  - "Staff see it on the dashboard with its priority score": `src/components/dashboard/reports-table.tsx` (`PriorityBadge`). The dashboard priority (81) blends the AI score (88) with the rule-based score in `POST /api/reports` (`calculatePriorityScore`).
  - "It also appears on the public issue map": `src/app/map/page.tsx` + `src/components/map/issue-map.tsx` (pin + popup with photo).
  - End card "…staff see AI-scored priorities": the same AI scores and priority badge. Not "priority-ranked": nothing in the app sorts reports by priority (the dashboard lists newest first; only the Critical Alerts box surfaces critical reports).
  - README impact numbers (95% faster, 3×, 2.4×) are not used anywhere.
- **Privacy:** demo mode with every key blanked in the process env (`OPENAI_API_KEY=`, `NEXT_PUBLIC_SUPABASE_URL=`), throwaway in-memory browser context. Admin sign-in happens off camera through `POST /api/admin/login`; the login page (which shows the demo credentials) is never on screen. Data is the built-in Worcester sample set plus the visitor's own report, kept in that browser's localStorage. No address bar (page-only capture). Nothing was filtered.
- **Reproduce:**
  1. `NEXT_PUBLIC_DEMO_MODE=true OPENAI_API_KEY= NEXT_PUBLIC_SUPABASE_URL= npm run build`, then the same env with `PORT=3140 npm start`.
  2. `cd brag-output/cityfix`, set `PW_MODULE` to a Playwright 1.65 install, run `node record.js take7`. Headed Chrome with its window off-screen; `CLIP_SCALE` 1.2 × the 125% OS scale gives 1920×1080 frames (set `CLIP_SCALE=1.5` at 100% scale).
  3. `node card.js endcard.png "CityFix AI" "Residents report city problems with a photo; staff see AI-scored priorities"`.
  4. Update `SHOTS` in `compose.py` from the new `markers.json`, then `python -I compose.py take7 endcard.png ../cityfix-ai.mp4 ../cityfix-ai-poster.webp`.
  5. Stop the server.
- **End-card tokens** (from `src/app/globals.css` and `tailwind.config.ts`): background `#FFFFFF` (`--background`), accent `#FF3D8B` (pink), title text `#0C1222` (`--foreground` 224 47% 9%), subtitle `#636D88` (`--muted-foreground` 224 16% 46%). Inter (next/font, the app's only font): title 900 at 128 px, subtitle 400 at 44 px (1,524 px wide).
- **Poster:** frame at 12.0 s (saved GPT-4o result with 85 / 90 / 88 and the scores caption).

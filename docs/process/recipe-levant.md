# Levant Table: 30-second portfolio video

How `levant-table.mp4` and `levant-table-poster.png` are made, so the cut can be reproduced or changed. This folder is excluded from git (`.git/info/exclude`).

## Output

- `levant-table.mp4`: 1920×1080, 30 fps, **30.0 s**, H.264 (yuv420p, `+faststart`), **no audio track**, so it autoplays muted.
- `levant-table-poster.png`: frame at 5.8 s (Tahini ×2 just added, with toast and cart badge).
- Audience: recruiters and hiring managers in a portfolio project window. Must work with the sound off.

## Timeline

| Time | Shot | Caption (burned in) |
|---|---|---|
| 0–4 s | Home → Grocery list | Browse the menu: groceries, cakes, meat and catering |
| 4–9 s | Tahini, quantity 2, add to cart, cart | Add to cart, priced per unit, per pound or by cake size |
| 9–13 s | Checkout: pickup date and window | Choose a pickup date; the window follows store hours |
| 13–17.5 s | Stripe Checkout (Sandbox): card number, expiry | Pay the deposit with Stripe Checkout (test mode) |
| 17.5–21 s | Order confirmed | Order confirmed only after Stripe verifies payment |
| 21–26 s | AWS card (lines reveal 0.8 s apart) | (none) |
| 26–30 s | End card: **Levant Table** / Online ordering for a grocery, bakery, butcher and caterer | (none) |

The end card has no URL.

## Pacing rules

- **Shot length 4–5 s** (the confirmation shot may be 3.5 s).
- **0.4 s crossfades** between every shot, centred on the boundary. Each clip is its slot plus 0.2 s on each inner edge, so the boundaries land exactly on the timeline above.
- **Captions fully on screen ≥ 3.5 s.** Captions live on the final timeline, not inside clips. They switch at shot boundaries without fading, so a crossfade never dims them. Current windows: 3.6 / 5.0 / 4.0 / 4.45 / 3.55 s.
- **Natural cursor and typing speed:**
  - The cursor glides with easing over 0.42–0.85 s depending on distance, on a real clock (not step counts).
  - Typing runs at about 90–130 ms per character as seen on screen.
  - Each shot plays at most about 1.2× real time; this take is 1.13–1.20×.
  - If a shot would need more than that, end it earlier instead of speeding it up. The Stripe shot ends after the expiry; CVC, name, ZIP and Pay happen inside the crossfade.
- Style: site palette (`#EEE6DA` cream, `#724330` brown, `#28140A` text), Fraunces headings and DM Sans on cards, Segoe UI Bold captions (cream on 86% dark-brown box, 52 px).

## Content rules

- **Real app in use, not a landing page.** Recorded live with Playwright against a throwaway copy of the app (its own Postgres container, port 8010).
- **Placeholder data only:**
  - Store "Levant Table"; customer Demo Customer (`demo@example.com`).
  - `(555) 010-0100`, `hello@example.com`, "123 Example Street, Springfield".
  - No real emails, secrets, account IDs or internal URLs.
  - The browser address bar is never captured.
- **Stripe test mode only:**
  - Sandbox badge visible; test card 4242 4242 4242 4242, 12/34, 123.
  - Untick Link's pre-ticked "save my information" box, so no phone number is entered.
- Product photos come from `seed_product_images` (Pixabay). Clear mismatches before recording; currently Date Syrup, Greek Yogurt and Halloumi Cheese fall back to letter tiles.
- **Claims:**
  - The app captions are backed by the code (`CategoryKind`, the price fields, `get_pickup_window`, the advance payment, `confirm_paid_session`).
  - The AWS heading says "Provisioned", not "runs on": the live site is on Render, and the Terraform stack was verified and then destroyed.
  - The three AWS lines are the owner's chosen wording and describe intent, not tested behaviour:
    - Nothing was load-tested.
    - The ASG has no scaling policies.
    - Desired capacity is 1 instance with single-AZ RDS.

## Reproduce

1. Start the throwaway stack:
   - Docker network `levant-demo`, `postgres:16-alpine` as `levant-demo-db`, and the app image `storewebsite-web` as `levant-demo-web` on `-p 8010:8000`.
   - A temporary `demo.env` holding `DEBUG=True`, `ACCOUNT_EMAIL_VERIFICATION=none`, the Stripe **test** keys and `PIXABAY_API_KEY`.
2. Seed: `seed`, `seed_product_images --catering-limit 0`, then set the placeholder SiteConfiguration, the banner headlines and the demo user.
3. `docker exec -i levant-demo-web python manage.py shell < reset_demo.py` (empties the demo cart and pending checkouts).
4. `node record.js` writes `raw/*.webm` and `raw/marks.json` (`<shot>_in` / `<shot>_out` in seconds). Re-record if any shot would play faster than about 1.2×.
5. `node cards/card.js` renders `cards/aws-0..3.png` and `cards/final.png`.
6. `bash build.sh` writes `levant-table.mp4` and the poster.
7. Tear down: `docker rm -f levant-demo-web levant-demo-db && docker network rm levant-demo`, and delete `demo.env` (it holds keys).

## Files

| Path | Purpose |
|---|---|
| `record.js` | Playwright recorder (off-camera login, injected cursor dot, human-paced input, shot marks) |
| `reset_demo.py` | Clears the demo customer's cart and unpaid checkouts |
| `cards/card.js` | Renders the AWS and end cards |
| `captions/*.txt`, `captions/font.ttf` | Caption text and font |
| `build.sh` | ffmpeg edit: trims, crossfades, AWS reveal, captions, encode, poster |
| `tools/` | Local Playwright install (about 19 MB; safe to delete if not re-cutting) |

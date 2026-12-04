# Project copy (approved)

Plain-language copy for My Projects, written for hiring managers skimming 1–2 minutes per project.
Field names match `src/data/projects.ts`. Anything not listed here stays as it is
(tech lists, links, notes, video text, gallery captions, banners, diagrams' nodes).

Page order for every project: What it is (caseStudy.overview) → What I built (caseStudy.built) →
How it works (howItWorks) → Tech → Architecture → Design decisions → Limitations → Credits.

---

## levant-table

subtitle: unchanged
summary: unchanged

caseStudy.overview:
A fictional family store took cake and catering orders by phone, so orders got missed and large ones never showed up. Now customers order online, pay a deposit to confirm, and pick a pickup time. Staff manage every order from one admin page.

caseStudy.built:
- Secure Stripe payments: every order is confirmed exactly once, even if the customer closes the browser.
- A database for four product types priced differently: by size, by pound, by unit and by tray.
- Orders save their prices and pickup time at checkout, so later product edits never change past orders.
- Pickup times calculated from store hours and holidays.
- 31 automated tests covering payments and tax math.

caseStudy.cloud.decisions:
- A health check that doesn't depend on the database, so the load balancer keeps serving during a database failover.
- All settings come from environment variables, so one container image runs in testing and production.
- A non-root Docker container with no secrets baked into the build.

caseStudy.limitations:
- Refunds are done by hand in the Stripe dashboard.
- Payments run in Stripe test mode only, since it's a public demo.

Architecture captions (caseStudy.cloud.views):
- "Render + Neon" caption: The live demo runs on free hosting: Render for the app, Neon for the database, Cloudflare R2 for images.
- "ALB + Auto Scaling + RDS" caption: Built on AWS with Terraform, tested end to end, then shut down to save cost. One command rebuilds it.
- "ALB + Auto Scaling + RDS" note: Each layer only accepts traffic from the layer in front of it, across two availability zones.

---

## devpilot

subtitle: Ask questions about a codebase in plain English; every answer shows its source files

summary: An AI assistant for GitHub repositories. It reads the code and answers questions about it, linking to the files it used.

caseStudy.overview:
Learning a new codebase means opening file after file to see how one feature works. DevPilot connects to GitHub, reads a repository, and answers questions about it in plain English, with links to the files behind each answer.

caseStudy.built:
- The question-and-answer pipeline: finds the right code, builds the AI prompt and streams the answer live.
- Reliable indexing: if the server restarts mid-job, the repository is marked failed and can be retried instead of getting stuck.
- A free public demo: guest sign-in, one sample repository and daily question limits that keep it within the free AI quota.
- Free hosting on Vercel, Render and Neon, with automated tests in GitHub Actions.

howItWorks:
- Connect: sign in with GitHub and pick a repository.
- Index: the code is split into small pieces and stored in a searchable database (Postgres with pgvector).
- Ask: your question is matched to the most relevant pieces of code.
- Answer: Google's Gemini writes the answer live, with each source file as a clickable link.

caseStudy.cloud.decisions:
- The frontend forwards API calls to the backend, so sign-in works without a custom domain.
- GitHub sign-in tokens are encrypted in the database, and the demo only asks for basic profile access.
- Free-tier AI limits are handled with automatic retries and a clear message when the daily quota runs out.

caseStudy.limitations:
- The demo is read-only: one sample repository and a few questions per visitor.
- When the free daily AI quota runs out, the demo asks visitors to come back tomorrow.
- Indexing runs on a single server; a restart stops the job, which can then be retried.

credits: text "Capstone project at Clark University, built with", people [Aashutosh Paneru]. Remove `detail`.

---

## cityfix-ai

subtitle: Residents report city problems with a photo; staff see AI-scored priorities

summary: A city reporting app: residents send a photo of a problem, and AI scores how urgent it is so staff can see what matters most.

caseStudy.overview:
Cities collect problem reports through hotlines and web forms, and staff spend hours sorting vague complaints. CityFix AI turns a resident's photo into a scored report, so staff can quickly see which problems are most urgent.

caseStudy.built:
- The multilingual chat: residents report in any of 8 languages; the AI asks follow-up questions and writes a clear report for staff.
- Photo assessment: AI reads the photo and rates severity, with keyword rules as a backup when no AI key is set.
- Location-aware scoring: reports near schools, hospitals and bus stops score higher.
- The PostgreSQL database design for reports, duplicates and status history.

howItWorks:
- Report: a resident uploads a photo and pins the location, or describes the problem in a chat in one of 8 languages.
- Analyze: AI (GPT-4o) identifies the problem from the photo and flags when it doesn't match the description.
- Score: each report gets urgency, impact and priority scores, combining the AI's view with rules such as being near a school or hospital.
- Act: staff see every report's priority on a dashboard, with urgent ones highlighted and a map of all issues.

caseStudy.limitations:
- Not hosted yet; it runs in a demo mode with 25 sample reports.
- Schools, hospitals and bus stops are sample locations, not real city data.
- Staff sign in with one shared admin login.

credits: text "Built in 24 hours at the Clark IEEE Hackathon (April 2026), in a team of 3 with", people [Adnan, Rojesh].

---

## carttweak

subtitle: Scores your groceries and suggests healthier swaps within your budget

summary: Upload a Kroger receipt or a shopping list. CartTweak scores how healthy it is and suggests up to two swaps that fit your goal and budget.

caseStudy.overview:
Picking healthier groceries in the store is hard: labels use different serving sizes, and the better option may cost more. CartTweak reads what you already buy, scores it, and suggests up to two swaps toward one goal, like more protein or less sugar, without going over budget.

caseStudy.built:
- The swap engine: finds similar foods that meet your goal and fit your whole-trip budget, with prices tracked exactly to the cent.
- Strict product matching: nutrition shows only when the barcode matches USDA data exactly; unknown values stay unknown.
- A health score out of 100 based on Nutri-Score, weighted by what you spent.
- Receipt reading in the browser (Tesseract OCR), so receipt images never leave your device.
- A backend API (Hono) that keeps the Kroger and USDA keys private, with 300 automated tests.

howItWorks:
- Add groceries: photograph a Kroger receipt, upload a PDF or paste a list.
- Confirm: the receipt is read in your browser, and you check each item.
- Match: items are matched to Kroger products and USDA nutrition data.
- Swap: you get a health score out of 100 and up to two swaps that fit your goal and budget.

caseStudy.cloud.decisions:
- Receipt images never leave your device; only the confirmed item lines are sent.
- API keys live only on the server; the browser never calls Kroger or USDA directly.
- Store-specific code is kept separate, so other grocery chains can be added later.

caseStudy.limitations:
- Works with Kroger only for now.
- Uses the 2017 Nutri-Score; US labels don't list fruit and vegetable content, so only fresh produce gets that credit.
- Some USDA records are old; the app flags them as possibly outdated.

credits: text "Built at Hack4Good (Clark University), November 2026, in a team of 4 with", people [Adnan, Dikshya, Rojesh].

## shirish-xp

subtitle: This portfolio: a Windows XP–style desktop that runs in your browser
summary: My portfolio as a desktop in the browser, with windows, a taskbar, a Start menu and apps for my projects, résumé and contact.
banner.line: My portfolio as a desktop in your browser

caseStudy.overview:
Most portfolios are a scrolling page. I wanted visitors to explore my work the way they'd explore a computer: open windows, browse projects, read my résumé and send a message from an email app. It's also a real cloud project, hosted on AWS and deployed automatically.

caseStudy.built:
- A window manager: drag, resize, minimize and maximize windows, with a taskbar and Start menu.
- Eight apps that load only when opened, keeping the first download around 125 KB.
- AWS hosting with Terraform: S3 and CloudFront, deployed by GitHub Actions without stored keys.
- A contact form running on API Gateway, Lambda and SES.
- A simple one-page version for phones and search engines, generated from the same content.
- Over 200 unit tests and 50 end-to-end tests.
- Built spec-first with Claude Code as the coding agent: I wrote the spec, made the design and architecture decisions, and reviewed every change.

howItWorks:
- Boot and log in: a short start-up screen, then a Windows XP–style login.
- Open apps: each icon opens a window, and apps load only when needed.
- Content: every project, skill and term comes from one set of data files.
- Deploy: every change to main is tested, built and published to AWS automatically.

caseStudy.cloud.decisions (shown as Design decisions):
- All artwork, icons and sounds are original.
- Links like #/projects/devpilot open any window directly and need no server routing.
- Keyboard and screen-reader friendly, and it respects reduced-motion settings.

caseStudy.limitations:
- Window layout resets when the page reloads, by design.

credits: none.

import levantTable1 from "../assets/projects/levant-table/1.webp"
import levantTable2 from "../assets/projects/levant-table/2.webp"
import levantTable3 from "../assets/projects/levant-table/3.webp"
import levantEvidence1 from "../assets/projects/levant-table/evidence/01-terraform-apply.webp"
import levantEvidence2 from "../assets/projects/levant-table/evidence/02-target-healthy.webp"
import levantEvidence3 from "../assets/projects/levant-table/evidence/03-storefront-over-alb.webp"
import levantEvidence4 from "../assets/projects/levant-table/evidence/04-asg-self-heal.webp"
import devpilotLanding from "../assets/projects/devpilot/01-landing.webp"
import devpilotRepositories from "../assets/projects/devpilot/02-repositories.webp"
import devpilotOverview from "../assets/projects/devpilot/03-overview.webp"
import devpilotChat from "../assets/projects/devpilot/04-chat.webp"
import levantVideo from "../assets/projects/levant-table/video.mp4"
import devpilotVideo from "../assets/projects/devpilot/video.mp4"
import cityfixVideo from "../assets/projects/cityfix-ai/video.mp4"
import carttweakVideo from "../assets/projects/carttweak/video.mp4"

export interface DiagramNode {
  id: string
  label: string
  sublabel?: string
  /** 0-based grid column, max 3 columns */
  col: number
  row: number
}

export interface DiagramEdge {
  from: string
  to: string
  label?: string
  dashed?: boolean
  /** Arrowheads at both ends */
  twoWay?: boolean
}

export interface CloudView {
  id: string
  tabLabel: string
  title: string
  caption: string
  /** One-line footnote under the diagram */
  note?: string
  nodes: DiagramNode[]
  edges: DiagramEdge[]
}

export interface GalleryItem {
  src: string
  alt: string
  caption: string
  /** Intrinsic size, for width/height attributes */
  width: number
  height: number
}

export interface Person {
  name: string
  /** Profile link; the name renders as plain text without one */
  href?: string
}

export type ProjectCategory = "cloud" | "backend" | "ai" | "hackathon"

/** Text style on a project banner. Font families must be loaded in apps/projects/banner/fonts.ts. */
export interface BannerText {
  fontFamily: string
  fontWeight: number
  color: string
  /** Letter spacing in px at the banner's design size (480px wide); scales with the banner */
  letterSpacing?: number
}

/**
 * The 16:9 card drawn in code for each project (ProjectBanner): the card image, the
 * video's placeholder before it plays, and PlainSite's picture. Sizes are at 480px wide.
 */
export interface ProjectBanner {
  /** Any CSS background, e.g. a colour or a gradient */
  background: string
  /** A logo left of the name, drawn in apps/projects/banner/logos.tsx */
  logo?: "devpilot" | "cityfix-ai"
  name: BannerText
  /** Short line between the name and the tagline */
  rule?: { width: number; height: number; radius?: number; color: string }
  /** One line under the name */
  line: BannerText & { text: string }
}

export interface Project {
  slug: string
  name: string
  /** Filters in the My Projects window; all are shown, in order, on the card's category line. */
  categories: ProjectCategory[]
  subtitle: string
  summary: string
  /** Achievement line, e.g. a hackathon placing; shown on the card and under the modal subtitle */
  highlight?: string
  tech: string[]
  backdrop: string
  images: string[]
  repoUrl: string
  demoUrl?: string
  demoNote?: string
  /** Short cold-start note, shown on the card and beside the demo button */
  wakeNote?: string
  /** Fetched once per page view to wake a sleeping backend */
  warmupUrl?: string
  /** Ordered steps, rendered as a numbered list */
  howItWorks?: string[]
  /** Collaborators, named visibly on the card and in the modal */
  credits?: { text: string; people: Person[]; detail?: string }
  extraLinks?: { label: string; href: string }[]
  gallery?: { title: string; items: GalleryItem[] }
  /** Copy not yet verified against the project's repo. CI refuses to merge drafts. */
  draft?: boolean
  banner: ProjectBanner
  /** The primary media: a 16:9 clip encoded by `npm run videos`. The banner stands in until it plays. */
  video?: {
    src: string
    /** Accessible name of the video */
    description: string
    /** Shown under the video; must say so when the video uses sample data or saved results */
    note: string
    /** Only then does the player offer sound */
    hasAudio: boolean
  }
  caseStudy?: {
    overview: string
    built: string[]
    cloud?: { views: CloudView[]; decisions: string[] }
    limitations?: string[]
  }
}

export const projects: Project[] = [
  {
    slug: "levant-table",
    name: "Levant Table",
    categories: ["cloud", "backend"],
    subtitle: "Online ordering for a grocery, bakery, butcher and caterer",
    summary:
      "Online ordering with Stripe deposits and pickup scheduling for a four-department food store.",
    tech: ["Python", "Django", "PostgreSQL", "HTMX", "Stripe", "Docker", "Terraform", "AWS"],
    backdrop: "#4E9A51",
    banner: {
      background: "#F5ECD8",
      name: { fontFamily: "'Fraunces', Georgia, serif", fontWeight: 700, color: "#5A3424", letterSpacing: -0.5 },
      rule: { width: 40, height: 2, color: "#C49A6A" },
      line: {
        text: "Online ordering with Stripe and pickup scheduling",
        fontFamily: "'DM Sans', system-ui, sans-serif",
        fontWeight: 400,
        color: "#5C4E3E",
      },
    },
    video: {
      src: levantVideo,
      description: "Levant Table demo: browsing the menu, adding to the cart, choosing a pickup date and paying the deposit with Stripe in test mode.",
      note: "Recorded on a local copy with placeholder store data and Stripe test mode.",
      hasAudio: false,
    },
    images: [levantTable1, levantTable2, levantTable3],
    repoUrl: "https://github.com/mshirish/Store-Website",
    demoUrl: "https://levant-table.onrender.com",
    demoNote:
      "Stripe test mode: card 4242 4242 4242 4242, any future date, any CVC.",
    wakeNote: "Free hosting: the first load can take about a minute.",
    extraLinks: [
      {
        label: "Architecture write-up",
        href: "https://github.com/mshirish/Store-Website/blob/main/ARCHITECTURE.md",
      },
    ],
    gallery: {
      title: "Verification on AWS",
      items: [
        {
          src: levantEvidence1,
          alt: "terraform apply output with alb_dns_name and rds_endpoint",
          caption: "terraform apply: outputs include the load balancer's DNS name",
          width: 572,
          height: 142,
        },
        {
          src: levantEvidence2,
          alt: "store-app-tg target group showing 1 healthy target on HTTP 8000",
          caption: "Target group: the instance healthy on /healthz/",
          width: 1200,
          height: 494,
        },
        {
          src: levantEvidence3,
          alt: "Levant Table storefront loaded from the store-alb DNS name",
          caption: "The storefront served through the load balancer",
          width: 1200,
          height: 726,
        },
        {
          src: levantEvidence4,
          alt: "EC2 instances list: the original store-app instance terminated and a replacement running",
          caption:
            "Self-healing: after an instance was terminated, the Auto Scaling group launched a replacement",
          width: 1200,
          height: 245,
        },
      ],
    },
    caseStudy: {
      overview:
        "Levant Table is a fictional family store whose cake and catering orders ran on phone calls, so orders got missed and large ones no-showed. Customers now order online, pay a deposit that commits the order, and choose a pickup window; staff run every order from the admin back office.",
      built: [
        "Payment confirmation that never trusts the browser: the success redirect, a signed Stripe webhook and a reconcile command (run on demand or on a schedule) all go through one locked function, so each order is confirmed and emailed exactly once.",
        "Four product types that price differently (cakes by size, meat by the pound, groceries by unit, catering by tray or weight), modeled with Django multi-table inheritance.",
        "Orders snapshot prices, tax, the deposit split and the pickup window at checkout, so editing a product later never rewrites an order.",
        "Pickup windows derived from store hours and closures, with a next-open-day rule.",
        "31 tests with Stripe mocked, per-line tax math to the cent, and service logic kept separate from HTTP views.",
      ],
      cloud: {
        views: [
          {
            id: "live",
            tabLabel: "Live today",
            title: "Render + Neon",
            caption:
              "The running demo: one Docker web service on Render, serverless Postgres on Neon, and uploaded media on Cloudflare R2.",
            nodes: [
              { id: "visitor", label: "Visitor", col: 0, row: 0 },
              { id: "render", label: "Render web service", sublabel: "Docker · gunicorn · Django · WhiteNoise", col: 1, row: 0 },
              { id: "stripe", label: "Stripe Checkout", sublabel: "test mode", col: 2, row: 0 },
              { id: "neon", label: "Neon Postgres", sublabel: "serverless · pooled connection", col: 1, row: 1 },
              { id: "r2", label: "Cloudflare R2", sublabel: "uploaded media", col: 2, row: 1 },
            ],
            edges: [
              { from: "visitor", to: "render", label: "HTTPS" },
              { from: "render", to: "neon", label: "DATABASE_URL" },
              { from: "render", to: "r2", label: "S3 API" },
              { from: "render", to: "stripe", label: "checkout · webhook", twoWay: true },
            ],
          },
          {
            id: "aws",
            tabLabel: "AWS",
            title: "ALB + Auto Scaling + RDS",
            caption:
              "Provisioned with Terraform and verified end to end, then torn down to save cost. Recreated with one command.",
            note:
              "Security groups: ALB → app → database, each tier open only to the one before it. VPC across two availability zones.",
            nodes: [
              { id: "visitor", label: "Visitor", col: 0, row: 0 },
              { id: "alb", label: "Application Load Balancer", sublabel: "HTTP :80 · health check /healthz/", col: 1, row: 0 },
              { id: "r2", label: "Cloudflare R2", sublabel: "uploaded media", col: 0, row: 1 },
              { id: "asg", label: "Auto Scaling group", sublabel: "1–2 EC2 instances · Docker · gunicorn", col: 1, row: 1 },
              { id: "stripe", label: "Stripe Checkout", sublabel: "test mode", col: 2, row: 1 },
              { id: "rds", label: "RDS PostgreSQL 16", sublabel: "private subnets · single-AZ", col: 1, row: 2 },
            ],
            edges: [
              { from: "visitor", to: "alb", label: "HTTP :80" },
              { from: "alb", to: "asg", label: ":8000" },
              { from: "asg", to: "rds", label: ":5432" },
              { from: "asg", to: "r2", label: "S3 API" },
              { from: "asg", to: "stripe", label: "checkout", twoWay: true },
            ],
          },
        ],
        decisions: [
          "/healthz/ answers before host checks and never touches the database, so load-balancer probes reach it from a private IP and stay green during a database failover.",
          "Twelve-factor config: every setting comes from environment variables, SECRET_KEY and DATABASE_URL have no insecure fallback, and production security switches on by env var, so the same image runs over HTTP in a lab and HTTPS in production.",
          "Non-root python:3.12-slim container with gunicorn and WhiteNoise; migrations and collectstatic run at startup, so builds need no secrets.",
          "Self-healing recovery: a reconcile command checks every unconfirmed order against Stripe, confirming paid ones and clearing abandoned checkouts.",
        ],
      },
      limitations: [
        "Refunds are manual: cancelling emails the customer, and staff refund the deposit in the Stripe dashboard.",
        "Payments run in Stripe test mode only; it's a public demo and never processes real cards.",
      ],
    },
  },
  {
    slug: "devpilot",
    name: "DevPilot",
    categories: ["ai", "backend"],
    subtitle: "Ask questions about a codebase in plain English, with answers that cite the source files",
    summary:
      "A RAG assistant for GitHub repos: it indexes the code into pgvector and answers questions with clickable source citations.",
    tech: [
      "Java 21",
      "Spring Boot",
      "Spring AI",
      "PostgreSQL + pgvector",
      "Next.js",
      "React",
      "TypeScript",
      "Docker",
      "GitHub Actions",
    ],
    backdrop: "#0D9488",
    banner: {
      background: "#F0FDFA",
      logo: "devpilot",
      name: { fontFamily: "'Geist', system-ui, sans-serif", fontWeight: 600, color: "#0F172A", letterSpacing: -1 },
      line: {
        text: "Ask a codebase questions in plain English",
        fontFamily: "'Geist', system-ui, sans-serif",
        fontWeight: 400,
        color: "#475569",
      },
    },
    video: {
      src: devpilotVideo,
      description: "DevPilot demo: indexing a repository, asking a question in plain English and opening a cited file on GitHub.",
      note: "Recorded on a local copy indexing a small demo repository; the answer is real.",
      hasAudio: false,
    },
    images: [devpilotChat, devpilotOverview, devpilotRepositories],
    repoUrl: "https://github.com/mshirish/DevPilot",
    demoUrl: "https://dev-pilot-blush.vercel.app/login",
    wakeNote: "Free hosting: the first load can take 1–2 minutes.",
    demoNote:
      "Click “Try the live demo” on the sign-in page; no sign-up needed. If the day's free AI quota is used up, the demo says so; try again tomorrow.",
    warmupUrl: "https://dev-pilot-blush.vercel.app/api/auth/config",
    credits: {
      text: "Capstone project at Clark University, built with",
      people: [{ name: "Aashutosh Paneru", href: "https://github.com/Aashutosh17" }],
      detail:
        "Aashutosh built user management, GitHub OAuth sign-in and security, and the first indexing utilities with the pgvector setup.",
    },
    howItWorks: [
      "Connect: sign in with GitHub (or as a demo guest) and pick a repository.",
      "Index: files are fetched and filtered (no build output, lockfiles or files over 100 KB), split into token-sized chunks headed with their file path, embedded with Gemini, and stored in Postgres with pgvector.",
      "Retrieve: each question is embedded and matched against that repository's chunks only, taking the 8 closest by cosine distance from an HNSW index.",
      "Answer: Gemini writes the reply from those chunks, streamed token by token over server-sent events, with each source file shown as a clickable citation.",
    ],
    gallery: {
      title: "Screenshots",
      items: [
        {
          src: devpilotChat,
          alt: "DevPilot chat answering how demo mode limits visitor questions, with source-file chips below the answer",
          caption: "An answer with clickable source-file citations",
          width: 1600,
          height: 767,
        },
        {
          src: devpilotOverview,
          alt: "DevPilot workspace overview showing repository, ready, indexed-chunk and needs-attention counts",
          caption: "Workspace overview: 763 indexed code chunks",
          width: 1600,
          height: 776,
        },
        {
          src: devpilotRepositories,
          alt: "DevPilot repositories page listing synced GitHub repositories with their indexing status",
          caption: "Repositories synced from GitHub, with indexing status",
          width: 1600,
          height: 778,
        },
        {
          src: devpilotLanding,
          alt: "DevPilot landing page with Connect GitHub, Index with RAG and Ask anything feature cards",
          caption: "The landing page",
          width: 1275,
          height: 849,
        },
      ],
    },
    caseStudy: {
      overview:
        "Understanding an unfamiliar codebase means opening file after file to trace how one feature works. DevPilot connects to GitHub, indexes a repository, and answers questions about it in plain English, citing the files each answer came from.",
      built: [
        "The retrieval and chat pipeline: repository-scoped vector search, a prompt built from the matched chunks, answers streamed over SSE, and citation chips linking to the source files. The model call stops if the visitor leaves mid-answer.",
        "The indexing service and its recovery: jobs interrupted by a server restart are marked failed on startup, so a repository never stays stuck in “indexing”.",
        "A read-only demo mode: guest sessions without GitHub, one preset repository, no syncing or indexing for visitors, and question caps per visitor and per day to stay inside the free AI quota.",
        "Free-tier hosting on Vercel, Render and Neon: Vercel proxies the API and OAuth paths so the session cookie stays first-party, and the database pool can drop to zero so Neon can sleep.",
        "Gemini free-tier handling: embeddings throttled to 90 a minute, 30–120 second backoff on rate limits, and a clear message when the daily quota runs out.",
        "Integration tests for demo mode, question caps and chat-failure cleanup; GitHub Actions builds and tests the backend against Postgres with pgvector and builds the frontend.",
      ],
      cloud: {
        views: [
          {
            id: "arch",
            tabLabel: "Architecture",
            title: "Vercel + Render + Neon",
            caption: "Everything runs on free tiers. The browser only ever talks to Vercel.",
            nodes: [
              { id: "browser", label: "Browser", col: 0, row: 0 },
              { id: "vercel", label: "Vercel", sublabel: "Next.js · proxies /api and OAuth", col: 1, row: 0 },
              { id: "render", label: "Render", sublabel: "Spring Boot · Spring AI · Java 21", col: 1, row: 1 },
              { id: "neon", label: "Neon", sublabel: "Postgres + pgvector", col: 0, row: 2 },
              { id: "gemini", label: "Google Gemini", sublabel: "embeddings + chat · free tier", col: 1, row: 2 },
              { id: "github", label: "GitHub API", sublabel: "OAuth + repository files", col: 2, row: 2 },
            ],
            edges: [
              { from: "browser", to: "vercel", label: "HTTPS" },
              { from: "vercel", to: "render", label: "proxied /api, /oauth2" },
              { from: "render", to: "neon", label: "JDBC" },
              { from: "render", to: "gemini", label: "OpenAI-compatible API" },
              { from: "render", to: "github", label: "REST" },
            ],
          },
        ],
        decisions: [
          "Same-origin by proxy: browsers don't send cookies to a different site on API calls, so Vercel forwards the backend's paths instead of the app needing a custom domain.",
          "GitHub OAuth tokens are encrypted at rest, and the demo asks GitHub only for read:user.",
          "Embeddings are stored at 1536 dimensions so pgvector's HNSW index can be used (it supports up to 2000).",
        ],
      },
      limitations: [
        "The demo is read-only: one preloaded repository and a few questions per visitor.",
        "Answers depend on Gemini's free daily quota; when it runs out, the demo asks visitors to come back tomorrow.",
        "Indexing runs in memory on a single backend instance: a restart stops the job, which is then marked failed so it can be retried.",
      ],
    },
  },
  {
    slug: "cityfix-ai",
    name: "CityFix AI",
    subtitle: "Residents report city problems with a photo; staff see AI-scored priorities",
    summary:
      "A civic reporting platform: GPT-4o Vision classifies each photo report and scores its urgency, impact and priority, and city staff see every report's priority on a dashboard.",
    highlight: "2nd of 15 teams · Clark IEEE Hackathon 2026",
    categories: ["ai", "hackathon"],
    tech: ["Next.js 14", "TypeScript", "Supabase PostgreSQL", "OpenAI GPT-4o", "Zod", "Leaflet", "Tailwind CSS"],
    backdrop: "#1D4ED8",
    banner: {
      background: "linear-gradient(135deg, #EFF6FF, #DBEAFE)",
      logo: "cityfix-ai",
      name: { fontFamily: "'Inter', system-ui, sans-serif", fontWeight: 700, color: "#1E3A8A" },
      line: {
        text: "Report city problems with a photo",
        fontFamily: "'Inter', system-ui, sans-serif",
        fontWeight: 400,
        color: "#334155",
      },
    },
    images: [],
    repoUrl: "https://github.com/adnannazirahmed/CityFixAI",
    // demoUrl: add once hosted
    video: {
      src: cityfixVideo,
      description: "CityFix AI demo: a pothole photo report, its GPT-4o urgency, impact and priority scores, the staff dashboard and the public issue map.",
      note: "Demo mode: a saved GPT-4o result, no live AI calls.",
      hasAudio: false,
    },
    credits: {
      text: "Built in 24 hours at the Clark IEEE Hackathon, April 2026, with",
      people: [
        { name: "Adnan", href: "https://github.com/adnannazirahmed" },
        { name: "Rojesh", href: "https://github.com/Rjshrestha" },
      ],
    },
    howItWorks: [
      "Report: a resident uploads a photo, pins the location and describes the issue, or reports through a chat in one of 8 languages.",
      "Analyze: GPT-4o Vision classifies the issue from what the photo shows, flags a mismatch with the description, and returns severity, scores and a formal civic summary as JSON validated with Zod.",
      "Score: each report's urgency, impact and priority are the average of GPT-4o's scores and rule-based ones. The rule-based priority is 60% urgency and 40% impact, with boosts near schools, hospitals and transit stops, for duplicate reports of the same issue within 300 m, for days unresolved, and for accessibility hazards.",
      "Act: staff see each report's priority on a dashboard, newest first, with critical reports in an alerts box, a map, duplicate clusters and an equity heatmap of neighborhoods with many unresolved issues.",
    ],
    caseStudy: {
      overview:
        "City issue reporting runs on hotlines and web forms that produce vague complaints, so staff spend their time triaging instead of fixing. CityFix AI turns a resident's photo into a report scored for urgency, impact and priority, so staff can see what needs attention first.",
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
  {
    slug: "carttweak",
    name: "CartTweak",
    categories: ["hackathon", "backend"],
    subtitle: "Rates a grocery haul and suggests swaps that fit a nutrition goal and a budget",
    summary:
      "Upload a Kroger receipt or a list: CartTweak scores the haul's nutrition and suggests up to two swaps within your budget.",
    highlight: "1st of 15 teams · Hack4Good 2026",
    tech: [
      "TypeScript",
      "React",
      "Vite",
      "Hono",
      "Node.js",
      "Tesseract.js",
      "Vitest",
      "Kroger API",
      "USDA FoodData Central",
    ],
    backdrop: "#0E6B4E",
    banner: {
      background: "#FBFAF6",
      name: {
        fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
        fontWeight: 900,
        color: "#141414",
        letterSpacing: -1.5,
      },
      rule: { width: 48, height: 5, radius: 3, color: "#0E6B4E" },
      line: {
        text: "Grocery swaps for your nutrition goal and budget",
        fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
        fontWeight: 400,
        color: "#45453F",
      },
    },
    images: [],
    repoUrl: "https://github.com/mshirish/carttweak",
    video: {
      src: carttweakVideo,
      description: "CartTweak launch video: a shopping list, nutrition goals, a budget and a suggested swap.",
      note: "Launch video: illustrative nutrition and prices, sample data.",
      hasAudio: true,
    },
    credits: {
      text: "Built at Hack4Good (Clark Computing Club, Clark University), November 2026, with",
      people: [{ name: "Adnan" }, { name: "Dikshya" }, { name: "Rojesh" }],
    },
    howItWorks: [
      "Start with what you buy: photograph a Kroger receipt, upload its PDF, paste a list or try the demo list.",
      "Check what was read: the receipt is read in the browser, and every line is confirmed before anything is matched.",
      "Match: items are matched to products at the chosen Kroger store, and nutrition comes from USDA FoodData Central by barcode.",
      "Score and swap: the haul gets a nutrition score out of 100, then up to two swaps that fit the goal and budget, compared per 100 g and by checkout price.",
    ],
    caseStudy: {
      overview:
        "Healthier groceries are hard to pick in the aisle: labels use different serving sizes, and the better option might cost more. CartTweak reads what you already buy, scores it, and suggests up to two swaps that move you toward one goal (more fiber or protein, less added sugar or sodium) without breaking your trip budget.",
      built: [
        "The swap engine: same-kind-of-food groups, goal thresholds, ranking within a whole-trip budget, and checkout cost in whole packages at regular price, with promotions shown separately and money kept in integer cents.",
        "Strict data matching: a packaged product gets nutrition only when its Kroger barcode and a USDA record normalize to the same GTIN-14 with a valid check digit; unknown values stay unknown, never zero.",
        "A haul score out of 100 from the original 2017 Nutri-Score algorithm, weighted by what was spent, with a low-confidence flag when too little of the haul can be scored.",
        "Receipt reading in the browser with Tesseract: deskewing, side-by-side receipt splitting and Kroger abbreviation expansion, then a check screen where the shopper confirms each line. Payment and ID lines are removed.",
        "A Hono API that is the only place the Kroger and USDA keys live, with a disk cache, adaptive concurrency and progress updates for slow first runs.",
        "300 tests in Vitest, including ones replayed from recorded live API responses.",
      ],
      cloud: {
        views: [
          {
            id: "arch",
            tabLabel: "Architecture",
            title: "Browser + Hono API",
            caption: "Receipt images stay in the browser; only confirmed item lines reach the API.",
            nodes: [
              { id: "browser", label: "Browser", sublabel: "React · Vite · Tesseract.js OCR", col: 0, row: 0 },
              { id: "api", label: "CartTweak API", sublabel: "Hono · Node.js · disk cache", col: 1, row: 0 },
              { id: "kroger", label: "Kroger API", sublabel: "store products, prices, sizes", col: 2, row: 0 },
              { id: "usda", label: "USDA FoodData Central", sublabel: "nutrition by barcode", col: 1, row: 1 },
            ],
            edges: [
              { from: "browser", to: "api", label: "item lines" },
              { from: "api", to: "kroger", label: "OAuth · product search" },
              { from: "api", to: "usda", label: "barcode lookup" },
            ],
          },
        ],
        decisions: [
          "Images never leave the device: OCR runs client-side and only the confirmed lines are sent.",
          "API keys exist only on the server; the browser never calls Kroger or USDA directly.",
          "Store-specific code sits behind a ChainAdapter and a receipt-parser registry, so another chain can be added without touching the engine.",
        ],
      },
      limitations: [
        "Kroger only for now, with prices from the selected Kroger store.",
        "Uses the original 2017 Nutri-Score; US labels don't list fruit and vegetable content, so it counts as zero except for fresh produce.",
        "Some USDA label records are years old; the app flags them as possibly outdated.",
      ],
    },
  },
]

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

export type ProjectCategory = "cloud" | "backend" | "frontend" | "ai" | "hackathon"

/** Text style on a project banner. Font families must be loaded in apps/projects/banner/fonts.ts. */
export interface BannerText {
  fontFamily: string
  fontWeight: number
  color: string
  /** Letter spacing in px at the banner's design size (480px wide); scales with the banner */
  letterSpacing?: number
}

/** Logos drawn in assets/projects/logos.tsx (shared by the desktop and the phone) */
export type BannerLogoId = "devpilot" | "cityfix-ai"

/**
 * The 16:9 card drawn in code for each project (ProjectBanner): the card image, the
 * video's placeholder before it plays, and PlainSite's picture. Sizes are at 480px wide.
 */
type ProjectBanner = {
  /** Any CSS background, e.g. a colour or a gradient */
  background: string
  /** Short line between the name and the tagline */
  rule?: { width: number; height: number; radius?: number; color: string }
  /** One line under the name */
  line: BannerText & { text: string }
} & (
  | {
      /** A logo left of the name */
      logo?: BannerLogoId
      name: BannerText
    }
  | {
      /** This site: the BrandMark and the Wordmark in place of a logo and name */
      brand: true
    }
)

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
    /**
     * Length in whole seconds, read from the file (ffprobe); a unit test checks it still matches.
     * The phone shows it on the banner without loading any of the video.
     */
    duration: number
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
    slug: "shirish-xp",
    name: "Shirish XP",
    categories: ["cloud", "frontend"],
    subtitle: "This portfolio: a Windows XP–style desktop that runs in your browser",
    summary:
      "My portfolio as a desktop in the browser, with windows, a taskbar, a Start menu and apps for my projects, résumé and contact.",
    tech: ["React", "TypeScript", "Vite", "Zustand", "Playwright", "Terraform", "AWS", "GitHub Actions", "Python"],
    backdrop: "#1F4FC4",
    banner: {
      background: "linear-gradient(180deg, #3A6FD8, #1F4FC4)",
      brand: true,
      line: {
        text: "My portfolio as a desktop in your browser",
        fontFamily: "Tahoma, Verdana, 'Segoe UI', sans-serif",
        fontWeight: 400,
        color: "#DCE6FF",
      },
    },
    images: [],
    repoUrl: "https://github.com/mshirish/shirish-xp",
    // demoUrl ("You're using it") and architecture views: add in Prompts 10 and 11
    howItWorks: [
      "Boot and log in: a short start-up screen, then a Windows XP–style login.",
      "Open apps: each icon opens a window, and apps load only when needed.",
      "Content: every project, skill and term comes from one set of data files.",
      "Deploy: every change to main is tested, built and published to AWS automatically.",
    ],
    caseStudy: {
      overview:
        "Most portfolios are a scrolling page. I wanted visitors to explore my work the way they'd explore a computer: open windows, browse projects, read my résumé and send a message from an email app. It's also a real cloud project, hosted on [AWS](term:aws) and deployed automatically.",
      built: [
        "A window manager: drag, resize, minimize and maximize windows, with a taskbar and Start menu.",
        "Eight apps that load only when opened, keeping the first download around 125 KB.",
        "AWS hosting with [Terraform](term:terraform): [S3](term:s3) and [CloudFront](term:cloudfront), deployed by [GitHub Actions](term:github-actions) without stored keys.",
        "A contact form running on [API Gateway](term:api-gateway), [Lambda](term:lambda) and [SES](term:ses).",
        "A simple one-page version for phones and search engines, generated from the same content.",
        "Over 200 unit tests and 50 end-to-end tests.",
        "Built spec-first with Claude Code as the coding agent: I wrote the spec, made the design and architecture decisions, and reviewed every change.",
      ],
      cloud: {
        views: [],
        decisions: [
          "All artwork, icons and sounds are original.",
          "Links like #/projects/devpilot open any window directly and need no server routing.",
          "Keyboard and screen-reader friendly, and it respects reduced-motion settings.",
        ],
      },
      limitations: ["Window layout resets when the page reloads, by design."],
    },
  },
  {
    slug: "levant-table",
    name: "Levant Table",
    categories: ["cloud", "backend"],
    subtitle: "Online ordering for a grocery, bakery, butcher and caterer",
    summary:
      "Online ordering with [Stripe](term:stripe) deposits and pickup scheduling for a four-department food store.",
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
      description:
        "Levant Table demo: browsing the menu, adding to the cart, choosing a pickup date and paying the deposit with Stripe in test mode.",
      note: "Recorded on a local copy with placeholder store data and Stripe test mode.",
      hasAudio: false,
      duration: 30,
    },
    images: [levantTable1, levantTable2, levantTable3],
    repoUrl: "https://github.com/mshirish/Store-Website",
    demoUrl: "https://levant-table.onrender.com",
    demoNote: "Stripe test mode: card 4242 4242 4242 4242, any future date, any CVC.",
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
          caption: "Self-healing: after an instance was terminated, the Auto Scaling group launched a replacement",
          width: 1200,
          height: 245,
        },
      ],
    },
    caseStudy: {
      overview:
        "A fictional family store took cake and catering orders by phone, so orders got missed and large ones never showed up. Now customers order online, pay a deposit to confirm, and pick a pickup time. Staff manage every order from one admin page.",
      built: [
        "Secure Stripe payments: every order is confirmed exactly once, even if the customer closes the browser.",
        "A database for four product types priced differently: by size, by pound, by unit and by tray.",
        "Orders save their prices and pickup time at checkout, so later product edits never change past orders.",
        "Pickup times calculated from store hours and holidays.",
        "31 automated tests covering payments and tax math.",
      ],
      cloud: {
        views: [
          {
            id: "live",
            tabLabel: "Live today",
            title: "Render + Neon",
            caption:
              "The live demo runs on free hosting: [Render](term:render) for the app, [Neon](term:neon) for the database, [Cloudflare R2](term:cloudflare-r2) for images.",
            nodes: [
              { id: "visitor", label: "Visitor", col: 0, row: 0 },
              {
                id: "render",
                label: "Render web service",
                sublabel: "Docker · gunicorn · Django · WhiteNoise",
                col: 1,
                row: 0,
              },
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
              "Built on [AWS](term:aws) with [Terraform](term:terraform), tested end to end, then shut down to save cost. One command rebuilds it.",
            note: "Each layer only accepts traffic from the layer in front of it, across two [availability zones](term:availability-zone).",
            nodes: [
              { id: "visitor", label: "Visitor", col: 0, row: 0 },
              {
                id: "alb",
                label: "Application Load Balancer",
                sublabel: "HTTP :80 · health check /healthz/",
                col: 1,
                row: 0,
              },
              { id: "r2", label: "Cloudflare R2", sublabel: "uploaded media", col: 0, row: 1 },
              {
                id: "asg",
                label: "Auto Scaling group",
                sublabel: "1–2 EC2 instances · Docker · gunicorn",
                col: 1,
                row: 1,
              },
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
          "A [health check](term:health-check) that doesn't depend on the database, so the [load balancer](term:load-balancer) keeps serving during a database failover.",
          "All settings come from environment variables, so one [container](term:container) image runs in testing and production.",
          "A non-root [Docker](term:docker) container with no secrets baked into the build.",
        ],
      },
      limitations: [
        "Refunds are done by hand in the Stripe dashboard.",
        "Payments run in Stripe test mode only, since it's a public demo.",
      ],
    },
  },
  {
    slug: "devpilot",
    name: "DevPilot",
    categories: ["ai", "backend"],
    subtitle: "Ask questions about a codebase in plain English; every answer shows its source files",
    summary:
      "An AI assistant for [GitHub](term:github) repositories. It reads the code and answers questions about it, linking to the files it used.",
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
      description:
        "DevPilot demo: indexing a repository, asking a question in plain English and opening a cited file on GitHub.",
      note: "Recorded on a local copy indexing a small demo repository; the answer is real.",
      hasAudio: false,
      duration: 30,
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
    },
    howItWorks: [
      "Connect: sign in with GitHub and pick a repository.",
      "Index: the code is split into small pieces and stored in a searchable database ([Postgres](term:postgresql) with [pgvector](term:pgvector)).",
      "Ask: your question is matched to the most relevant pieces of code.",
      "Answer: [Google's Gemini](term:gemini) writes the answer live, with each source file as a clickable link.",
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
        "Learning a new codebase means opening file after file to see how one feature works. DevPilot connects to GitHub, reads a repository, and answers questions about it in plain English, with links to the files behind each answer.",
      built: [
        "The question-and-answer pipeline: finds the right code, builds the AI prompt and streams the answer live.",
        "Reliable indexing: if the server restarts mid-job, the repository is marked failed and can be retried instead of getting stuck.",
        "A free public demo: guest sign-in, one sample repository and daily question limits that keep it within the free AI quota.",
        "Free hosting on [Vercel](term:vercel), [Render](term:render) and [Neon](term:neon), with automated tests in [GitHub Actions](term:github-actions).",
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
          "The frontend forwards [API](term:api) calls to the backend, so sign-in works without a custom domain.",
          "GitHub sign-in tokens are encrypted in the database, and the demo only asks for basic profile access.",
          "Free-tier AI limits are handled with automatic retries and a clear message when the daily quota runs out.",
        ],
      },
      limitations: [
        "The demo is read-only: one sample repository and a few questions per visitor.",
        "When the free daily AI quota runs out, the demo asks visitors to come back tomorrow.",
        "Indexing runs on a single server; a restart stops the job, which can then be retried.",
      ],
    },
  },
  {
    slug: "cityfix-ai",
    name: "CityFix AI",
    subtitle: "Residents report city problems with a photo; staff see AI-scored priorities",
    summary:
      "A city reporting app: residents send a photo of a problem, and AI scores how urgent it is so staff can see what matters most.",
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
      description:
        "CityFix AI demo: a pothole photo report, its GPT-4o urgency, impact and priority scores, the staff dashboard and the public issue map.",
      note: "Demo mode: a saved GPT-4o result, no live AI calls.",
      hasAudio: false,
      duration: 30,
    },
    credits: {
      text: "Built in 24 hours at the Clark IEEE Hackathon (April 2026), in a team of 3 with",
      people: [
        { name: "Adnan", href: "https://github.com/adnannazirahmed" },
        { name: "Rojesh", href: "https://github.com/Rjshrestha" },
      ],
    },
    howItWorks: [
      "Report: a resident uploads a photo and pins the location, or describes the problem in a chat in one of 8 languages.",
      "Analyze: AI ([GPT-4o](term:gpt-4o)) identifies the problem from the photo and flags when it doesn't match the description.",
      "Score: each report gets urgency, impact and priority scores, combining the AI's view with rules such as being near a school or hospital.",
      "Act: staff see every report's priority on a dashboard, with urgent ones highlighted and a map of all issues.",
    ],
    caseStudy: {
      overview:
        "Cities collect problem reports through hotlines and web forms, and staff spend hours sorting vague complaints. CityFix AI turns a resident's photo into a scored report, so staff can quickly see which problems are most urgent.",
      built: [
        "The multilingual chat: residents report in any of 8 languages; the AI asks follow-up questions and writes a clear report for staff.",
        "Photo assessment: AI reads the photo and rates severity, with keyword rules as a backup when no AI key is set.",
        "Location-aware scoring: reports near schools, hospitals and bus stops score higher.",
        "The [PostgreSQL](term:postgresql) database design for reports, duplicates and status history.",
      ],
      limitations: [
        "Not hosted yet; it runs in a demo mode with 25 sample reports.",
        "Schools, hospitals and bus stops are sample locations, not real city data.",
        "Staff sign in with one shared admin login.",
      ],
    },
    draft: true, // [CONFIRM] remove after checking "built" reflects your part
  },
  {
    slug: "carttweak",
    name: "CartTweak",
    categories: ["hackathon", "backend"],
    subtitle: "Scores your groceries and suggests healthier swaps within your budget",
    summary:
      "Upload a Kroger receipt or a shopping list. CartTweak scores how healthy it is and suggests up to two swaps that fit your goal and budget.",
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
      duration: 20,
    },
    credits: {
      text: "Built at Hack4Good (Clark University), November 2026, in a team of 4 with",
      people: [{ name: "Adnan" }, { name: "Dikshya" }, { name: "Rojesh" }],
    },
    howItWorks: [
      "Add groceries: photograph a Kroger receipt, upload a PDF or paste a list.",
      "Confirm: the receipt is read in your browser, and you check each item.",
      "Match: items are matched to Kroger products and USDA nutrition data.",
      "Swap: you get a health score out of 100 and up to two swaps that fit your goal and budget.",
    ],
    caseStudy: {
      overview:
        "Picking healthier groceries in the store is hard: labels use different serving sizes, and the better option may cost more. CartTweak reads what you already buy, scores it, and suggests up to two swaps toward one goal, like more protein or less sugar, without going over budget.",
      built: [
        "The swap engine: finds similar foods that meet your goal and fit your whole-trip budget, with prices tracked exactly to the cent.",
        "Strict product matching: nutrition shows only when the barcode matches USDA data exactly; unknown values stay unknown.",
        "A health score out of 100 based on Nutri-Score, weighted by what you spent.",
        "Receipt reading in the browser ([Tesseract OCR](term:ocr)), so receipt images never leave your device.",
        "A backend [API](term:api) ([Hono](term:hono)) that keeps the Kroger and USDA keys private, with 300 automated tests.",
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
          "Receipt images never leave your device; only the confirmed item lines are sent.",
          "API keys live only on the server; the browser never calls Kroger or USDA directly.",
          "Store-specific code is kept separate, so other grocery chains can be added later.",
        ],
      },
      limitations: [
        "Works with Kroger only for now.",
        "Uses the 2017 Nutri-Score; US labels don't list fruit and vegetable content, so only fresh produce gets that credit.",
        "Some USDA records are old; the app flags them as possibly outdated.",
      ],
    },
  },
]

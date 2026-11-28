export const site = {
  name: "Shirish Maharjan",
  /** Short first name for OS copy ("Welcome", prompt paths). */
  shortName: "Shirish",
  role: "Cloud & Backend Engineer",
  status: "Open to work",
  location: "Worcester, MA",
  email: "mshirish2002@gmail.com",
  tagline: "Cloud & Backend Engineer",
  bio: "I'm a Cloud & Backend Engineer. I build APIs, design SQL databases, and run them on AWS with Terraform, containers and CI/CD. I'm finishing my MS in Computer Science at Clark University (December 2026) and hold the AWS Solutions Architect – Associate certification.",
  description:
    "Portfolio of Shirish Maharjan, a Cloud & Backend Engineer working on APIs, SQL and AWS infrastructure, and an MS Computer Science student at Clark University.",
  contactHeadline: "Let's work together.",
  /** Second line under pinned Start menu items */
  startMenu: {
    projects: "View my work",
    contact: "Send me a message",
  },
  /** Tray balloon shown once per session */
  balloon: {
    title: "Welcome to Shirish XP",
    body: "This portfolio works like a desktop: double-click an icon or open the Start menu.",
    linkPrefix: "Get started:",
    linkLabel: "About Me",
  },
  /** About Me window. Paragraphs marked [TODO] are Shirish's to write. */
  about: {
    heading: "About Me",
    address: "About Me",
    status: "Learn more about Shirish",
    panes: {
      social: "Social Links",
      skills: "Skills",
      certifications: "Certifications",
      credentialLink: "View credential",
    },
    sections: {
      experience: "Experience",
      education: "Education",
    },
    /** Each paragraph gets a small illustration beside it (see AboutIllustration). */
    paragraphs: [
      {
        illustration: "cloud",
        text: "I'm Shirish, a Cloud & Backend Engineer. I build APIs, design SQL databases, and run them on AWS with Terraform, containers and CI/CD. I hold the AWS Solutions Architect – Associate certification.",
      },
      {
        illustration: "server",
        text: "[TODO] How you got into backend and DevOps work: the Clover Tech Nepal internship, shipping APIs at AMNIL Technologies, what you enjoy about it.",
      },
      {
        illustration: "graduation",
        text: "[TODO] Studying: your bachelor's at Islington College (London Metropolitan University), then the MS in Computer Science at Clark University (December 2026), and what you're focusing on there.",
      },
      {
        illustration: "rocket",
        text: "[TODO] What you're looking for next and how you like to work. End with an invitation to open My Projects or Contact Me.",
      },
    ],
  },
  /** My Projects window: a dark website inside a browser window. */
  projectsPage: {
    /** Address bar base; a project page appends `/<slug>`. */
    address: "https://shirish.xp/projects",
    status: {
      home: "Select a project to view",
      project: "Done",
      notFound: "Cannot find the page",
    },
    heading: "Projects",
    search: {
      label: "Search projects by name or tech",
      placeholder: "Search",
    },
    filtersLabel: "Filter projects",
    filters: {
      all: "All",
      cloud: "Cloud",
      backend: "Backend",
      ai: "AI",
      hackathon: "Hackathon",
    },
    empty: "No projects match your search.",
    showAll: "Show all projects",
    media: {
      image: "image",
      images: "images",
      video: "video",
      screenshot: "Screenshot",
      gallery: "Images",
      previous: "Previous image",
      next: "Next image",
      fullSize: "(full size, opens in a new tab)",
    },
    draft: "Draft",
    links: {
      demo: "Live demo",
      demoSoon: "Live demo · soon",
      repo: "Repo",
    },
    sections: {
      howItWorks: "How it works",
      caseStudy: "Case study",
      overview: "Overview",
      built: "What I built",
      architecture: "Architecture",
      cloud: "Cloud & operations",
      decisions: "Key decisions",
      credits: "Credits",
      limitations: "Known limitations",
      tech: "Tech",
    },
    tabsLabel: "Deployment",
    newTab: "(opens in a new tab)",
    notFound: {
      title: "The page cannot be displayed",
      body: "There is no project at this address. It may have been renamed or removed.",
      link: "Go to all projects",
    },
  },
  /** Login screen copy */
  login: {
    prompt: "To begin, click on Shirish Maharjan to log in",
    footer: [
      "After you log on, the system's yours to explore.",
      "Every window holds a piece of my work.",
    ],
  },
}

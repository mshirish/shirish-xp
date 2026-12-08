export const site = {
  name: "Shirish Maharjan",
  /** Short first name for OS copy ("Welcome", prompt paths). */
  shortName: "Shirish",
  role: "Cloud & Backend Engineer",
  status: "Open to work",
  location: "Worcester, MA",
  email: "mshirish2002@gmail.com",
  tagline: "Cloud & Backend Engineer",
  bio: "I'm a Cloud & Backend Engineer. I can build APIs, design databases, and deploy applications on AWS with Terraform. I'm finishing my MS in Computer Science at Clark University (December 2026) and hold certificates from AWS and HashiCorp.",
  description:
    "Portfolio of Shirish Maharjan, a Cloud & Backend Engineer working on APIs, SQL and AWS infrastructure, and an MS Computer Science student at Clark University.",
  contactHeadline: "Let's work together.",
  /** Screen-reader text on every link that opens a new tab. */
  newTab: "(opens in a new tab)",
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
    /** Cross-promotion of the phone version, once per browser session. */
    phone: {
      text: "On your phone? This site turns into a completely different OS.",
      scanQr: "Scan QR code",
      preview: "Preview here",
    },
  },
  /** The "Scan QR code" dialog from the balloon. */
  qrDialog: {
    title: "Try it on your phone",
    qrLabel: "QR code for {url}",
    ok: "OK",
  },
  /** About Me window. */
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
    /**
     * Each paragraph gets a small illustration beside it on the desktop (see AboutIllustration).
     * On the phone each one is its own section: `title` is its heading and `icon` picks the phone's
     * own glossy icon (src/phone/icons/about/).
     * Inline links: `[label](project:<slug>)` opens a project page, `[label](app:<id>)` opens an app.
     * `intro` paragraphs repeat the bio, so PlainSite (which shows the bio) skips them.
     */
    paragraphs: [
      {
        illustration: "cloud",
        title: "About",
        icon: "cloud",
        intro: true,
        text: "I'm Shirish, a Cloud & Backend Engineer. I can build [APIs](term:api), design databases, and deploy applications on [AWS](term:aws) with [Terraform](term:terraform). I hold certificates from AWS and HashiCorp.",
      },
      {
        illustration: "server",
        title: "How I got here",
        icon: "gear",
        text: "My first experience with DevOps was an internship at Clover Tech Nepal, where I helped [containerize](term:container) [.NET Core](term:aspnet-core) services and move their releases into a [GitHub Actions](term:github-actions) pipeline, taking deployments from about an hour to 15 minutes. At AMNIL Technologies, I focused on backend development: building ASP.NET Core APIs for a healthcare platform, delivering a biometric verification system for a bank, and adding features to a .NET mobile app with 2,000+ active users. I find it most rewarding to take something slow, manual, or brittle and make it fast, automatic, and reliable.",
      },
      {
        illustration: "graduation",
        title: "Education",
        icon: "graduation",
        text: "I graduated with a Bachelor of Information Technology from Islington College (affiliated with London Metropolitan University) in Kathmandu. I'm currently pursuing an MS in Computer Science at Clark University (graduating December 2026). Throughout my studies, I've built depth in backend, DevOps, cloud, and automation.",
      },
      {
        illustration: "trophy",
        title: "Hackathons",
        icon: "trophy",
        text: "Outside of school, you can find me at hackathons, where I placed 1st of 15 teams at Hack4Good with [CartTweak](project:carttweak) and 2nd of 15 at the Clark IEEE Hackathon with [CityFix AI](project:cityfix-ai).",
      },
      {
        illustration: "rocket",
        title: "What I'm looking for",
        icon: "briefcase",
        text: "I would love to work on cloud, DevOps, or backend engineering, owning a service from its API down to the infrastructure it is deployed on. I like small, reviewable changes, [infrastructure as code](term:iac), and documentation detailed enough that the next person doesn't have to ask. Open [My Projects](app:projects) to see what I've built, or [Contact Me](app:contact) to reach out.",
      },
    ],
  },
  /** My Projects window: an XP-era web page inside a browser window. */
  projectsPage: {
    /** Address bar base; a project page appends `/<slug>`. */
    address: "https://shirish.xp/projects",
    status: {
      home: "Select a project to view",
      project: "Done",
      notFound: "Cannot find the page",
    },
    heading: "Projects",
    /** After the name in the page header: "Shirish Maharjan · Projects" */
    section: "Projects",
    search: {
      label: "Search projects by name or tech",
      placeholder: "Search projects or tech",
      button: "Search",
    },
    /** Muted text beside the grid heading */
    count: { one: "1 project", other: "{count} projects" },
    hoverHint: "hover a card to preview its video",
    filtersLabel: "Filter projects",
    /** The blue task pane on the left */
    panes: {
      label: "Project tasks and places",
      places: "Other places",
      tasks: "Project tasks",
      openDemo: "Open the live demo",
      viewSource: "View source on GitHub",
      backToAll: "Back to all projects",
      details: "Details",
    },
    breadcrumb: "Breadcrumb",
    /** Bold lead-in of the demo and wake notes */
    noteLabel: "Note:",
    filters: {
      all: "All projects",
      cloud: "Cloud",
      backend: "Backend",
      frontend: "Frontend",
      ai: "AI",
      hackathon: "Hackathon",
    },
    empty: "No projects match your search.",
    showAll: "Show all projects",
    media: {
      image: "image",
      images: "images",
      /** Badge on a card's banner: "1 Video" */
      video: "Video",
      /** On the banner while the video isn't playing; followed by the video's description for screen readers */
      play: "Play video",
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
    /** Project page sections, in page order (Screenshots sits under the video). */
    sections: {
      screenshots: "Screenshots",
      overview: "What it is",
      built: "What I built",
      howItWorks: "How it works",
      tech: "Tech",
      architecture: "Architecture",
      decisions: "Design decisions",
      limitations: "Limitations",
      credits: "Credits",
    },
    tabsLabel: "Deployment",
    notFound: {
      title: "The page cannot be displayed",
      body: "There is no project at this address. It may have been renamed or removed.",
      link: "Go to all projects",
    },
  },
  /** My Resume window: a PDF viewer. Versions and files are in `resume.ts`. */
  resumePage: {
    versionLabel: "Version:",
    download: "Download",
    openInNewTab: "Open in new tab",
    frameTitle: "Resume PDF",
    /** The phone's single row when there's one version. */
    phoneRow: "Shirish Maharjan — {version} résumé (PDF)",
    status: "Shirish Maharjan — {version} resume",
    loading: "Opening {version} resume…",
    missing: {
      title: "The resume isn't available right now",
      body: "Email me and I'll send it over.",
      status: "File not found",
    },
  },
  /** Contact Me window: an e-mail compose window. Limits match the contact API. */
  contactPage: {
    to: "Shirish Maharjan <mshirish2002@gmail.com>",
    labels: { to: "To:", from: "From:", subject: "Subject:", message: "Message" },
    placeholders: {
      from: "Your email address",
      subject: "Subject of your message",
      message: "Write your message here",
    },
    toolbar: {
      send: "Send Message",
      newMessage: "New Message",
      cut: "Cut",
      copy: "Copy",
      paste: "Paste",
      linkedin: "LinkedIn",
    },
    status: {
      idle: "Compose a message to Shirish",
      sending: "Sending message…",
      sent: "Message sent. Thanks, I'll reply by email.",
      error: "The message could not be sent. Try again, or email mshirish2002@gmail.com.",
      invalid: "Check the highlighted fields.",
    },
    errors: {
      fromRequired: "Enter your email address.",
      fromInvalid: "Enter a valid email address, like name@example.com.",
      subjectRequired: "Enter a subject.",
      subjectTooLong: "The subject can be at most {max} characters.",
      messageRequired: "Write a message.",
      messageTooLong: "The message can be at most {max} characters.",
    },
    /** Visually hidden label for the honeypot field. People never see or fill it. */
    honeypotLabel: "Leave this field empty",
    /**
     * A production build without the contact API (desktop and phone). Followed by site.email as a
     * mailto link; Send is disabled.
     */
    unavailable: "The contact form isn't available right now. Email me at",
  },
  /**
   * Command Prompt. `{name}`, `{app}`, `{list}` etc. are filled in by `features/cmd/commands.ts`.
   * The prompt path is built from `shortName`: `C:\Users\Shirish>`.
   */
  cmd: {
    banner: ["Shirish XP [Version 1.0.2026]", "(C) Shirish Maharjan. All rights reserved."],
    /** `ver` in a release build; other builds print the banner's first line. */
    releaseVersion: "Shirish XP [Version {date} ({sha})]",
    inputLabel: "Command",
    outputLabel: "Command Prompt output",
    notRecognized: [
      "'{name}' is not recognized as an internal or external command,",
      "operable program or batch file.",
    ],
    help: {
      intro: "Available commands:",
      outro: "Up and Down recall commands. Tab completes names.",
      commands: {
        help: "Lists the available commands.",
        whoami: "Shows who I am, what I do and where I am.",
        projects: "Lists my projects.",
        open: "Opens an app. Example: open projects",
        resume: "Opens my resume.",
        contact: "Opens a window to send me a message.",
        ver: "Shows the Shirish XP version.",
        cls: "Clears the screen.",
        exit: "Closes the Command Prompt.",
        wallpaper: "Lists desktop backgrounds or sets one. Example: wallpaper 3",
        define: "Explains a tool or term. Example: define terraform",
        glossary: "Opens the Glossary of tools and terms.",
      },
    },
    whoami: {
      name: "Name",
      role: "Role",
      location: "Location",
      status: "Status",
    },
    projects: {
      intro: "Projects:",
      hint: 'Type "open projects" to browse them, or "open projects <slug>" to view one.',
    },
    open: {
      usage: "Usage: open <app>",
      apps: "Apps: {list}",
      opening: "Opening {app}...",
      unknownApp: 'The system cannot find the app "{name}".',
      unknownProject: 'The system cannot find the project "{name}". Type "projects" to list them.',
    },
    resume: {
      opening: "Opening My Resume ({version})...",
      unknownVersion: 'There is no resume version "{name}". Versions: {list}.',
    },
    wallpaper: {
      intro: "Desktop backgrounds:",
      current: "(current)",
      hint: 'Type "wallpaper <number>" to set one.',
      set: "Desktop background changed to {title}.",
      unknown: 'There is no background "{name}". Type "wallpaper" to list them.',
      /** Under the list: portrait photos are in My Pictures but can't be backgrounds. */
      portraitNote: "Portrait photos are in My Pictures but can't be backgrounds.",
    },
    define: {
      usage: "Usage: define <term>",
      notFound: 'No definition found. Type "glossary" to browse.',
    },
    contact: {
      opening: "Opening Contact Me...",
      email: "Or email me at {email}.",
    },
  },
  /** My Pictures: an Explorer folder of desktop backgrounds (src/data/wallpapers.ts). */
  picturesPage: {
    address: "My Pictures",
    listLabel: "Pictures",
    taskPaneLabel: "Picture tasks and details",
    panes: {
      tasks: "Picture Tasks",
      setBackground: "Set as desktop background",
      details: "Details",
      title: "Title",
      dimensions: "Dimensions",
      credit: "Credit",
      noSelection: "Select a picture to see its details.",
    },
    current: "Current",
    /** Read after a thumbnail's title by screen readers. */
    currentLabel: "current desktop background",
    menu: {
      label: "Picture",
      open: "Open",
      setBackground: "Set as Desktop Background",
    },
    status: {
      objects: "{count} objects",
      selected: "{title}: {width} × {height}",
      changed: "Desktop background changed",
      portrait: "Portrait photos can't be used as the background.",
    },
  },
  /** Glossary: every term from `glossary.ts`, by category, with a search box. */
  glossaryPage: {
    address: "Glossary",
    taskPaneLabel: "Glossary categories and places",
    panes: {
      categories: "Categories",
      places: "Other places",
    },
    categories: {
      all: "All",
      cloud: "Cloud",
      devops: "DevOps",
      backend: "Backend",
      data: "Data",
      ai: "AI",
      frontend: "Frontend",
      tools: "Tools",
    },
    search: {
      label: "Search the glossary",
      placeholder: "Search terms and descriptions",
    },
    listLabel: "Terms",
    aliases: "Also:",
    docsLink: "Official docs",
    empty: "No terms match your search.",
    showAll: "Show all terms",
    status: { one: "1 term", other: "{count} terms" },
  },
  /** Image Viewer: one picture with Previous / Next and Set as Desktop Background. */
  imageViewer: {
    toolbarLabel: "Image Viewer toolbar",
    previous: "Previous Image",
    next: "Next Image",
    setBackground: "Set as Desktop Background",
    isBackground: "This is your desktop background",
    portrait: "Portrait photos can't be used as the background.",
  },
  /** PlainSite: the one-column version for small screens, crawlers and no-JS visitors. */
  plain: {
    banner: "Shirish XP is best on a desktop browser.",
    skipLink: "Skip to content",
    nav: "Sections",
    sections: {
      projects: "Projects",
      experience: "Experience",
      education: "Education",
      certifications: "Certifications",
      contact: "Contact",
      resume: "Resume",
      glossary: "Glossary",
    },
    glossaryIntro: "Tools and terms used on this site, in plain words.",
    glossaryDocs: "Official docs",
    project: {
      demo: "Live demo",
      repo: "Repo",
      tech: "Tech",
    },
    credentialLink: "View credential",
    resumeIntro: "Download my resume as a PDF:",
    resumeLink: "{version} resume (PDF)",
  },
  /** Login screen copy */
  login: {
    prompt: "To begin, click on Shirish Maharjan to log in",
    footer: ["After you log on, the system's yours to explore.", "Every window holds a piece of my work."],
  },
  /** The phone version (Shirish OS, docs/phone.md). */
  phone: {
    /** Status bar name, where a carrier would be. */
    osName: "Shirish OS",
    /** Small tag on the lock screen widget. */
    widgetTag: "Portfolio",
    slideToUnlock: "slide to unlock",
    /** Cross-promotion of the desktop version: a banner on the home screen, once per session. */
    promo: {
      time: "now",
      text: "Open this site on a computer to try the XP-style desktop version.",
      dismiss: "Dismiss notification",
      alertTitle: "Desktop version",
      copyLink: "Copy Link",
      linkCopied: "Link copied",
      ok: "OK",
    },
    unlock: "Unlock",
    simpleView: "Simple view",
    homeHeading: "Home screen",
    /** In a glossary term's popover: opens the term in the Glossary. */
    termMore: "More",
    /** Glossary detail screen for an id that isn't in the glossary (an old link). */
    termNotFound: "This term isn't in the glossary.",
    projects: {
      /** After the count under the list: "5 projects · tap one to see its video and details" */
      hint: "tap one to see its video and details",
      viewCode: "View code",
    },
    /** Mail: the compose screen. Field labels, placeholders and errors come from contactPage. */
    mail: {
      title: "New Message",
      sending: "Sending…",
      send: "Send",
      /** Shown under the message; never sent. */
      signature: "Sent from Shirish OS",
      sent: { title: "Message Sent", body: "Thanks! I'll reply by email." },
      failed: { title: "Message Not Sent" },
      ok: "OK",
      linkedin: { prompt: "Prefer LinkedIn?", link: "Open my profile" },
    },
    photos: {
      setWallpaper: "Set as Wallpaper",
      wallpaperSet: "Wallpaper Set",
      current: "Current Wallpaper",
      previous: "Previous photo",
      next: "Next photo",
      /** Nav title in the viewer. */
      position: "{index} of {count}",
      /** Appended to the current wallpaper's thumbnail name. */
      currentSuffix: ", current wallpaper",
    },
    calculator: {
      /** Names for keys whose label is a symbol. */
      keys: {
        "÷": "divide",
        "×": "multiply",
        "−": "minus",
        "+": "plus",
        "=": "equals",
        "±": "plus or minus",
        "%": "percent",
        // Lettered keys keep their visible text in the name, so voice control can say "tap AC".
        C: "C (clear)",
        AC: "AC (all clear)",
      },
    },
  },
}

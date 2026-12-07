/**
 * ============================================================================
 *  Goa X Adobe Express for Education — central configuration
 * ============================================================================
 *  Everything editable lives in this file: the project name, copy, video URLs,
 *  store and portal links, images, login steps, rate limits and data source.
 *  Views read from here; nothing important is hard-coded in them.
 * ============================================================================
 */

/** The project name. Used for the navbar brand, drawer, footer, document.title and meta tags. */
export const APP_NAME = 'Goa X Adobe Express for Education';

/** Shorter form for tight spaces (PWA short_name, home-screen label). */
export const APP_SHORT_NAME = 'Goa X Adobe Express';

/* ----------------------------------------------------------------------------
 * VIDEO URLS — leave '' to show the "Tutorial video coming soon" placeholder.
 * Supported: YouTube (watch / youtu.be / shorts / embed), Google Drive
 * (file/d/<id>/view), Vimeo, or a direct .mp4 / .webm file. Paste and save:
 * the player appears automatically.
 * ------------------------------------------------------------------------- */
const VIDEOS = {
  studentLogin: 'https://www.youtube.com/watch?v=y7da9oY5HbE',      // Student › How to Login
  studentAppHelp: '',    // Student › Download the App › "Watch Login Tutorial Video" ('' = reuse studentLogin)
  educatorLogin: 'https://youtu.be/5cJ2PbaKm8A',     // Educator › Teacher Login
  educatorCpd: '',       // Educator › Teacher Training / CPD
  educatorAppHelp: '',   // Educator › Download the App › "Watch Login Tutorial Video" ('' = reuse educatorLogin)
};

/* ----------------------------------------------------------------------------
 * LINKS
 * ------------------------------------------------------------------------- */
const LINKS = {
  googlePlay: 'https://play.google.com/store/apps/details?id=com.adobe.spark.post',
  appStore: 'https://apps.apple.com/app/adobe-express-ai-photo-video/id1051937863',
  adobeExpressWeb: 'https://new.express.adobe.com/',
  aim: 'https://aeskills.github.io/AIM/',
  cpd: 'https://aeskills.github.io/CPD/?/goa',
  whyLoginDoc: 'https://adobe.ly/Goa',
  youtubeChannel: 'https://www.youtube.com/@createjoyhappiness',
};

export const CONFIG = {
  appName: APP_NAME,
  shortName: APP_SHORT_NAME,
  description:
    'Help for students and teachers in Goa: find your Adobe Express login, explore creative activities, train with CPD and download the app.',
  defaultRoute: '/student',

  /** Logo shown beside the name. */
  logo: {
    src: 'assets/img/logo.svg',
    alt: 'Adobe Express Logo',
  },

  links: LINKS,
  videos: VIDEOS,

  /* --------------------------------------------------------------------------
   * DATA SOURCE for the student credentials lookup.
   *   'mock'   → data/mock/schools.json + data/mock/students.json (demo data)
   *   'sheets' → Google Sheets via an Apps Script web app (see README)
   * ----------------------------------------------------------------------- */
  DATA_SOURCE: 'mock',

  dataSources: {
    mock: {
      schoolsUrl: 'data/mock/schools_full.json',
      studentsUrl: 'data/mock/students.json',
      latencyMs: [100, 300], // simulated network delay so loading states are visible
    },
    sheets: {
      endpoint: '', // TODO: paste your Apps Script /exec URL here
      timeoutMs: 15000,
    },
  },

  /* --------------------------------------------------------------------------
   * STUDENT ASSIGNMENT SUBMISSIONS — Google Sheets Apps Script Web App
   * Paste your deployed Apps Script /exec URL below (see google-apps-script/SETUP.md).
   * When empty (''), logs submissions against browser localStorage so you can test
   * certificate generation and Yes/No download tracking locally before connecting the live Sheet.
   * ----------------------------------------------------------------------- */
  submissions: {
    webAppUrl: 'https://script.google.com/macros/s/AKfycbwgR1fnP-vjF4Kgrb9LWYbpTfiQCn4je3ml2DZzNLzhLefBVNLEovVgbYWWdnEaYILB/exec',
    minVerifyDurationMs: 2400, // Smooth blurred screen submission loader
    timeoutMs: 12000,
  },

  /** Client-side abuse protection (per browser). The real backend must enforce its own limits too. */
  rateLimit: {
    credentials: { max: 10, windowMinutes: 10 }, // login-detail reveals
    search: { max: 60, windowMinutes: 10 },      // student name / roll-number searches
    message:
      'For your safety, login details can only be looked up {max} times in {window} minutes. Please try again in {retry}.',
    searchMessage: 'Too many searches in a short time. Please wait {retry} and try again.',
  },

  search: {
    debounceMs: 250,
    minNameChars: 2, // students must type at least this many letters of their name
    maxResults: 50,  // cap on rendered options (keeps the list fast with hundreds of schools)
  },

  pwa: {
    enabled: true,
    registerOnLocalhost: false, // keep false while developing so caching never hides your edits
  },

  /** Privacy-first Google Analytics 4 (GA4) — strictly zero PII */
  analytics: {
    enabled: true,
    measurementId: 'G-44PNTZ34D0',
  },

  /** document.title becomes "<Page> | Goa X Adobe Express for Education" */
  pageTitles: {
    '/student': 'Student Home',
    '/student/login': 'How to Login',
    '/student/activities': 'Student Activities',
    '/student/app': 'Download the App',
    '/educator': 'Educator Home',
    '/educator/login': 'Teacher Login',
    '/educator/cpd': 'Teacher Training / CPD',
    '/educator/app': 'Download the App',
    '*': 'Page Not Found',
  },

  /* --------------------------------------------------------------------------
   * NAVIGATION (navbar, mobile drawer, bottom tab bar, footer)
   * `short` is the label used in the mobile bottom tab bar.
   * `sectionId` is used for in-page smooth scrolling.
   * ----------------------------------------------------------------------- */
  nav: {
    student: {
      label: 'Student',
      groupLabel: 'For Students',
      home: '/student',
      items: [
        { label: 'How to Login', short: 'Login', route: '/student#how-to-login', sectionId: 'how-to-login', icon: 'log-in' },
        { label: 'Student Activities', short: 'Activities', route: '/student#student-activities', sectionId: 'student-activities', icon: 'sparkles' },
        { label: 'Download the App', short: 'Get App', route: '/student#download-app', sectionId: 'download-app', icon: 'smartphone' },
      ],
    },
    educator: {
      label: 'Educator',
      groupLabel: 'For Educators',
      home: '/educator',
      items: [
        { label: 'How to Sign Up', short: 'Sign Up', route: '/educator#how-to-sign-up', sectionId: 'how-to-sign-up', icon: 'log-in' },
        { label: 'Teacher Training / CPD', short: 'Training', route: '/educator#teacher-cpd', sectionId: 'teacher-cpd', icon: 'presentation' },
        { label: 'Download the App', short: 'Get App', route: '/educator#download-app', sectionId: 'download-app', icon: 'smartphone' },
      ],
    },
  },

  footer: {
    note: 'Bringing Adobe Express creativity to every student and teacher in Goa.',
    legal: 'Adobe and Adobe Express are trademarks of Adobe.',
  },

  /**
   * Dr. Manohar Rai Sardesai Master Hero Banner
   */
  manoharBanner: {
    title: APP_NAME,
    tagline: 'Empowering Goa’s academic community with next-gen digital creativity.',
    mapImage: 'assets/img/goa-map-highlight.svg',
    mapAlt: 'Map of Goa showing North Goa and South Goa districts',
    bottomLoginLink: {
      label: 'Login to Adobe Express →',
      href: LINKS.adobeExpressWeb,
    },
    /* Quick-action buttons in the banner.
     *   target: in-page section id to scroll to (switches page first if needed)
     *   href:   external link (opens in a new tab)
     *   route:  page to open when the target is on another page */
    student: [
      // { label: 'How to Login', icon: 'play', route: '/student', target: 'student-how-to-login' },
      // { label: 'Get Your IDs', icon: 'key', route: '/student', target: 'get-ids' },
      { label: 'Student Activities', icon: 'award', route: '/student', target: 'student-activities', primary: true },
      // { label: 'Download the App', icon: 'smartphone', route: '/student', target: 'download-app' },
    ],
    educator: [
      { label: 'Sign Up', icon: 'users', href: 'https://adobe.ly/Goa', primary: true },
      { label: 'Sign In', icon: 'external', href: LINKS.adobeExpressWeb },
      // { label: 'Student Credentials', icon: 'key', route: '/educator', target: 'student-id-dump' },
    ],
  },

  aboutProgram: {
    badge: 'For teachers',
    title: 'How to Sign Up',
    lead: 'Watch how to sign up for your free Adobe Express for Education teacher account.',
    body: 'Follow this quick step-by-step video tutorial to complete your educator sign-up with Adobe Express for Education. Learn how to register using your school email, activate your free account, and unlock ready-to-use classroom templates, lesson activities, and classroom-safe generative AI tools for Goa schools.',
    videoTitle: 'How to Sign Up for Teachers — Adobe Express for Education',
    videoUrl: 'https://www.youtube.com/watch?v=5cJ2PbaKm8A',
    videoPoster: 'assets/img/teacher-signup-thumbnail.svg',
  },

  /* ==========================================================================
   * STUDENT PAGES
   * ======================================================================= */
  student: {
    home: {
      badge: '🎓 For Students',
      title: APP_NAME,
      subtitle:
        'Design posters, make videos and build presentations with Adobe Express. Find your login details, explore activities and get the app, all in one place.',
      ctas: [
        { label: 'Get my login details', route: '/student/login', primary: true },
        { label: 'Download the App', route: '/student/app' },
      ],
      quickTitle: 'What would you like to do?',
      quickActions: [
        { emoji: '🔑', title: 'How to Login', description: 'Watch the tutorial and look up your Student ID and password.', route: '/student/login', accent: 'red', cta: 'Get started' },
        { emoji: '🎨', title: 'Student Activities', description: 'Explore creative activities, quizzes and learning tasks.', route: '/student/activities', accent: 'indigo', cta: 'Explore' },
        { emoji: '📲', title: 'Download the App', description: 'Get Adobe Express on your Android phone or iPhone.', route: '/student/app', accent: 'teal', cta: 'Get the app' },
      ],
    },

    login: {
      badge: 'Student credentials',
      title: 'Get Your Credentials',
      description: 'Follow the 4 simple steps below to find your Adobe Express Student ID and password.',
      howToLogin: {
        badge: 'Step-by-step guide',
        title: 'How to Login',
        lead: 'Sign in to Adobe Express in under two minutes using your school Student ID.',
        body: 'Watch this quick walkthrough for beginners to see how to sign in to Adobe Express on your school computer, Chromebook, tablet, or phone. Get your Adobe Express official Student ID and password from your School Teacher.',
        cta: 'Go to Adobe Express Login',
        videoTitle: 'Fast Adobe Express Login Guide for Beginners!',
        videoUrl: VIDEOS.studentLogin,
        videoPoster: 'assets/img/student-login-thumbnail.svg',
      },
      videoHeading: 'How to Login',
      videoSub: 'A quick walkthrough of signing in to Adobe Express.',
      videoTitle: 'Fast Adobe Express Login Guide for Beginners!',
      videoUrl: VIDEOS.studentLogin,
      credentials: {
        heading: 'Get your login details',
        sub: 'Find your Student ID and password in three quick steps.',
        steps: ['School', 'Class', 'Find yourself'],

        schoolTitle: 'Select your school',
        schoolLabel: 'School',
        schoolHelp: 'Type your school name, town or block. Use ↑ ↓ and Enter to choose.',
        schoolPlaceholder: 'e.g. Government High School, Panaji',
        schoolEmpty: 'No school found. Check the spelling or try a shorter word.',
        districtLabel: 'District',
        allDistricts: 'All districts',

        classTitle: 'Select your class',
        classHelp: 'Choose your class and section.',
        classEmpty: 'No classes found for this school. Please contact your teacher.',

        findTitle: 'Find yourself',
        findHelp: 'Search by your name, or enter your Roll No / Admission No.',
        nameTab: 'Search by name',
        rollTab: 'Roll / Admission No',
        nameLabel: 'Your name',
        namePlaceholder: 'Start typing your name…',
        nameMinChars: 'Type at least 2 letters of your name.',
        rollLabel: 'Roll No or Admission No',
        rollPlaceholder: 'e.g. 12 or PNJ-2025-012',
        rollRequired: 'Please enter your Roll No or Admission No.',
        findButton: 'Find me',
        studentEmpty: 'No student found, please contact your teacher.',
        fetching: 'Fetching your login details…',

        modalBadge: '🔑 Login details',
        modalTitle: 'Your login details',
        privacyNote: 'Your credentials are only for your personal use. Do not share them.',
        errorMessage: "We couldn't load this right now. Please check your internet connection and try again.",
      },
    },

    activities: {
      badge: 'Learn by creating',
      title: 'Student Activities',
      description: 'Explore the AIM - Activity Implementation Plan: self-paced weekly creative challenges, ICT design projects, and DCAIS AI skills certification.',
      cards: [
        {
          title: 'AIM - Activity Implementation Plan',
          description:
            'A creative learning space for students in Goa with fresh weekly activities built on Adobe Express. Explore curated tracks across all grades, build digital storytelling skills, and earn your DCAIS certificate.',
          thumbnail: 'assets/img/aim-thumbnail.svg',
          thumbnailAlt: 'AIM - Activity Implementation Plan preview',
          href: LINKS.aim,
          cta: 'Open AIM Portal',
          badge: 'Activity Implementation Plan',
          badgeVariant: 'red',
          tags: [
            '⭐ Activity of the Month',
            '💻 ICT Activities (Grades 3–5)',
            '🎨 DCAIS (Grades 6–9)',
            '🛠️ Kaushal Bodh',
            '🏆 Earn DCAIS Certificate',
          ],
        },
        // Add more cards here: { title, description, thumbnail, thumbnailAlt, href, cta, badge, badgeVariant: 'red'|'blue'|'teal'|'amber' }
      ],
    },

    appDownload: {
      videoUrl: VIDEOS.studentAppHelp || VIDEOS.studentLogin,
    },
  },

  /* ==========================================================================
   * EDUCATOR PAGES
   * ======================================================================= */
  educator: {
    home: {
      badge: '👩‍🏫 For Educators',
      title: APP_NAME,
      subtitle:
        'Everything teachers need to sign in, train with CPD courses and bring Adobe Express into every classroom.',
      ctas: [
        { label: 'Teacher Login', route: '/educator/login', primary: true },
        { label: 'Teacher Training / CPD', route: '/educator/cpd' },
      ],
      quickTitle: 'Get started',
      quickActions: [
        { emoji: '🔐', title: 'Teacher Login', description: 'Watch the guide and follow the steps to sign in.', route: '/educator/login', accent: 'red', cta: 'Sign in help' },
        { emoji: '📚', title: 'Teacher Training / CPD', description: 'Build digital skills and earn recognition.', route: '/educator/cpd', accent: 'indigo', cta: 'Start training' },
        { emoji: '📲', title: 'Download the App', description: 'Get Adobe Express on your Android phone or iPhone.', route: '/educator/app', accent: 'teal', cta: 'Get the app' },
      ],
    },

    login: {
      badge: 'For teachers',
      title: 'Teacher Login',
      description: 'Watch the quick walkthrough to create your free educator account and sign in to Adobe Express for Education.',
      lead: 'Empowering Goa’s teachers to bring creative learning into every classroom.',
      body: 'Watch this step-by-step walkthrough to create your free Adobe Express for Education account and sign in with your school email. Unlock ready-to-use classroom templates, lesson activities, and classroom-safe generative AI tools designed to save teachers time and inspire student creativity.',
      cta: 'Go to Adobe Express Login',
      videoHeading: 'Video guide',
      videoSub: 'See every step of the teacher sign-in.',
      videoTitle: 'Teacher login tutorial: create your free Adobe Express account',
      videoUrl: VIDEOS.educatorLogin,
      videoPoster: 'assets/img/teacher-login-thumbnail.svg',
      stepsHeading: 'Steps to log in',
      stepsSub: 'Takes about two minutes.',
      steps: [
        { title: 'Open Adobe Express', text: 'Go to new.express.adobe.com in your browser, or open the Adobe Express app on your device.' },
        { title: 'Tap “Log in”', text: 'Choose Log in, then select “Continue with email”.' },
        { title: 'Enter your school email', text: 'Use the official teacher email ID registered for this programme.' },
        { title: 'Choose your school account', text: 'If asked, pick “Company or School Account” rather than “Personal Account”.' },
        { title: 'Enter your password', text: 'Use the password shared by your school coordinator. Change it if you are prompted on first login.' },
        { title: 'Start creating', text: 'You’re in! Explore education templates and set up your first class activity.' },
      ],
      helpNote: 'Trouble signing in? Contact your school coordinator or the programme help desk.',
    },

    cpd: {
      badge: 'Professional development',
      title: 'Teacher Training / CPD',
      description: 'Build your digital creativity skills and bring Adobe Express into your teaching.',
      videoHeading: 'Teacher tutorial',
      videoSub: 'An introduction to teaching with Adobe Express.',
      videoTitle: 'Teacher tutorial video',
      videoUrl: VIDEOS.educatorCpd,
      cardsHeading: 'CPD courses',
      cardsSub: 'Self-paced courses that you can take anytime.',
      cards: [
        {
          title: 'Elevate your teaching practice in Goa with structured, certified learning.',
          description:
            'The CPD Foundation Program is a structured professional development course designed to help Goa educators bring digital creativity into their teaching through guided lessons, interactive assessments, and applied projects.',
          thumbnail: 'assets/img/cpd-portal-preview.png',
          thumbnailAlt: 'Goa CPD Portal interface preview',
          href: LINKS.cpd,
          cta: 'Open CPD Portal',
          badge: 'For Teachers',
          badgeVariant: 'blue',
          tags: [
            '🛡️ Official CPD Certification',
            '⚡ Interactive Digital Pedagogy',
            '📜 CPD Certificate on Completion',
          ],
        },
      ],
    },

    appDownload: {
      videoUrl: VIDEOS.educatorAppHelp || VIDEOS.educatorLogin,
    },
  },

  /* ==========================================================================
   * DOWNLOAD THE APP — shared by Student and Educator.
   * Per-section overrides live in student.appDownload / educator.appDownload.
   * ======================================================================= */
  appDownload: {
    badge: 'Empowering Digital Creativity',
    heading: 'Create Beautiful Classroom Work With Adobe Express',
    paragraph:
      'Adobe Express for Education gives students and teachers access to powerful generative AI tools, ready-to-use school presentation templates, poster designs, video editing features, and classroom worksheets. Download the app today and unleash your imagination.',
    googlePlay: { prefix: 'Get it on', label: 'Google Play', url: LINKS.googlePlay },
    appStore: { prefix: 'Download on the', label: 'App Store', url: LINKS.appStore },
    help: {
      title: 'Need login help?',
      text: 'Watch our step-by-step video guide to sign in easily.',
      button: 'Watch Login Tutorial Video',
      modalTitle: 'Login tutorial',
    },
    qr: {
      title: 'Scan to Download App',
      text: 'Point your phone camera at a code to open the store.',
      hint: 'Tap a code to enlarge it',
      android: { label: 'Android QR', src: 'assets/img/qr-android.png?v=2', alt: 'QR code: download Adobe Express on Google Play', store: 'googlePlay' },
      ios: { label: 'iOS QR', src: 'assets/img/qr-ios.png?v=2', alt: 'QR code: download Adobe Express on the App Store', store: 'appStore' },
    },
  },

  notFound: {
    emoji: '🧭',
    title: 'Page not found',
    text: "We couldn't find that page. It may have moved, or the link may be incomplete.",
    button: 'Go home',
  },
};

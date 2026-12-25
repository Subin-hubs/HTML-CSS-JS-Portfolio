// All real content carried over from the old HTML/CSS/JS portfolio.
// Images live in /public/images/... so they are served from the site root.

export interface Project {
  key: string;
  number: string;
  category: string;
  title: string;
  summary: string;
  description: string;
  image: string | null;
  /** Show the image as a centred app icon instead of a full-bleed cover */
  iconThumb?: boolean;
  bg: string;
  features: string[];
  stack: string[];
  github: string;
  demo: string | null;
  demoLabel?: string;
}

export interface Certificate {
  key: string;
  number: string;
  category: string;
  title: string;
  issuer: string;
  issued: string;
  description: string;
  image: string;
  certificationNumber?: string;
  skills: string[];
  verifyUrl: string;
  viewUrl: string;
}

export interface EducationItem {
  period: string;
  title: string;
  place: string;
  status: "ongoing" | "completed";
}

export const profile = {
  firstName: "Subin",
  lastName: "Tamang",
  role: "Flutter & Firebase Developer",
  availability: "Open to Flutter developer roles & internships",
  tagline:
    "I build and ship cross-platform mobile apps with clean architecture. My latest app, Afforda, is live on Google Play in 5 languages.",
  logo: "/images/logo.png",
  email: "subintamang008@gmail.com",
  github: "https://github.com/Subin-hubs",
  githubHandle: "@Subin-hubs",
  linkedin: "https://www.linkedin.com/in/subin-tamang-394179300/",
  /** Add the profile URL to show Dribbble in the mobile menu. */
  dribbble: "",
  website: "https://www.subintamang.com.np/",
  about: [
    "I'm Subin Tamang, a Flutter & Firebase developer currently pursuing a Bachelor of Information Technology (BIT) at Texas College, Nepal. I specialize in building cross-platform mobile applications that are fast, scalable, and intuitive.",
    "My core stack revolves around Flutter, Dart, and Firebase — from authentication and Firestore to real-time databases. I follow Clean Architecture principles and leverage state management patterns like Provider and Bloc to keep codebases maintainable.",
    "Beyond mobile, I've explored Computer Vision with Microsoft Azure and Python-based solutions. I thrive in challenge-driven environments — I even shipped a full app in a single day during a competitive code challenge.",
  ],
  stats: [
    { value: "4+", label: "Projects Shipped" },
    { value: "3", label: "Certifications" },
    { value: "2+", label: "Years Learning" },
  ],
};

export const marqueeTech = [
  "Flutter",
  "Firebase",
  "Firestore",
  "Python",
  "Azure CV",
  "Git",
  "Dart",
  "REST API",
];

export const skillGroups: { title: string; items: string[] }[] = [
  { title: "Mobile", items: ["Flutter", "Dart", "Provider", "Bloc", "Clean Architecture"] },
  { title: "Backend & Database", items: ["Firebase Auth", "Firestore", "Realtime DB", "REST APIs"] },
  { title: "Shipping", items: ["Play Store releases", "Localization", "Theming", "Git"] },
  { title: "AI & Extras", items: ["Azure Computer Vision", "Gemini AI", "Python"] },
];

export const featuredProject: Project = {
  key: "afforda",
  number: "00",
  category: "Live on Google Play · Finance",
  title: "Afforda",
  summary:
    "Turns any price into the hours you'd have to work to pay for it, based on your income and schedule.",
  description:
    "Turns any price into the hours you'd have to work to pay for it, based on your income and schedule. Live on Google Play.",
  image: "/images/afforda.png",
  bg: "linear-gradient(135deg,#2563eb,#10b981)",
  features: [
    "Localized in 5 languages: English, Nepali, Hindi, Spanish, Arabic",
    "7 currencies, light & dark themes",
    "5-step onboarding, saved decisions, savings offset",
    "Designed, built and released to Play Store solo",
  ],
  stack: ["Flutter", "Dart", "i18n", "Riverpod", "Hive"],
  github: "https://github.com/Subin-hubs/Afforda",
  demo: "https://play.google.com/store/apps/details?id=com.subintamang.afforda",
  demoLabel: "Get it on Google Play",
};

export const projects: Project[] = [
  {
    key: "agrova",
    number: "01",
    category: "Hackathon · AI",
    title: "AGROVA",
    summary:
      "An AI-powered agriculture app that analyzes crop images to identify potential diseases and provides confidence, severity, recommendations, and prevention measures for farmers.",
    description:
      "An AI-powered agriculture app that helps farmers identify potential crop diseases by analyzing crop images and providing disease information, severity, recommendations, and prevention measures.",
    image: "/images/projects/Aggrova.png",
    bg: "linear-gradient(135deg,#16a34a,#22c55e)",
    features: [
      "AI-powered crop disease detection from images",
      "Disease condition and confidence analysis",
      "Severity assessment for detected crop conditions",
      "Treatment and management recommendations",
      "Disease prevention tips for farmers",
      "Simple and accessible mobile interface",
    ],
    stack: ["Flutter", "Dart", "FastAPI", "Python", "Google Gemini AI", "Firebase", "REST API"],
    github: "https://github.com/Subin-hubs/AGROVA",
    demo: null,
  },
  {
    key: "wearli",
    number: "02",
    category: "AI · Fashion",
    title: "Wearli",
    summary:
      "An AI-powered fashion app that turns your real clothes into a digital wardrobe, removes photo backgrounds on-device, and suggests weather-aware outfits with clear styling reasons.",
    description:
      "An AI-powered fashion app that turns your real clothes into a digital wardrobe, removes photo backgrounds on-device, and suggests weather-aware outfits with clear styling reasons.",
    image: "/images/projects/wearli.png",
    iconThumb: true,
    bg: "#bf3d12",
    features: [
      "Turns your real clothes into a digital wardrobe",
      "On-device photo background removal",
      "Weather-aware outfit suggestions",
      "Clear styling reasons for every outfit",
    ],
    stack: ["Flutter", "Dart", "Firebase", "ML Kit"],
    github: "https://github.com/Subin-hubs",
    demo: null,
  },
  {
    key: "aether",
    number: "03",
    category: "AI · Productivity",
    title: "Aether",
    summary:
      "An AI-powered personal assistant that manages your tasks, reminders and daily plan, answers questions in chat, tracks your content and YouTube channel, and keeps your notes and reports in one place.",
    description:
      "An AI-powered personal assistant that manages your tasks, reminders and daily plan, answers questions in chat, tracks your content and YouTube channel, and keeps your notes and reports in one place, so you always know what matters today.",
    image: "/images/projects/Aether.png",
    bg: "linear-gradient(135deg,#c07cf0,#4af0b0)",
    features: [
      "Manages tasks, reminders and your daily plan",
      "Answers questions in chat",
      "Tracks your content and YouTube channel",
      "Keeps notes and reports in one place",
    ],
    stack: ["Flutter", "Dart"],
    github: "https://github.com/Subin-hubs",
    demo: null,
  },
  {
    key: "aadan",
    number: "04",
    category: "Code Challenge",
    title: "Aadan Pradan",
    summary:
      "Built in a single day during a competitive code challenge — a book donation & exchange platform with a Firebase backend.",
    description:
      "Built entirely in one day as part of a competitive code challenge. A community book donation and exchange platform — from concept to deployment in under 24 hours.",
    image: "/images/projects/aadanpradan.jpg",
    bg: "linear-gradient(135deg,#4af080,#2db860)",
    features: [
      "Add books for donation or exchange",
      "Browse available books from other users",
      "Firebase Auth for user management",
      "Firestore for real-time book listings",
      "Shipped in a one-day code challenge",
    ],
    stack: ["Flutter", "Dart", "Firebase", "Firestore", "Firebase Auth"],
    github: "https://github.com/Subin-hubs/aadaanpradaan",
    demo: null,
  },
  {
    key: "betzy",
    number: "05",
    category: "Challenge App",
    title: "Betzy",
    summary:
      "A competitive challenge-based mobile app where users go head-to-head in tasks and activities, with a Firebase backend for real-time updates.",
    description:
      "A competitive challenge-based mobile app where users go head-to-head in tasks and activities. Built with a Flutter frontend and Firebase backend, ensuring real-time updates and seamless user interaction.",
    image: "/images/projects/betzy.jpg",
    bg: "linear-gradient(135deg,#f04a4a,#b03030)",
    features: [
      "User vs User challenge system",
      "Admin approval system for fair gameplay",
      "Real-time updates using Firebase",
      "Secure authentication and user management",
      "Smooth and responsive Flutter UI",
    ],
    stack: ["Flutter", "Dart", "Firebase", "Firestore", "Provider"],
    github: "https://github.com/Subin-hubs/BetZy",
    demo: null,
  },
  {
    key: "fb",
    number: "06",
    category: "Social App",
    title: "Facebook Clone",
    summary:
      "A feature-rich social media clone with real-time feeds, chat, and Firebase authentication — a fully functional social experience.",
    description:
      "A full-featured social media application replicating core Facebook functionality with a Firebase backend. Real-time data sync, user authentication, and a mobile-first UI.",
    image: "/images/projects/facebook.jpg",
    bg: "linear-gradient(135deg,#4af080,#2db860)",
    features: [
      "Email/password & Google OAuth via Firebase Auth",
      "Real-time posts feed with Firestore listeners",
      "Like and comment system with live updates",
      "Real-time one-on-one chat",
      "User profiles with photo upload & bio",
      "Friend/follow system",
    ],
    stack: ["Flutter", "Dart", "Firebase Auth", "Firestore", "Cloud Storage", "Provider"],
    github: "https://github.com/Subin-hubs/Facebook-clone",
    demo: null,
  },
  {
    key: "portfolio",
    number: "07",
    category: "Web",
    title: "Portfolio Website",
    summary: "This site — rebuilt in React, TypeScript and Tailwind.",
    description:
      "A personal portfolio with a clean, minimalist design philosophy — smooth scrolling, responsive layout, and professional presentation deployed on Vercel.",
    image: "/images/projects/portfolio.jpeg",
    bg: "linear-gradient(135deg,#4af0b0,#2dc8e8)",
    features: [
      "Smooth scroll navigation between sections",
      "Responsive design for mobile & desktop",
      "GitHub and LinkedIn deep links",
      "Deployed on Vercel for fast global CDN",
      "Project showcase with live demo links",
    ],
    stack: ["React", "TypeScript", "Tailwind CSS", "Vite", "Vercel"],
    github: "https://github.com/Subin-hubs/HTML-CSS-JS-Portfolio",
    demo: "https://subintamang.com.np",
    demoLabel: "Live Demo",
  },
];

/** Extra project images kept from the old site (logos / alternate shots). */
export const extraProjectImages = {
  aadanPradanLogo: "/images/projects/aadanpradanlogo.png",
  betzyLogo: "/images/projects/betyzylogo.jpeg",
  sochMoney: "/images/projects/sochmoney.png",
  sochMoneyAlt: "/images/projects/sochmoney1.png",
};

export const education: EducationItem[] = [
  {
    period: "2023 — Present",
    title: "Bachelor of Information Technology (BIT)",
    place: "Texas College · Kathmandu, Nepal",
    status: "ongoing",
  },
  {
    period: "Completed",
    title: "Flutter Framework Training",
    place: "Broadway Infosys · Tinkune, Kathmandu",
    status: "completed",
  },
  {
    period: "Completed",
    title: "+2 Management Stream",
    place: "Texas International College · Kathmandu, Nepal",
    status: "completed",
  },
];

export const certificates: Certificate[] = [
  {
    key: "flutter",
    number: "01",
    category: "Mobile Development",
    title: "Flutter Development",
    issuer: "Broadway Infosys · Kathmandu, Nepal",
    issued: "2023",
    description:
      "Completed an intensive Flutter development training covering widget architecture, state management, Firebase integration, and cross-platform UI design. Hands-on projects validated core mobile development skills.",
    image: "/images/certificates/Br.jpeg",
    certificationNumber: "B94791000",
    skills: ["Flutter", "Dart", "Firebase Integration", "State Management", "Widget Architecture", "UI/UX Design"],
    verifyUrl: "https://broadwayinfosys.com/certificate-verification-response",
    viewUrl:
      "https://broadwayinfosys.com/certificate-verification-code/eyJpdiI6IlNMOURpbmdVcWxzK1lRdFBqbzFiSUE9PSIsInZhbHVlIjoiSDQ1L2J6NXkwR0RvY0JCd2gyNHQ5dz09IiwibWFjIjoiY2M5OTUwOGRkMjZiYTZkM2RlMjFjOTlhOWVkYmYyZDc4Njc4OWI0ZTkyYTUzZWFlNThlMGY5YjYzMmJiYjg5YSIsInRhZyI6IiJ9",
  },
  {
    key: "python",
    number: "02",
    category: "Programming",
    title: "Python (Problem Solving)",
    issuer: "HackerRank",
    issued: "2023",
    description:
      "Earned the HackerRank Python certification by demonstrating proficiency in core Python programming concepts, data structures, algorithms, and problem-solving techniques under timed conditions.",
    image: "/images/certificates/python.png",
    skills: ["Python 3", "Data Structures", "Algorithms", "Problem Solving", "OOP Fundamentals"],
    verifyUrl: "https://www.hackerrank.com/certificates/d40bff4cca22",
    viewUrl: "https://www.hackerrank.com/certificates/iframe/d40bff4cca22",
  },
  {
    key: "azure",
    number: "03",
    category: "AI & Cloud",
    title: "Computer Vision with Azure Cognitive Services",
    issuer: "Microsoft · Azure AI",
    issued: "2024",
    description:
      "Microsoft-certified training in computer vision using Azure Cognitive Services. Covered image analysis, object detection, OCR, and integrating Azure Vision APIs into real applications.",
    image: "/images/certificates/microsoft.png",
    skills: ["Azure Cognitive Services", "Computer Vision API", "Image Analysis", "OCR", "Azure SDK", "REST API Integration"],
    verifyUrl: "https://coursera.org/verify/R9EBX3YY2DCA",
    viewUrl: "https://coursera.org/verify/R9EBX3YY2DCA",
  },
  {
    key: "githubBootcamp",
    number: "04",
    category: "Developer Tools",
    title: "GitHub Bootcamp",
    issuer: "Texas College of Management & IT",
    issued: "2026",
    description:
      "Completed a hands-on GitHub Bootcamp organized by my college, gaining practical experience with Git, GitHub repositories, version control, branching, commits, and collaborative development.",
    image: "/images/certificates/Github.png",
    skills: ["Git", "GitHub", "Version Control"],
    verifyUrl: "https://tcmitlearn.com/Login.aspx",
    viewUrl: "https://tcmitlearn.com/CertificateView.aspx?cid=ZJnXtKObLLICVkazIuaHEw",
  },
];

/** EmailJS settings from the old contact form (public browser keys). */
export const emailjsConfig = {
  publicKey: "gfAr7y1LHkRZj921l",
  serviceId: "service_y4t7prr",
  templateId: "template_e4ks0ok",
};

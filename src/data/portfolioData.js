export const personalInfo = {
  name: "Ravindra Babu Modepalli",
  roles: ["Junior Java Developer", "AI & ML Graduate", "Full Stack Developer"],
  tagline: "Building scalable applications with Java, AI, and modern web technologies.",
  email: "ravindramodepalli23@gmail.com",
  phone: "+91 9642434880",
  linkedin: "https://linkedin.com/in/ravindra", // Mock URL provided in prompt
  github: "https://github.com", // Generic fallback
  location: "Andhra Pradesh, India",
  summary: "Motivated AIML graduate with strong fundamentals in Core Java, Object-Oriented Programming, SQL, REST APIs, and software development. Hands-on experience through projects in Java, Blockchain, and Artificial Intelligence systems. Passionate about solving real-world problems and building scalable applications.",
  stats: [
    { label: "B.Tech CGPA", value: "8.6" },
    { label: "Major Projects", value: "3+" },
    { label: "SIH Grand Finalist", value: "2023" },
    { label: "Specialization", value: "AIML" }
  ]
};

export const education = [
  {
    degree: "B.Tech – Artificial Intelligence & Machine Learning",
    institution: "NRI Institute of Technology",
    period: "2021 – 2025",
    grade: "CGPA: 8.6",
    details: "Specialized in Artificial Intelligence, Machine Learning, Deep Learning, Algorithm Design, and Core Software Engineering principles."
  },
  {
    degree: "Intermediate – MPC (Maths, Physics, Chemistry)",
    institution: "Sri Siddhartha Junior College",
    period: "2019 – 2021",
    grade: "CGPA: 9.19 / 10",
    details: "Completed standard secondary education focusing heavily on mathematical analysis and foundational sciences."
  },
  {
    degree: "SSC (Secondary School Certificate)",
    institution: "St. Ann's EM High School",
    period: "2019",
    grade: "CGPA: 9.0 / 10",
    details: "Acquired secondary school education with top honors."
  }
];

export const experience = [
  {
    role: "Java Developer Training",
    company: "Academic Program & Self-Directed",
    period: "2023 - Present",
    description: "Designed and implemented robust multi-tier Java applications. Learned core database integrations using SQL, REST API architecture, OOP design patterns, and debugging complex exception flows.",
    points: [
      "Built ATM Simulator handling concurrent actions using Collections.",
      "Integrated secure authentication systems using Core Java and cryptography concepts.",
      "Optimized query processing times using proper DB indexing and schema design."
    ]
  },
  {
    role: "AI & ML Academic Project Research",
    company: "NRI Institute of Technology",
    period: "2024 - 2025",
    description: "Conducted research on machine learning models, code complexity tools, and model efficiency. Explored various AI optimization methods.",
    points: [
      "Designed and prototyped Python-based semantic code analyzer.",
      "Calculated cyclomatic complexity and developer productivity metrics dynamically.",
      "Trained model layers for pattern recognition and syntax parsing."
    ]
  },
  {
    role: "Blockchain Developer Lead (SIH Team)",
    company: "Smart India Hackathon Hackathon Project",
    period: "2023",
    description: "Developed decentralized applications (dApps) using Ethereum smart contracts to solve national level IP security issues.",
    points: [
      "Represented college as a Grand Finalist at SIH 2023.",
      "Wrote and unit-tested Solidity smart contracts for document ownership.",
      "Set up decentralized storage using IPFS to secure intellectual property assets."
    ]
  },
  {
    role: "Software Development Fundamentals",
    company: "Academic Curricula",
    period: "2021 - 2025",
    description: "Built strong engineering foundations in Data Structures, OOP, Database Systems, Operating Systems, and Version Control using Git/GitHub.",
    points: [
      "Maintained structured repositories for class projects and code assessments.",
      "Collaborated in agile-like development teams for software prototype challenges.",
      "Mastered IDEs and tooling like Eclipse, VS Code, and Git command lines."
    ]
  }
];

export const skills = [
  {
    category: "Programming Languages",
    items: [
      { name: "Java", level: 90 },
      { name: "Python", level: 85 },
      { name: "JavaScript", level: 75 }
    ]
  },
  {
    category: "Frontend",
    items: [
      { name: "HTML5 & CSS3", level: 85 },
      { name: "React", level: 80 },
      { name: "Tailwind CSS", level: 85 }
    ]
  },
  {
    category: "Backend & Database",
    items: [
      { name: "Java EE / Core Java", level: 90 },
      { name: "REST APIs", level: 80 },
      { name: "MySQL", level: 85 }
    ]
  },
  {
    category: "Tools & IDES",
    items: [
      { name: "Git & GitHub", level: 85 },
      { name: "VS Code", level: 90 },
      { name: "Eclipse / IntelliJ", level: 80 }
    ]
  },
  {
    category: "Soft Skills",
    items: [
      { name: "Problem Solving", level: 95 },
      { name: "Teamwork", level: 90 },
      { name: "Communication", level: 85 },
      { name: "Quick Learning", level: 90 }
    ]
  }
];

export const projects = [
  {
    id: 1,
    title: "Java ATM Simulator",
    category: "Java",
    description: "A secure and complete command-line simulator representing terminal banking transaction actions, built leveraging structural OOP standards and Collections.",
    tech: ["Java", "Collections", "OOP", "Console UI"],
    features: [
      "Secure Login System & User PIN validation",
      "Dynamic Account Creation and transaction ledger tracking",
      "Robust Deposit, Withdrawal, and Fund Transfer functionality",
      "Instant Mini Statement compilation",
      "Advanced custom exception handling for insufficient funds/wrong pin"
    ],
    github: "https://github.com",
    demo: "#",
    image: "https://images.unsplash.com/photo-1501167786227-4cba60f6d58f?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: 2,
    title: "Blockchain IP Protection Platform",
    category: "Blockchain",
    description: "Decentralized ownership tool built to secure, track, and authenticate patents or copyrighted media items on-chain. Built for the Smart India Hackathon.",
    tech: ["Solidity", "Ethereum", "IPFS", "React", "Web3.js"],
    features: [
      "Tamper-proof ownership records registered on Ethereum blockchain",
      "Smart Contracts for intellectual property validation",
      "Decentralized media storage utilizing IPFS",
      "Live verification status checking for creators and buyers"
    ],
    github: "https://github.com",
    demo: "#",
    image: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: 3,
    title: "AI Code Complexity Analyzer",
    category: "AI/ML",
    description: "An intelligent evaluation dashboard written in Python to perform linting, check cyclomatic complexity, and calculate structural developer productivity scoring.",
    tech: ["Python", "Static Analysis", "Regex", "AST Modules"],
    features: [
      "Calculates Cyclomatic Complexity dynamically",
      "Provides actionable maintainability indexes for files",
      "Flags high cognitive load code blocks",
      "Reports insights directly into productivity scoring charts"
    ],
    github: "https://github.com",
    demo: "#",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=600"
  }
];

export const achievements = [
  {
    title: "Smart India Hackathon 2023 Grand Finalist",
    detail: "Competed at national level amongst top developer minds, presenting blockchain patent solutions.",
    icon: "trophy"
  },
  {
    title: "Winner – Hacked-Life Short Film",
    detail: "First prize for direction and tech narrative at inter-college tech-culture event.",
    icon: "video"
  },
  {
    title: "Winner – SUNRISE 2K24 Exhibition",
    detail: "Awarded Best Idea Presentation for intelligent AI-driven compiler utilities.",
    icon: "lightbulb"
  }
];

export const certifications = [
  {
    title: "Python (Basic) Certification",
    issuer: "HackerRank",
    link: "https://hackerrank.com",
    badgeColor: "border-green-500/20 text-green-400 bg-green-500/5"
  },
  {
    title: "SQL (Intermediate) Certification",
    issuer: "HackerRank",
    link: "https://hackerrank.com",
    badgeColor: "border-blue-500/20 text-blue-400 bg-blue-500/5"
  },
  {
    title: "Blockchain and Its Applications",
    issuer: "NPTEL (IIT)",
    link: "https://nptel.ac.in",
    badgeColor: "border-purple-500/20 text-purple-400 bg-purple-500/5"
  }
];

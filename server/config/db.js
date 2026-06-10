const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const bcrypt = require("bcryptjs");

const dbPath = path.resolve(__dirname, "../database.sqlite");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Failed to connect to SQLite database:", err.message);
  } else {
    console.log("Connected to SQLite database at:", dbPath);
    initializeSchema();
  }
});

// Promise Helpers
const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const run = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
};

const get = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// Initialize Schemas & Default Seeds
async function initializeSchema() {
  try {
    // 1. Users Table
    await run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
      )
    `);

    // 2. Profile Table
    await run(`
      CREATE TABLE IF NOT EXISTS profile (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        name TEXT NOT NULL,
        roles TEXT NOT NULL, -- JSON array of strings
        tagline TEXT,
        summary TEXT,
        email TEXT,
        phone TEXT,
        linkedin TEXT,
        github TEXT,
        location TEXT,
        resume_url TEXT,
        avatar_url TEXT,
        updated_at TEXT
      )
    `);

    // 3. Skills Table
    await run(`
      CREATE TABLE IF NOT EXISTS skills (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category TEXT NOT NULL,
        name TEXT NOT NULL,
        level INTEGER NOT NULL,
        sort_order INTEGER DEFAULT 0
      )
    `);

    // 4. Projects Table
    await run(`
      CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        tech TEXT NOT NULL, -- JSON array of strings
        features TEXT NOT NULL, -- JSON array of strings
        github TEXT,
        demo TEXT,
        image TEXT,
        featured INTEGER DEFAULT 0, -- 0 or 1
        sort_order INTEGER DEFAULT 0
      )
    `);

    // 5. Education Table
    await run(`
      CREATE TABLE IF NOT EXISTS education (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        degree TEXT NOT NULL,
        institution TEXT NOT NULL,
        period TEXT NOT NULL,
        grade TEXT,
        details TEXT,
        sort_order INTEGER DEFAULT 0
      )
    `);

    // 6. Certifications Table
    await run(`
      CREATE TABLE IF NOT EXISTS certifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        issuer TEXT NOT NULL,
        link TEXT,
        badge_color TEXT,
        sort_order INTEGER DEFAULT 0
      )
    `);

    // 7. Achievements Table
    await run(`
      CREATE TABLE IF NOT EXISTS achievements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        detail TEXT,
        icon TEXT DEFAULT 'trophy',
        sort_order INTEGER DEFAULT 0
      )
    `);

    // 8. Experience Table
    await run(`
      CREATE TABLE IF NOT EXISTS experience (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        role TEXT NOT NULL,
        company TEXT NOT NULL,
        period TEXT NOT NULL,
        description TEXT NOT NULL,
        points TEXT NOT NULL, -- JSON array of strings
        sort_order INTEGER DEFAULT 0
      )
    `);

    // 9. Messages Table
    await run(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        date TEXT NOT NULL
      )
    `);

    // 10. Media Table
    await run(`
      CREATE TABLE IF NOT EXISTS media (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT NOT NULL,
        originalname TEXT NOT NULL,
        mimetype TEXT NOT NULL,
        path TEXT NOT NULL,
        size INTEGER NOT NULL,
        uploaded_at TEXT NOT NULL
      )
    `);

    // 11. Activity Logs Table
    await run(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        action TEXT NOT NULL,
        details TEXT,
        timestamp TEXT NOT NULL
      )
    `);

    console.log("Database schemas initialized.");

    // Seed Admin Credentials if absent
    const adminExists = await get("SELECT * FROM users WHERE username = 'admin'");
    if (!adminExists) {
      const hashedPassword = bcrypt.hashSync("admin123", 10);
      await run("INSERT INTO users (username, password) VALUES (?, ?)", ["admin", hashedPassword]);
      console.log("Default admin account seeded (admin / admin123).");
    }

    // Seed default Profile Bio if absent
    const profileExists = await get("SELECT * FROM profile WHERE id = 1");
    if (!profileExists) {
      const defaultRoles = JSON.stringify(["Junior Java Developer", "AI & ML Graduate", "Full Stack Developer"]);
      await run(`
        INSERT INTO profile (id, name, roles, tagline, summary, email, phone, linkedin, github, location, resume_url, avatar_url, updated_at)
        VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        "Ravindra Babu Modepalli",
        defaultRoles,
        "Building scalable applications with Java, AI, and modern web technologies.",
        "Motivated AIML graduate with strong fundamentals in Core Java, Object-Oriented Programming, SQL, REST APIs, and software development. Hands-on experience through projects in Java, Blockchain, and Artificial Intelligence systems. Passionate about solving real-world problems and building scalable applications.",
        "ravindramodepalli23@gmail.com",
        "+91 9642434880",
        "https://linkedin.com/in/ravindra",
        "https://github.com",
        "Andhra Pradesh, India",
        "",
        "/assets/hero.jpg", // uses loaded avatar path or local public image
        new Date().toLocaleString()
      ]);
      console.log("Default profile data seeded.");
    }

    // Seed default Skills if database is empty
    const skillsCount = await get("SELECT COUNT(*) as count FROM skills");
    if (skillsCount.count === 0) {
      const defaultSkills = [
        { category: "Programming Languages", name: "Java", level: 90, sort: 1 },
        { category: "Programming Languages", name: "Python", level: 85, sort: 2 },
        { category: "Programming Languages", name: "JavaScript", level: 75, sort: 3 },
        { category: "Frontend", name: "HTML5 & CSS3", level: 85, sort: 4 },
        { category: "Frontend", name: "React", level: 80, sort: 5 },
        { category: "Frontend", name: "Tailwind CSS", level: 85, sort: 6 },
        { category: "Backend & Database", name: "Java EE / Core Java", level: 90, sort: 7 },
        { category: "Backend & Database", name: "REST APIs", level: 80, sort: 8 },
        { category: "Backend & Database", name: "MySQL", level: 85, sort: 9 },
        { category: "Tools & IDES", name: "Git & GitHub", level: 85, sort: 10 },
        { category: "Tools & IDES", name: "VS Code", level: 90, sort: 11 },
        { category: "Tools & IDES", name: "Eclipse / IntelliJ", level: 80, sort: 12 },
        { category: "Soft Skills", name: "Problem Solving", level: 95, sort: 13 },
        { category: "Soft Skills", name: "Teamwork", level: 90, sort: 14 },
        { category: "Soft Skills", name: "Communication", level: 85, sort: 15 },
        { category: "Soft Skills", name: "Quick Learning", level: 90, sort: 16 }
      ];
      for (const skill of defaultSkills) {
        await run("INSERT INTO skills (category, name, level, sort_order) VALUES (?, ?, ?, ?)", [
          skill.category,
          skill.name,
          skill.level,
          skill.sort
        ]);
      }
      console.log("Default skills database seeded.");
    }

    // Seed default Projects if database is empty
    const projectsCount = await get("SELECT COUNT(*) as count FROM projects");
    if (projectsCount.count === 0) {
      const defaultProjects = [
        {
          title: "Java ATM Simulator",
          category: "Java",
          description: "A secure and complete command-line simulator representing terminal banking transaction actions, built leveraging structural OOP standards and Collections.",
          tech: JSON.stringify(["Java", "Collections", "OOP", "Console UI"]),
          features: JSON.stringify([
            "Secure Login System & User PIN validation",
            "Dynamic Account Creation and transaction ledger tracking",
            "Robust Deposit, Withdrawal, and Fund Transfer functionality",
            "Instant Mini Statement compilation",
            "Advanced custom exception handling for insufficient funds/wrong pin"
          ]),
          github: "https://github.com",
          demo: "#",
          image: "https://images.unsplash.com/photo-1501167786227-4cba60f6d58f?auto=format&fit=crop&q=80&w=600",
          featured: 1,
          sort: 1
        },
        {
          title: "Blockchain IP Protection Platform",
          category: "Blockchain",
          description: "Decentralized ownership tool built to secure, track, and authenticate patents or copyrighted media items on-chain. Built for the Smart India Hackathon.",
          tech: JSON.stringify(["Solidity", "Ethereum", "IPFS", "React", "Web3.js"]),
          features: JSON.stringify([
            "Tamper-proof ownership records registered on Ethereum blockchain",
            "Smart Contracts for intellectual property validation",
            "Decentralized media storage utilizing IPFS",
            "Live verification status checking for creators and buyers"
          ]),
          github: "https://github.com",
          demo: "#",
          image: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=600",
          featured: 1,
          sort: 2
        },
        {
          title: "AI Code Complexity Analyzer",
          category: "AI/ML",
          description: "An intelligent evaluation dashboard written in Python to perform linting, check cyclomatic complexity, and calculate structural developer productivity scoring.",
          tech: JSON.stringify(["Python", "Static Analysis", "Regex", "AST Modules"]),
          features: JSON.stringify([
            "Calculates Cyclomatic Complexity dynamically",
            "Provides actionable maintainability indexes for files",
            "Flags high cognitive load code blocks",
            "Reports insights directly into productivity scoring charts"
          ]),
          github: "https://github.com",
          demo: "#",
          image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=600",
          featured: 0,
          sort: 3
        }
      ];
      for (const p of defaultProjects) {
        await run(`
          INSERT INTO projects (title, category, description, tech, features, github, demo, image, featured, sort_order)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [p.title, p.category, p.description, p.tech, p.features, p.github, p.demo, p.image, p.featured, p.sort]);
      }
      console.log("Default projects database seeded.");
    }

    // Seed default Education if database is empty
    const eduCount = await get("SELECT COUNT(*) as count FROM education");
    if (eduCount.count === 0) {
      const defaultEdu = [
        {
          degree: "B.Tech – Artificial Intelligence & Machine Learning",
          institution: "NRI Institute of Technology",
          period: "2021 – 2025",
          grade: "CGPA: 8.6",
          details: "Specialized in Artificial Intelligence, Machine Learning, Deep Learning, Algorithm Design, and Core Software Engineering principles.",
          sort: 1
        },
        {
          degree: "Intermediate – MPC (Maths, Physics, Chemistry)",
          institution: "Sri Siddhartha Junior College",
          period: "2019 – 2021",
          grade: "CGPA: 9.19 / 10",
          details: "Completed standard secondary education focusing heavily on mathematical analysis and foundational sciences.",
          sort: 2
        },
        {
          degree: "SSC (Secondary School Certificate)",
          institution: "St. Ann's EM High School",
          period: "2019",
          grade: "CGPA: 9.0 / 10",
          details: "Acquired secondary school education with top honors.",
          sort: 3
        }
      ];
      for (const edu of defaultEdu) {
        await run(`
          INSERT INTO education (degree, institution, period, grade, details, sort_order)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [edu.degree, edu.institution, edu.period, edu.grade, edu.details, edu.sort]);
      }
      console.log("Default education records seeded.");
    }

    // Seed default Experience if database is empty
    const expCount = await get("SELECT COUNT(*) as count FROM experience");
    if (expCount.count === 0) {
      const defaultExp = [
        {
          role: "Java Developer Training",
          company: "Academic Program & Self-Directed",
          period: "2023 - Present",
          description: "Designed and implemented robust multi-tier Java applications. Learned core database integrations using SQL, REST API architecture, OOP design patterns, and debugging complex exception flows.",
          points: JSON.stringify([
            "Built ATM Simulator handling concurrent actions using Collections.",
            "Integrated secure authentication systems using Core Java and cryptography concepts.",
            "Optimized query processing times using proper DB indexing and schema design."
          ]),
          sort: 1
        },
        {
          role: "AI & ML Academic Project Research",
          company: "NRI Institute of Technology",
          period: "2024 - 2025",
          description: "Conducted research on machine learning models, code complexity tools, and model efficiency. Explored various AI optimization methods.",
          points: JSON.stringify([
            "Designed and prototyped Python-based semantic code analyzer.",
            "Calculated cyclomatic complexity and developer productivity metrics dynamically.",
            "Trained model layers for pattern recognition and syntax parsing."
          ]),
          sort: 2
        },
        {
          role: "Blockchain Developer Lead (SIH Team)",
          company: "Smart India Hackathon Hackathon Project",
          period: "2023",
          description: "Developed decentralized applications (dApps) using Ethereum smart contracts to solve national level IP security issues.",
          points: JSON.stringify([
            "Represented college as a Grand Finalist at SIH 2023.",
            "Wrote and unit-tested Solidity smart contracts for document ownership.",
            "Set up decentralized storage using IPFS to secure intellectual property assets."
          ]),
          sort: 3
        },
        {
          role: "Software Development Fundamentals",
          company: "Academic Curricula",
          period: "2021 - 2025",
          description: "Built strong engineering foundations in Data Structures, OOP, Database Systems, Operating Systems, and Version Control using Git/GitHub.",
          points: JSON.stringify([
            "Maintained structured repositories for class projects and code assessments.",
            "Collaborated in agile-like development teams for software prototype challenges.",
            "Mastered IDEs and tooling like Eclipse, VS Code, and Git command lines."
          ]),
          sort: 4
        }
      ];
      for (const exp of defaultExp) {
        await run(`
          INSERT INTO experience (role, company, period, description, points, sort_order)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [exp.role, exp.company, exp.period, exp.description, exp.points, exp.sort]);
      }
      console.log("Default experience records seeded.");
    }

    // Seed default Certifications if database is empty
    const certCount = await get("SELECT COUNT(*) as count FROM certifications");
    if (certCount.count === 0) {
      const defaultCerts = [
        {
          title: "Python (Basic) Certification",
          issuer: "HackerRank",
          link: "https://hackerrank.com",
          color: "border-green-500/20 text-green-400 bg-green-500/5",
          sort: 1
        },
        {
          title: "SQL (Intermediate) Certification",
          issuer: "HackerRank",
          link: "https://hackerrank.com",
          color: "border-blue-500/20 text-blue-400 bg-blue-500/5",
          sort: 2
        },
        {
          title: "Blockchain and Its Applications",
          issuer: "NPTEL (IIT)",
          link: "https://nptel.ac.in",
          color: "border-purple-500/20 text-purple-400 bg-purple-500/5",
          sort: 3
        }
      ];
      for (const cert of defaultCerts) {
        await run(`
          INSERT INTO certifications (title, issuer, link, badge_color, sort_order)
          VALUES (?, ?, ?, ?, ?)
        `, [cert.title, cert.issuer, cert.link, cert.color, cert.sort]);
      }
      console.log("Default certifications seeded.");
    }

    // Seed default Achievements if database is empty
    const achCount = await get("SELECT COUNT(*) as count FROM achievements");
    if (achCount.count === 0) {
      const defaultAchs = [
        {
          title: "Smart India Hackathon 2023 Grand Finalist",
          detail: "Competed at national level amongst top developer minds, presenting blockchain patent solutions.",
          icon: "trophy",
          sort: 1
        },
        {
          title: "Winner – Hacked-Life Short Film",
          detail: "First prize for direction and tech narrative at inter-college tech-culture event.",
          icon: "video",
          sort: 2
        },
        {
          title: "Winner – SUNRISE 2K24 Exhibition",
          detail: "Awarded Best Idea Presentation for intelligent AI-driven compiler utilities.",
          icon: "lightbulb",
          sort: 3
        }
      ];
      for (const ach of defaultAchs) {
        await run(`
          INSERT INTO achievements (title, detail, icon, sort_order)
          VALUES (?, ?, ?, ?)
        `, [ach.title, ach.detail, ach.icon, ach.sort]);
      }
      console.log("Default achievements seeded.");
    }
  } catch (err) {
    console.error("Error building tables / seeding default content:", err);
  }
}

module.exports = {
  db,
  query,
  run,
  get
};

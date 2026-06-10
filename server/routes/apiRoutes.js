const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../config/db");
const authMiddleware = require("../middleware/auth");

// Ensure uploads folder exists
const uploadsDir = path.resolve(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Activity Logging Helper
async function logActivity(action, details) {
  try {
    const timestamp = new Date().toLocaleString();
    await db.run("INSERT INTO activity_logs (action, details, timestamp) VALUES (?, ?, ?)", [
      action,
      details,
      timestamp
    ]);
  } catch (err) {
    console.error("Log activity failure:", err);
  }
}

/* ==========================================================================
   1. PROFILE SECTION
   ========================================================================== */
router.get("/profile", async (req, res) => {
  try {
    const profile = await db.get("SELECT * FROM profile WHERE id = 1");
    if (!profile) return res.status(404).json({ success: false, error: "Profile not found." });

    // Parse roles
    try {
      profile.roles = JSON.parse(profile.roles);
    } catch (_) {
      profile.roles = [];
    }

    res.json({ success: true, data: profile });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put("/profile", authMiddleware, async (req, res) => {
  const { name, roles, tagline, summary, email, phone, linkedin, github, location, resume_url, avatar_url } = req.body;

  if (!name) return res.status(400).json({ success: false, error: "Name field is required." });

  try {
    const rolesJson = Array.isArray(roles) ? JSON.stringify(roles) : JSON.stringify([]);
    const updatedAt = new Date().toLocaleString();

    await db.run(
      `UPDATE profile SET name = ?, roles = ?, tagline = ?, summary = ?, email = ?, phone = ?,
       linkedin = ?, github = ?, location = ?, resume_url = ?, avatar_url = ?, updated_at = ? WHERE id = 1`,
      [name, rolesJson, tagline, summary, email, phone, linkedin, github, location, resume_url, avatar_url, updatedAt]
    );

    await logActivity("UPDATE_PROFILE", "Admin updated profile bio fields.");
    res.json({ success: true, message: "Profile updated successfully." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ==========================================================================
   2. SKILLS CRUD
   ========================================================================== */
router.get("/skills", async (req, res) => {
  try {
    const skills = await db.query("SELECT * FROM skills ORDER BY sort_order ASC, id ASC");
    res.json({ success: true, data: skills });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/skills", authMiddleware, async (req, res) => {
  const { category, name, level, sort_order } = req.body;
  if (!category || !name || level === undefined) {
    return res.status(400).json({ success: false, error: "Please enter category, skill name, and level." });
  }

  try {
    const resDb = await db.run("INSERT INTO skills (category, name, level, sort_order) VALUES (?, ?, ?, ?)", [
      category,
      name,
      level,
      sort_order || 0
    ]);
    await logActivity("ADD_SKILL", `Added skill: ${name} in ${category}`);
    res.status(201).json({ success: true, data: { id: resDb.id, category, name, level, sort_order: sort_order || 0 } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put("/skills/:id", authMiddleware, async (req, res) => {
  const { category, name, level, sort_order } = req.body;
  const { id } = req.params;

  try {
    const skill = await db.get("SELECT * FROM skills WHERE id = ?", [id]);
    if (!skill) return res.status(404).json({ success: false, error: "Skill not found." });

    await db.run("UPDATE skills SET category = ?, name = ?, level = ?, sort_order = ? WHERE id = ?", [
      category || skill.category,
      name || skill.name,
      level !== undefined ? level : skill.level,
      sort_order !== undefined ? sort_order : skill.sort_order,
      id
    ]);

    await logActivity("EDIT_SKILL", `Edited skill: ${name || skill.name}`);
    res.json({ success: true, message: "Skill updated successfully." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete("/skills/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const skill = await db.get("SELECT * FROM skills WHERE id = ?", [id]);
    if (!skill) return res.status(404).json({ success: false, error: "Skill not found." });

    await db.run("DELETE FROM skills WHERE id = ?", [id]);
    await logActivity("DELETE_SKILL", `Deleted skill: ${skill.name}`);
    res.json({ success: true, message: "Skill deleted successfully." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ==========================================================================
   3. PROJECTS CRUD
   ========================================================================== */
router.get("/projects", async (req, res) => {
  try {
    const projects = await db.query("SELECT * FROM projects ORDER BY sort_order ASC, id DESC");
    const formatted = projects.map((p) => {
      try { p.tech = JSON.parse(p.tech); } catch (_) { p.tech = []; }
      try { p.features = JSON.parse(p.features); } catch (_) { p.features = []; }
      return p;
    });
    res.json({ success: true, data: formatted });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/projects", authMiddleware, async (req, res) => {
  const { title, category, description, tech, features, github, demo, image, featured, sort_order } = req.body;

  if (!title || !category || !description) {
    return res.status(400).json({ success: false, error: "Title, category, and description are required fields." });
  }

  try {
    const techJson = Array.isArray(tech) ? JSON.stringify(tech) : JSON.stringify([]);
    const featuresJson = Array.isArray(features) ? JSON.stringify(features) : JSON.stringify([]);

    const resDb = await db.run(
      `INSERT INTO projects (title, category, description, tech, features, github, demo, image, featured, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, category, description, techJson, featuresJson, github, demo, image, featured ? 1 : 0, sort_order || 0]
    );

    await logActivity("ADD_PROJECT", `Added project: ${title}`);
    res.status(201).json({ success: true, id: resDb.id });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put("/projects/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { title, category, description, tech, features, github, demo, image, featured, sort_order } = req.body;

  try {
    const p = await db.get("SELECT * FROM projects WHERE id = ?", [id]);
    if (!p) return res.status(404).json({ success: false, error: "Project not found." });

    const techJson = Array.isArray(tech) ? JSON.stringify(tech) : p.tech;
    const featuresJson = Array.isArray(features) ? JSON.stringify(features) : p.features;

    await db.run(
      `UPDATE projects SET title = ?, category = ?, description = ?, tech = ?, features = ?,
       github = ?, demo = ?, image = ?, featured = ?, sort_order = ? WHERE id = ?`,
      [
        title || p.title,
        category || p.category,
        description || p.description,
        techJson,
        featuresJson,
        github !== undefined ? github : p.github,
        demo !== undefined ? demo : p.demo,
        image !== undefined ? image : p.image,
        featured !== undefined ? (featured ? 1 : 0) : p.featured,
        sort_order !== undefined ? sort_order : p.sort_order,
        id
      ]
    );

    await logActivity("EDIT_PROJECT", `Edited project: ${title || p.title}`);
    res.json({ success: true, message: "Project updated successfully." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete("/projects/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const p = await db.get("SELECT * FROM projects WHERE id = ?", [id]);
    if (!p) return res.status(404).json({ success: false, error: "Project not found." });

    await db.run("DELETE FROM projects WHERE id = ?", [id]);
    await logActivity("DELETE_PROJECT", `Deleted project: ${p.title}`);
    res.json({ success: true, message: "Project deleted successfully." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ==========================================================================
   4. EDUCATION CRUD
   ========================================================================== */
router.get("/education", async (req, res) => {
  try {
    const education = await db.query("SELECT * FROM education ORDER BY sort_order ASC, id ASC");
    res.json({ success: true, data: education });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/education", authMiddleware, async (req, res) => {
  const { degree, institution, period, grade, details, sort_order } = req.body;
  if (!degree || !institution || !period) {
    return res.status(400).json({ success: false, error: "Degree, institution, and period are required." });
  }

  try {
    const resDb = await db.run(
      "INSERT INTO education (degree, institution, period, grade, details, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
      [degree, institution, period, grade, details, sort_order || 0]
    );
    await logActivity("ADD_EDUCATION", `Added education: ${degree}`);
    res.status(201).json({ success: true, id: resDb.id });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put("/education/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { degree, institution, period, grade, details, sort_order } = req.body;

  try {
    const edu = await db.get("SELECT * FROM education WHERE id = ?", [id]);
    if (!edu) return res.status(404).json({ success: false, error: "Education record not found." });

    await db.run(
      `UPDATE education SET degree = ?, institution = ?, period = ?, grade = ?, details = ?, sort_order = ?
       WHERE id = ?`,
      [
        degree || edu.degree,
        institution || edu.institution,
        period || edu.period,
        grade !== undefined ? grade : edu.grade,
        details !== undefined ? details : edu.details,
        sort_order !== undefined ? sort_order : edu.sort_order,
        id
      ]
    );

    await logActivity("EDIT_EDUCATION", `Edited education: ${degree || edu.degree}`);
    res.json({ success: true, message: "Education record updated." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete("/education/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const edu = await db.get("SELECT * FROM education WHERE id = ?", [id]);
    if (!edu) return res.status(404).json({ success: false, error: "Education record not found." });

    await db.run("DELETE FROM education WHERE id = ?", [id]);
    await logActivity("DELETE_EDUCATION", `Deleted education: ${edu.degree}`);
    res.json({ success: true, message: "Education record deleted successfully." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ==========================================================================
   5. CERTIFICATIONS CRUD
   ========================================================================== */
router.get("/certifications", async (req, res) => {
  try {
    const certifications = await db.query("SELECT * FROM certifications ORDER BY sort_order ASC, id DESC");
    res.json({ success: true, data: certifications });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/certifications", authMiddleware, async (req, res) => {
  const { title, issuer, link, badge_color, sort_order } = req.body;
  if (!title || !issuer) {
    return res.status(400).json({ success: false, error: "Certification Title and Issuer are required." });
  }

  try {
    const resDb = await db.run(
      "INSERT INTO certifications (title, issuer, link, badge_color, sort_order) VALUES (?, ?, ?, ?, ?)",
      [title, issuer, link, badge_color || "border-purple-500/20 text-purple-400 bg-purple-500/5", sort_order || 0]
    );
    await logActivity("ADD_CERT", `Added certification: ${title}`);
    res.status(201).json({ success: true, id: resDb.id });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put("/certifications/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { title, issuer, link, badge_color, sort_order } = req.body;

  try {
    const cert = await db.get("SELECT * FROM certifications WHERE id = ?", [id]);
    if (!cert) return res.status(404).json({ success: false, error: "Certification not found." });

    await db.run(
      "UPDATE certifications SET title = ?, issuer = ?, link = ?, badge_color = ?, sort_order = ? WHERE id = ?",
      [
        title || cert.title,
        issuer || cert.issuer,
        link !== undefined ? link : cert.link,
        badge_color || cert.badge_color,
        sort_order !== undefined ? sort_order : cert.sort_order,
        id
      ]
    );

    await logActivity("EDIT_CERT", `Edited certification: ${title || cert.title}`);
    res.json({ success: true, message: "Certification updated." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete("/certifications/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const cert = await db.get("SELECT * FROM certifications WHERE id = ?", [id]);
    if (!cert) return res.status(404).json({ success: false, error: "Certification not found." });

    await db.run("DELETE FROM certifications WHERE id = ?", [id]);
    await logActivity("DELETE_CERT", `Deleted certification: ${cert.title}`);
    res.json({ success: true, message: "Certification deleted." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ==========================================================================
   6. ACHIEVEMENTS CRUD
   ========================================================================== */
router.get("/achievements", async (req, res) => {
  try {
    const achievements = await db.query("SELECT * FROM achievements ORDER BY sort_order ASC, id ASC");
    res.json({ success: true, data: achievements });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/achievements", authMiddleware, async (req, res) => {
  const { title, detail, icon, sort_order } = req.body;
  if (!title) return res.status(400).json({ success: false, error: "Achievement Title is required." });

  try {
    const resDb = await db.run("INSERT INTO achievements (title, detail, icon, sort_order) VALUES (?, ?, ?, ?)", [
      title,
      detail,
      icon || "trophy",
      sort_order || 0
    ]);
    await logActivity("ADD_ACHIEVEMENT", `Added achievement: ${title}`);
    res.status(201).json({ success: true, id: resDb.id });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put("/achievements/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { title, detail, icon, sort_order } = req.body;

  try {
    const ach = await db.get("SELECT * FROM achievements WHERE id = ?", [id]);
    if (!ach) return res.status(404).json({ success: false, error: "Achievement not found." });

    await db.run("UPDATE achievements SET title = ?, detail = ?, icon = ?, sort_order = ? WHERE id = ?", [
      title || ach.title,
      detail !== undefined ? detail : ach.detail,
      icon || ach.icon,
      sort_order !== undefined ? sort_order : ach.sort_order,
      id
    ]);

    await logActivity("EDIT_ACHIEVEMENT", `Edited achievement: ${title || ach.title}`);
    res.json({ success: true, message: "Achievement updated." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete("/achievements/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const ach = await db.get("SELECT * FROM achievements WHERE id = ?", [id]);
    if (!ach) return res.status(404).json({ success: false, error: "Achievement not found." });

    await db.run("DELETE FROM achievements WHERE id = ?", [id]);
    await logActivity("DELETE_ACHIEVEMENT", `Deleted achievement: ${ach.title}`);
    res.json({ success: true, message: "Achievement deleted." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ==========================================================================
   7. EXPERIENCE CRUD
   ========================================================================== */
router.get("/experience", async (req, res) => {
  try {
    const experience = await db.query("SELECT * FROM experience ORDER BY sort_order ASC, id ASC");
    const formatted = experience.map((exp) => {
      try { exp.points = JSON.parse(exp.points); } catch (_) { exp.points = []; }
      return exp;
    });
    res.json({ success: true, data: formatted });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/experience", authMiddleware, async (req, res) => {
  const { role, company, period, description, points, sort_order } = req.body;
  if (!role || !company || !period) {
    return res.status(400).json({ success: false, error: "Role, company, and period are required." });
  }

  try {
    const pointsJson = Array.isArray(points) ? JSON.stringify(points) : JSON.stringify([]);
    const resDb = await db.run(
      "INSERT INTO experience (role, company, period, description, points, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
      [role, company, period, description || "", pointsJson, sort_order || 0]
    );

    await logActivity("ADD_EXPERIENCE", `Added experience: ${role} at ${company}`);
    res.status(201).json({ success: true, id: resDb.id });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put("/experience/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { role, company, period, description, points, sort_order } = req.body;

  try {
    const exp = await db.get("SELECT * FROM experience WHERE id = ?", [id]);
    if (!exp) return res.status(404).json({ success: false, error: "Experience not found." });

    const pointsJson = Array.isArray(points) ? JSON.stringify(points) : exp.points;

    await db.run(
      `UPDATE experience SET role = ?, company = ?, period = ?, description = ?, points = ?, sort_order = ?
       WHERE id = ?`,
      [
        role || exp.role,
        company || exp.company,
        period || exp.period,
        description !== undefined ? description : exp.description,
        pointsJson,
        sort_order !== undefined ? sort_order : exp.sort_order,
        id
      ]
    );

    await logActivity("EDIT_EXPERIENCE", `Edited experience: ${role || exp.role}`);
    res.json({ success: true, message: "Experience updated." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete("/experience/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const exp = await db.get("SELECT * FROM experience WHERE id = ?", [id]);
    if (!exp) return res.status(404).json({ success: false, error: "Experience not found." });

    await db.run("DELETE FROM experience WHERE id = ?", [id]);
    await logActivity("DELETE_EXPERIENCE", `Deleted experience: ${exp.role}`);
    res.json({ success: true, message: "Experience deleted successfully." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ==========================================================================
   8. CONTACT FORM MESSAGES
   ========================================================================== */
router.post("/messages", async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, error: "Please fill in all form fields." });
  }

  try {
    const dateStr = new Date().toLocaleString();
    await db.run(
      "INSERT INTO messages (name, email, subject, message, date) VALUES (?, ?, ?, ?, ?)",
      [name, email, subject, message, dateStr]
    );

    await logActivity("NEW_MESSAGE", `Received message from ${name} (${email}) - Sub: ${subject}`);
    res.json({ success: true, message: "Message submitted successfully." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/messages", authMiddleware, async (req, res) => {
  try {
    const messages = await db.query("SELECT * FROM messages ORDER BY id DESC");
    res.json({ success: true, data: messages });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete("/messages/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const msg = await db.get("SELECT * FROM messages WHERE id = ?", [id]);
    if (!msg) return res.status(404).json({ success: false, error: "Message not found." });

    await db.run("DELETE FROM messages WHERE id = ?", [id]);
    await logActivity("DELETE_MESSAGE", `Deleted message from ${msg.name}`);
    res.json({ success: true, message: "Message deleted successfully." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ==========================================================================
   9. MEDIA MANAGER & FILE UPLOADS
   ========================================================================== */
router.post("/media/upload", authMiddleware, upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: "No file was uploaded." });
  }

  try {
    const uploadedAt = new Date().toLocaleString();
    const filePath = `/uploads/${req.file.filename}`;

    const resDb = await db.run(
      `INSERT INTO media (filename, originalname, mimetype, path, size, uploaded_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.file.filename, req.file.originalname, req.file.mimetype, filePath, req.file.size, uploadedAt]
    );

    await logActivity("UPLOAD_FILE", `Uploaded file: ${req.file.originalname}`);

    res.status(201).json({
      success: true,
      data: {
        id: resDb.id,
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        path: filePath,
        size: req.file.size,
        uploaded_at: uploadedAt
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/media", authMiddleware, async (req, res) => {
  try {
    const files = await db.query("SELECT * FROM media ORDER BY id DESC");
    res.json({ success: true, data: files });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete("/media/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const file = await db.get("SELECT * FROM media WHERE id = ?", [id]);
    if (!file) return res.status(404).json({ success: false, error: "Media item not found in DB." });

    // Remove from physical disk
    const physicalPath = path.resolve(__dirname, "../uploads", file.filename);
    if (fs.existsSync(physicalPath)) {
      fs.unlinkSync(physicalPath);
    }

    await db.run("DELETE FROM media WHERE id = ?", [id]);
    await logActivity("DELETE_FILE", `Deleted media file: ${file.originalname}`);

    res.json({ success: true, message: "Media deleted successfully." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/* ==========================================================================
   10. DATA BACKUP (IMPORT / EXPORT)
   ========================================================================== */
router.get("/backup/export", authMiddleware, async (req, res) => {
  try {
    const profile = await db.get("SELECT * FROM profile WHERE id = 1");
    const skills = await db.query("SELECT * FROM skills");
    const projects = await db.query("SELECT * FROM projects");
    const education = await db.query("SELECT * FROM education");
    const certifications = await db.query("SELECT * FROM certifications");
    const achievements = await db.query("SELECT * FROM achievements");
    const experience = await db.query("SELECT * FROM experience");

    const exportData = {
      profile,
      skills,
      projects,
      education,
      certifications,
      achievements,
      experience,
      exported_at: new Date().toLocaleString()
    };

    res.json({ success: true, data: exportData });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/backup/import", authMiddleware, async (req, res) => {
  const { profile, skills, projects, education, certifications, achievements, experience } = req.body;

  if (!profile && !skills && !projects && !education && !certifications && !achievements && !experience) {
    return res.status(400).json({ success: false, error: "No portfolio backup tables provided in payload." });
  }

  try {
    // 1. Profile Restore
    if (profile) {
      const rolesStr = Array.isArray(profile.roles) ? JSON.stringify(profile.roles) : profile.roles;
      await db.run(
        `UPDATE profile SET name = ?, roles = ?, tagline = ?, summary = ?, email = ?, phone = ?,
         linkedin = ?, github = ?, location = ?, resume_url = ?, avatar_url = ?, updated_at = ? WHERE id = 1`,
        [
          profile.name,
          rolesStr,
          profile.tagline,
          profile.summary,
          profile.email,
          profile.phone,
          profile.linkedin,
          profile.github,
          profile.location,
          profile.resume_url,
          profile.avatar_url,
          new Date().toLocaleString()
        ]
      );
    }

    // Helper bulk re-insert transaction
    const bulkInsert = async (tableName, columns, list) => {
      if (!list || !Array.isArray(list)) return;
      await db.run(`DELETE FROM ${tableName}`);
      const placeholders = columns.map(() => "?").join(",");
      for (const item of list) {
        const vals = columns.map((col) => {
          const val = item[col];
          if (typeof val === "object" && val !== null) {
            return JSON.stringify(val);
          }
          return val;
        });
        await db.run(`INSERT INTO ${tableName} (${columns.join(",")}) VALUES (${placeholders})`, vals);
      }
    };

    await bulkInsert("skills", ["category", "name", "level", "sort_order"], skills);
    await bulkInsert("projects", ["title", "category", "description", "tech", "features", "github", "demo", "image", "featured", "sort_order"], projects);
    await bulkInsert("education", ["degree", "institution", "period", "grade", "details", "sort_order"], education);
    await bulkInsert("certifications", ["title", "issuer", "link", "badge_color", "sort_order"], certifications);
    await bulkInsert("achievements", ["title", "detail", "icon", "sort_order"], achievements);
    await bulkInsert("experience", ["role", "company", "period", "description", "points", "sort_order"], experience);

    await logActivity("IMPORT_BACKUP", "Admin restored portfolio data successfully via JSON file.");
    res.json({ success: true, message: "Backup data imported successfully." });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/backup/download (Downloads raw database file)
router.get("/backup/download", authMiddleware, (req, res) => {
  const dbFile = path.resolve(__dirname, "../database.sqlite");
  if (fs.existsSync(dbFile)) {
    res.download(dbFile, "portfolio-database-backup.sqlite");
  } else {
    res.status(404).json({ success: false, error: "Database file not found." });
  }
});

/* ==========================================================================
   11. SYSTEM LOGS & ANALYTICS OVERVIEW
   ========================================================================== */
router.get("/logs", authMiddleware, async (req, res) => {
  try {
    const logs = await db.query("SELECT * FROM activity_logs ORDER BY id DESC LIMIT 100");
    res.json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/analytics/overview", authMiddleware, async (req, res) => {
  try {
    const projects = await db.get("SELECT COUNT(*) as count FROM projects");
    const skills = await db.get("SELECT COUNT(*) as count FROM skills");
    const certs = await db.get("SELECT COUNT(*) as count FROM certifications");
    const achs = await db.get("SELECT COUNT(*) as count FROM achievements");
    const profile = await db.get("SELECT updated_at FROM profile WHERE id = 1");
    const messages = await db.get("SELECT COUNT(*) as count FROM messages");
    const recentLogs = await db.query("SELECT * FROM activity_logs ORDER BY id DESC LIMIT 5");

    res.json({
      success: true,
      data: {
        totalProjects: projects.count,
        totalSkills: skills.count,
        totalCertifications: certs.count,
        totalAchievements: achs.count,
        totalMessages: messages.count,
        lastUpdated: profile ? profile.updated_at : "N/A",
        recentLogs
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;

import React, { useState, useEffect, useRef } from "react";
import {
  X, Lock, Key, Mail, Settings, LogOut, Trash2, Save, Terminal,
  ShieldAlert, FolderKanban, Award, GraduationCap, Briefcase, Plus,
  FileText, Upload, Database, Eye, RefreshCw, CheckCircle, ArrowUp, ArrowDown,
  Activity, Download, FileJson, Info
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const AdminPortal = ({
  isOpen,
  onClose,
  onRefresh,
  profileData,
  projectsList,
  skillsList,
  certificationsList,
  educationList,
  experienceList,
  achievementsList
}) => {
  // Session Persistence
  const [token, setToken] = useState(() => localStorage.getItem("admin_token") || "");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Active Menu: overview, profile, skills, projects, timelines, certs, inbox, media, logs, backup
  const [activeTab, setActiveTab] = useState("overview");
  
  // States for dynamic panels
  const [analytics, setAnalytics] = useState(null);
  const [logs, setLogs] = useState([]);
  const [messages, setMessages] = useState([]);
  const [mediaFiles, setMediaFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  // Toast Notification State
  const [toast, setToast] = useState(null);
  const triggerToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // 1. Profile States
  const [profileForm, setProfileForm] = useState({
    name: "",
    roles: "",
    tagline: "",
    summary: "",
    email: "",
    phone: "",
    linkedin: "",
    github: "",
    location: "",
    resume_url: "",
    avatar_url: ""
  });
  const [isAutoSave, setIsAutoSave] = useState(false);
  const [saveStatus, setSaveStatus] = useState("idle"); // idle, saving, saved
  const autoSaveTimeout = useRef(null);

  // 2. Skill States
  const [skillForm, setSkillForm] = useState({ category: "Programming Languages", name: "", level: 80, id: null });

  // 3. Project States
  const [projectForm, setProjectForm] = useState({
    id: null,
    title: "",
    category: "Java",
    description: "",
    tech: "",
    features: "",
    github: "",
    demo: "",
    image: "",
    featured: false
  });

  // 4. Timeline (Edu/Exp) States
  const [eduForm, setEduForm] = useState({ id: null, degree: "", institution: "", period: "", grade: "", details: "" });
  const [expForm, setExpForm] = useState({ id: null, role: "", company: "", period: "", description: "", points: "" });

  // 5. Cert & Achievement States
  const [certForm, setCertForm] = useState({ id: null, title: "", issuer: "", link: "", badge_color: "border-purple-500/20 text-purple-400 bg-purple-500/5" });
  const [achForm, setAchForm] = useState({ id: null, title: "", detail: "", icon: "trophy" });

  // Session Check on Mount / Token change
  useEffect(() => {
    if (token) {
      fetch("/api/auth/me", {
        headers: { "Authorization": `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setIsLoggedIn(true);
            setToken(token);
            localStorage.setItem("admin_token", token);
          } else {
            handleLogout();
          }
        })
        .catch(() => handleLogout());
    }
  }, [token]);

  // Load contextual dashboard data once logged in
  useEffect(() => {
    if (isLoggedIn) {
      loadOverviewStats();
      loadInboxMessages();
      loadMediaLibrary();
      loadLogs();
      if (profileData) {
        setProfileForm({
          ...profileData,
          roles: Array.isArray(profileData.roles) ? profileData.roles.join(", ") : profileData.roles || ""
        });
      }
    }
  }, [isLoggedIn, profileData]);

  // REST Calls
  const loadOverviewStats = async () => {
    try {
      const res = await fetch("/api/analytics/overview", { headers: { "Authorization": `Bearer ${token}` } });
      const d = await res.json();
      if (d.success) setAnalytics(d.data);
    } catch (_) {}
  };

  const loadInboxMessages = async () => {
    try {
      const res = await fetch("/api/messages", { headers: { "Authorization": `Bearer ${token}` } });
      const d = await res.json();
      if (d.success) setMessages(d.data);
    } catch (_) {}
  };

  const loadMediaLibrary = async () => {
    try {
      const res = await fetch("/api/media", { headers: { "Authorization": `Bearer ${token}` } });
      const d = await res.json();
      if (d.success) setMediaFiles(d.data);
    } catch (_) {}
  };

  const loadLogs = async () => {
    try {
      const res = await fetch("/api/logs", { headers: { "Authorization": `Bearer ${token}` } });
      const d = await res.json();
      if (d.success) setLogs(d.data);
    } catch (_) {}
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "admin", password })
      });
      const data = await res.json();
      setIsLoading(false);
      if (data.success) {
        setToken(data.token);
        localStorage.setItem("admin_token", data.token);
        setIsLoggedIn(true);
        triggerToast("Logged in successfully!");
      } else {
        setError(data.error || "Login failed.");
      }
    } catch (err) {
      setIsLoading(false);
      setError("Failed to connect to backend server.");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setToken("");
    localStorage.removeItem("admin_token");
    setUsername("");
    setPassword("");
    triggerToast("Logged out successfully.");
  };

  // 1. Bio / Profile Save
  const saveProfile = async (customData = null) => {
    setSaveStatus("saving");
    const dataToSend = customData || {
      ...profileForm,
      roles: profileForm.roles.split(",").map(r => r.trim()).filter(Boolean)
    };

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(dataToSend)
      });
      const data = await res.json();
      if (data.success) {
        setSaveStatus("saved");
        triggerToast("Profile details updated.");
        onRefresh();
        loadOverviewStats();
        setTimeout(() => setSaveStatus("idle"), 2000);
      } else {
        setSaveStatus("idle");
        triggerToast(data.error || "Save profile failed", "error");
      }
    } catch (_) {
      setSaveStatus("idle");
      triggerToast("Network error saving profile", "error");
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => {
      const updated = { ...prev, [name]: value };
      
      // Auto-save logic
      if (isAutoSave) {
        setSaveStatus("saving");
        if (autoSaveTimeout.current) clearTimeout(autoSaveTimeout.current);
        autoSaveTimeout.current = setTimeout(() => {
          const rolesArr = name === "roles" ? value.split(",").map(r => r.trim()).filter(Boolean) : prev.roles.split(",").map(r => r.trim()).filter(Boolean);
          saveProfile({
            ...updated,
            roles: rolesArr
          });
        }, 1500);
      }

      return updated;
    });
  };

  // 2. Skills CRUD
  const saveSkill = async (e) => {
    e.preventDefault();
    const isEdit = skillForm.id !== null;
    const url = isEdit ? `/api/skills/${skillForm.id}` : "/api/skills";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          category: skillForm.category,
          name: skillForm.name,
          level: parseInt(skillForm.level),
          sort_order: 0
        })
      });
      const data = await res.json();
      if (data.success) {
        triggerToast(isEdit ? "Skill updated." : "Skill added successfully.");
        setSkillForm({ category: "Programming Languages", name: "", level: 80, id: null });
        onRefresh();
        loadOverviewStats();
        loadLogs();
      }
    } catch (_) {}
  };

  const deleteSkill = async (id) => {
    if (confirm("Delete this skill?")) {
      try {
        await fetch(`/api/skills/${id}`, {
          method: "DELETE",
          headers: { "Authorization": `Bearer ${token}` }
        });
        triggerToast("Skill deleted.");
        onRefresh();
        loadOverviewStats();
        loadLogs();
      } catch (_) {}
    }
  };

  // 3. Projects CRUD & Reorder
  const saveProject = async (e) => {
    e.preventDefault();
    const isEdit = projectForm.id !== null;
    const url = isEdit ? `/api/projects/${projectForm.id}` : "/api/projects";
    const method = isEdit ? "PUT" : "POST";

    const techArr = projectForm.tech.split(",").map(t => t.trim()).filter(Boolean);
    const featArr = projectForm.features.split("\n").map(f => f.trim()).filter(Boolean);

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          title: projectForm.title,
          category: projectForm.category,
          description: projectForm.description,
          tech: techArr,
          features: featArr,
          github: projectForm.github,
          demo: projectForm.demo,
          image: projectForm.image,
          featured: projectForm.featured
        })
      });
      const data = await res.json();
      if (data.success) {
        triggerToast(isEdit ? "Project edited." : "Project created successfully.");
        setProjectForm({ id: null, title: "", category: "Java", description: "", tech: "", features: "", github: "", demo: "", image: "", featured: false });
        onRefresh();
        loadOverviewStats();
        loadLogs();
      }
    } catch (_) {}
  };

  const deleteProject = async (id) => {
    if (confirm("Delete this project?")) {
      try {
        await fetch(`/api/projects/${id}`, {
          method: "DELETE",
          headers: { "Authorization": `Bearer ${token}` }
        });
        triggerToast("Project deleted.");
        onRefresh();
        loadOverviewStats();
        loadLogs();
      } catch (_) {}
    }
  };

  const moveProjectOrder = async (id, direction) => {
    // Propose simple up/down local order swapping
    const idx = projectsList.findIndex(p => p.id === id);
    if (idx === -1) return;
    if (direction === "up" && idx === 0) return;
    if (direction === "down" && idx === projectsList.length - 1) return;

    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    const currentProj = projectsList[idx];
    const swapProj = projectsList[swapIdx];

    try {
      // Swap order tags in database
      await fetch(`/api/projects/${currentProj.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ sort_order: swapProj.sort_order || 0 })
      });
      await fetch(`/api/projects/${swapProj.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ sort_order: currentProj.sort_order || 0 })
      });
      onRefresh();
      triggerToast("Reordered project sequence.");
    } catch (_) {}
  };

  // 4. Education CRUD
  const saveEducation = async (e) => {
    e.preventDefault();
    const isEdit = eduForm.id !== null;
    const url = isEdit ? `/api/education/${eduForm.id}` : "/api/education";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(eduForm)
      });
      const data = await res.json();
      if (data.success) {
        triggerToast("Education details updated.");
        setEduForm({ id: null, degree: "", institution: "", period: "", grade: "", details: "" });
        onRefresh();
        loadLogs();
      }
    } catch (_) {}
  };

  const deleteEdu = async (id) => {
    if (confirm("Delete this education timeline node?")) {
      try {
        await fetch(`/api/education/${id}`, {
          method: "DELETE",
          headers: { "Authorization": `Bearer ${token}` }
        });
        triggerToast("Education deleted.");
        onRefresh();
        loadLogs();
      } catch (_) {}
    }
  };

  // 5. Experience CRUD
  const saveExperience = async (e) => {
    e.preventDefault();
    const isEdit = expForm.id !== null;
    const url = isEdit ? `/api/experience/${expForm.id}` : "/api/experience";
    const method = isEdit ? "PUT" : "POST";

    const pointsArr = expForm.points.split("\n").map(p => p.trim()).filter(Boolean);

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          ...expForm,
          points: pointsArr
        })
      });
      const data = await res.json();
      if (data.success) {
        triggerToast("Experience timeline updated.");
        setExpForm({ id: null, role: "", company: "", period: "", description: "", points: "" });
        onRefresh();
        loadLogs();
      }
    } catch (_) {}
  };

  const deleteExp = async (id) => {
    if (confirm("Delete this experience record?")) {
      try {
        await fetch(`/api/experience/${id}`, {
          method: "DELETE",
          headers: { "Authorization": `Bearer ${token}` }
        });
        triggerToast("Experience record deleted.");
        onRefresh();
        loadLogs();
      } catch (_) {}
    }
  };

  // 6. Certifications CRUD
  const saveCert = async (e) => {
    e.preventDefault();
    const isEdit = certForm.id !== null;
    const url = isEdit ? `/api/certifications/${certForm.id}` : "/api/certifications";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(certForm)
      });
      const data = await res.json();
      if (data.success) {
        triggerToast("Certification updated.");
        setCertForm({ id: null, title: "", issuer: "", link: "", badge_color: "border-purple-500/20 text-purple-400 bg-purple-500/5" });
        onRefresh();
        loadOverviewStats();
        loadLogs();
      }
    } catch (_) {}
  };

  const deleteCert = async (id) => {
    if (confirm("Delete this certification?")) {
      try {
        await fetch(`/api/certifications/${id}`, {
          method: "DELETE",
          headers: { "Authorization": `Bearer ${token}` }
        });
        triggerToast("Certification removed.");
        onRefresh();
        loadOverviewStats();
        loadLogs();
      } catch (_) {}
    }
  };

  // 7. Achievements CRUD
  const saveAchievement = async (e) => {
    e.preventDefault();
    const isEdit = achForm.id !== null;
    const url = isEdit ? `/api/achievements/${achForm.id}` : "/api/achievements";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(achForm)
      });
      const data = await res.json();
      if (data.success) {
        triggerToast("Achievement saved.");
        setAchForm({ id: null, title: "", detail: "", icon: "trophy" });
        onRefresh();
        loadOverviewStats();
        loadLogs();
      }
    } catch (_) {}
  };

  const deleteAchievement = async (id) => {
    if (confirm("Delete this achievement?")) {
      try {
        await fetch(`/api/achievements/${id}`, {
          method: "DELETE",
          headers: { "Authorization": `Bearer ${token}` }
        });
        triggerToast("Achievement deleted.");
        onRefresh();
        loadOverviewStats();
        loadLogs();
      } catch (_) {}
    }
  };

  // 8. Messages Delete
  const deleteInboxMessage = async (id) => {
    if (confirm("Delete message query?")) {
      try {
        await fetch(`/api/messages/${id}`, {
          method: "DELETE",
          headers: { "Authorization": `Bearer ${token}` }
        });
        triggerToast("Message deleted.");
        loadInboxMessages();
        loadOverviewStats();
      } catch (_) {}
    }
  };

  // 9. Media & Uploader
  const handleMediaUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formDataObj = new FormData();
    formDataObj.append("file", file);

    setIsUploading(true);
    try {
      const res = await fetch("/api/media/upload", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: formDataObj
      });
      const data = await res.json();
      setIsUploading(false);
      if (data.success) {
        triggerToast("Media uploaded successfully.");
        loadMediaLibrary();
        loadLogs();
      } else {
        triggerToast(data.error || "Upload failed.", "error");
      }
    } catch (_) {
      setIsUploading(false);
      triggerToast("Upload network error.", "error");
    }
  };

  const deleteMedia = async (id) => {
    if (confirm("Delete this file permanently from disk?")) {
      try {
        await fetch(`/api/media/${id}`, {
          method: "DELETE",
          headers: { "Authorization": `Bearer ${token}` }
        });
        triggerToast("File deleted.");
        loadMediaLibrary();
        loadLogs();
      } catch (_) {}
    }
  };

  // 10. Backup & Restore (JSON Exports / Imports)
  const handleExportBackup = async () => {
    try {
      const res = await fetch("/api/backup/export", { headers: { "Authorization": `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) {
        const jsonStr = JSON.stringify(data.data, null, 2);
        const blob = new Blob([jsonStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `portfolio_backup_${Date.now()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        triggerToast("JSON backup downloaded.");
      }
    } catch (_) {}
  };

  const handleImportBackup = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        if (!confirm("Overwriting current portfolio tables with this file. Proceed?")) return;

        const res = await fetch("/api/backup/import", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(parsed)
        });
        const data = await res.json();
        if (data.success) {
          triggerToast("Portfolio database tables restored!");
          onRefresh();
          loadOverviewStats();
          loadLogs();
        } else {
          alert("Import failed: " + data.error);
        }
      } catch (err) {
        alert("Failed to parse JSON backup: " + err.message);
      }
    };
    reader.readAsText(file);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4">
      {/* Dimmed backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#030303]/85 backdrop-blur-md"
      />

      {/* Vercel-like Premium UI Panel */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 20 }}
        className="w-full max-w-6xl h-full md:h-[90vh] bg-slate-950 border border-white/10 flex flex-col md:flex-row overflow-hidden relative z-10 md:rounded-2xl shadow-2xl"
      >
        {/* Toast Notification Box */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -20, x: "-50%" }}
              animate={{ opacity: 1, y: 0, x: "-50%" }}
              exit={{ opacity: 0, y: -20, x: "-50%" }}
              className={`absolute top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl border flex items-center gap-2 text-xs font-bold shadow-lg ${
                toast.type === "success" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>

        {!isLoggedIn ? (
          /* LOGIN BLOCK */
          <div className="flex-grow flex flex-col items-center justify-center p-6 min-h-screen md:min-h-0">
            <form onSubmit={handleLogin} className="w-full max-w-sm p-8 rounded-2xl glass-panel border border-white/10 space-y-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-xl bg-accent-indigo/15 border border-accent-indigo/30 text-accent-indigo flex items-center justify-center mx-auto shadow-inner">
                  <Lock className="w-5.5 h-5.5" />
                </div>
                <h2 className="text-xl font-extrabold text-white">Admin Dashboard</h2>
                <p className="text-xs text-slate-500 font-mono">Enter your secure passkey to continue</p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Passkey</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 outline-none text-sm text-white focus:border-accent-indigo transition-colors"
                    placeholder="Enter Passkey"
                    required
                  />
                </div>
              </div>

              {error && <p className="text-red-400 text-xs font-mono text-center">{error}</p>}

              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-r from-accent-indigo to-accent-purple hover:from-accent-indigo/90 hover:to-accent-purple/90 text-white rounded-xl font-bold text-sm hover:shadow-lg hover:shadow-accent-indigo/25 transform hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Verify Identity"}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl font-bold text-sm transition-all cursor-pointer flex items-center justify-center"
                >
                  Back to Portfolio
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* LOGGED IN CMS APPLICATION */
          <>
            {/* 1. LEFT SIDEBAR PANEL */}
            <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-between bg-slate-950/40 shrink-0 select-none">
              
              {/* Logo block */}
              <div>
                <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-sm font-extrabold text-white font-sans tracking-tight uppercase">CMS Dashboard</span>
                  </div>
                  <button onClick={onClose} className="md:hidden p-1 text-slate-400 hover:text-white rounded hover:bg-white/5">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Navigation Menu */}
                <div className="p-3 space-y-1 overflow-y-auto">
                  {[
                    { key: "overview", label: "Dashboard Overview", icon: Activity },
                    { key: "profile", label: "Profile & Bio", icon: FileText },
                    { key: "skills", label: "Skills Management", icon: Terminal },
                    { key: "projects", label: "Project Folders", icon: FolderKanban },
                    { key: "timelines", label: "Education & Exp", icon: GraduationCap },
                    { key: "certs", label: "Certs & Honors", icon: Award },
                    { key: "inbox", label: "SQLite Inbox", icon: Mail, badge: messages.length },
                    { key: "media", label: "Media Library", icon: Upload },
                    { key: "backup", label: "Settings & Backups", icon: Database }
                  ].map((tab) => {
                    const TabIcon = tab.icon;
                    return (
                      <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                          activeTab === tab.key
                            ? "bg-accent-indigo/10 text-accent-indigo border border-accent-indigo/15"
                            : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <TabIcon className="w-4.5 h-4.5" />
                          {tab.label}
                        </div>
                        {tab.badge !== undefined && tab.badge > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-accent-indigo/20 text-accent-indigo text-[9px] font-bold">
                            {tab.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Logged in admin card */}
              <div className="p-4 border-t border-white/5 bg-slate-950 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-accent-purple/20 text-accent-purple font-mono flex items-center justify-center font-bold text-xs border border-accent-purple/30">
                    A
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-white leading-none">Admin Profile</span>
                    <span className="text-[9px] text-slate-500 font-mono">Session active</span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg cursor-pointer transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

            </div>

            {/* 2. RIGHT SCROLL CONTENT PANE */}
            <div className="flex-grow flex flex-col overflow-hidden bg-slate-950/20">
              
              {/* Header Bar */}
              <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between shrink-0 bg-slate-950/40">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2 font-sans tracking-wide uppercase">
                  Active view: <span className="text-accent-indigo">{activeTab}</span>
                </h3>
                <button
                  onClick={onClose}
                  className="hidden md:block p-1 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Dynamic Page panels */}
              <div className="flex-grow p-6 overflow-y-auto">
                <AnimatePresence mode="wait">
                  
                  {/* OVERVIEW PANEL */}
                  {activeTab === "overview" && (
                    <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                          { title: "Total Projects", val: analytics?.totalProjects ?? 0, icon: FolderKanban, col: "text-blue-400" },
                          { title: "Skills Catalog", val: analytics?.totalSkills ?? 0, icon: Terminal, col: "text-amber-400" },
                          { title: "Certifications", val: analytics?.totalCertifications ?? 0, icon: Award, col: "text-purple-400" },
                          { title: "Achievements", val: analytics?.totalAchievements ?? 0, icon: ShieldAlert, col: "text-rose-400" }
                        ].map((stat, i) => {
                          const Icon = stat.icon;
                          return (
                            <div key={i} className="p-4 rounded-xl glass-panel border border-white/5 flex flex-col justify-between h-28">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-400">{stat.title}</span>
                                <Icon className={`w-4 h-4 ${stat.col}`} />
                              </div>
                              <span className="text-3xl font-black text-white">{stat.val}</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Recent Activities and Sync Details */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        
                        {/* Feed Info details */}
                        <div className="lg:col-span-7 p-5 rounded-xl border border-white/5 bg-slate-900/10 space-y-4">
                          <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-white/5 pb-2.5">
                            <Activity className="w-4 h-4 text-accent-indigo" />
                            Recent Activity Logs (System actions)
                          </h4>
                          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                            {logs.slice(0, 8).map((log) => (
                              <div key={log.id} className="text-[11px] font-mono p-2 rounded bg-slate-950/40 border border-white/5 flex items-center justify-between text-slate-400">
                                <div>
                                  <span className="text-accent-indigo font-bold">[{log.action}]</span> {log.details}
                                </div>
                                <span className="text-[9px] text-slate-600">{log.timestamp}</span>
                              </div>
                            ))}
                            {logs.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No recent logs recorded.</p>}
                          </div>
                        </div>

                        {/* Quick Action links */}
                        <div className="lg:col-span-5 p-5 rounded-xl border border-white/5 bg-slate-900/10 flex flex-col justify-between">
                          <div className="space-y-2">
                            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider border-b border-white/5 pb-2.5">
                              System Status
                            </h4>
                            <div className="space-y-1 text-xs text-slate-400">
                              <p className="flex justify-between"><span>Database:</span> <span className="text-emerald-400 font-bold font-mono">SQLite (File)</span></p>
                              <p className="flex justify-between"><span>Authentication:</span> <span className="text-emerald-400 font-bold font-mono">JWT Verified</span></p>
                              <p className="flex justify-between"><span>Last Bio Update:</span> <span className="text-white font-mono text-[10px]">{analytics?.lastUpdated || "Never"}</span></p>
                              <p className="flex justify-between"><span>Unread Queries:</span> <span className="text-blue-400 font-bold font-mono">{messages.length}</span></p>
                            </div>
                          </div>
                          
                          <button
                            onClick={loadOverviewStats}
                            className="mt-4 w-full py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 border border-white/5 cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Reload Analytics
                          </button>
                        </div>

                      </div>
                    </motion.div>
                  )}

                  {/* PROFILE PANEL */}
                  {activeTab === "profile" && (
                    <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                      
                      {/* Controls header */}
                      <div className="flex items-center justify-between border-b border-white/5 pb-3">
                        <h4 className="text-base font-bold text-white">Edit Portfolio Biography</h4>
                        
                        {/* Auto-Save & Manual controls */}
                        <div className="flex items-center gap-4">
                          <label className="flex items-center gap-2 text-xs font-semibold text-slate-400 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isAutoSave}
                              onChange={(e) => setIsAutoSave(e.target.checked)}
                              className="rounded border-white/10 bg-slate-900 text-accent-indigo focus:ring-accent-indigo"
                            />
                            Enable Auto-Save
                          </label>
                          
                          {saveStatus === "saving" && (
                            <span className="text-xs text-slate-400 flex items-center gap-1.5 font-mono">
                              <RefreshCw className="w-3 h-3 animate-spin text-accent-indigo" />
                              Saving...
                            </span>
                          )}
                          {saveStatus === "saved" && (
                            <span className="text-xs text-emerald-400 flex items-center gap-1.5 font-mono">
                              <CheckCircle className="w-3.5 h-3.5" />
                              Saved
                            </span>
                          )}

                          {!isAutoSave && (
                            <button
                              onClick={() => saveProfile()}
                              className="px-4 py-2 bg-accent-indigo hover:bg-accent-indigo/90 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                            >
                              <Save className="w-3.5 h-3.5" />
                              Save Profile
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Profile Inputs */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Full Name</label>
                          <input type="text" name="name" value={profileForm.name} onChange={handleProfileChange} className="px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Roles (Comma Separated)</label>
                          <input type="text" name="roles" value={profileForm.roles} onChange={handleProfileChange} className="px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white" placeholder="Junior Java Developer, Full Stack..." />
                        </div>
                        <div className="flex flex-col gap-1 sm:col-span-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Tagline (Hero hook)</label>
                          <input type="text" name="tagline" value={profileForm.tagline} onChange={handleProfileChange} className="px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white" />
                        </div>
                        <div className="flex flex-col gap-1 sm:col-span-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">About Me Summary</label>
                          <textarea rows="4" name="summary" value={profileForm.summary} onChange={handleProfileChange} className="px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white resize-none" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Contact Email</label>
                          <input type="email" name="email" value={profileForm.email} onChange={handleProfileChange} className="px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Contact Phone</label>
                          <input type="text" name="phone" value={profileForm.phone} onChange={handleProfileChange} className="px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">LinkedIn URL</label>
                          <input type="text" name="linkedin" value={profileForm.linkedin} onChange={handleProfileChange} className="px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">GitHub URL</label>
                          <input type="text" name="github" value={profileForm.github} onChange={handleProfileChange} className="px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Location</label>
                          <input type="text" name="location" value={profileForm.location} onChange={handleProfileChange} className="px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Avatar / Photo URL</label>
                          <input type="text" name="avatar_url" value={profileForm.avatar_url} onChange={handleProfileChange} className="px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white" placeholder="/assets/hero.jpg or /uploads/..." />
                        </div>
                        <div className="flex flex-col gap-1 sm:col-span-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Resume Download PDF Path / URL</label>
                          <input type="text" name="resume_url" value={profileForm.resume_url} onChange={handleProfileChange} className="px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-xs text-white" placeholder="e.g. /uploads/Resume.pdf" />
                        </div>
                      </div>

                      {/* Bio Quick preview box */}
                      <div className="p-4 rounded-xl bg-slate-900/35 border border-white/5 flex gap-3">
                        <Info className="w-5 h-5 text-accent-indigo shrink-0 mt-0.5" />
                        <div className="text-xs text-slate-400 space-y-1">
                          <p className="font-bold text-white">Resume Manager Quicktip</p>
                          <p>Go to the <strong>Media Library</strong>, upload your resume PDF or profile avatar, copy its path (e.g. <code>/uploads/file.pdf</code>), and paste it into the respective URL fields above to change them instantly.</p>
                        </div>
                      </div>

                    </motion.div>
                  )}

                  {/* SKILLS PANEL */}
                  {activeTab === "skills" && (
                    <motion.div key="skills" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                      
                      {/* Skill Form */}
                      <form onSubmit={saveSkill} className="p-5 rounded-2xl glass-panel border border-white/10 space-y-4 bg-slate-900/40">
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1 text-accent-indigo">
                          <Plus className="w-4 h-4" />
                          {skillForm.id ? "Edit Skill Selection" : "Add Skill Entry"}
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Category</label>
                            <select value={skillForm.category} onChange={(e) => setSkillForm({...skillForm, category: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white">
                              <option value="Programming Languages">Programming Languages</option>
                              <option value="Frontend">Frontend</option>
                              <option value="Backend & Database">Backend & Database</option>
                              <option value="Tools & IDES">Tools & IDES</option>
                              <option value="Soft Skills">Soft Skills</option>
                            </select>
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Skill Name</label>
                            <input type="text" value={skillForm.name} onChange={(e) => setSkillForm({...skillForm, name: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="e.g. Spring Boot" required />
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Level ({skillForm.level}%)</label>
                            <input type="range" min="10" max="100" value={skillForm.level} onChange={(e) => setSkillForm({...skillForm, level: parseInt(e.target.value)})} className="mt-2" />
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <button type="submit" className="px-4 py-2 bg-accent-indigo text-white rounded-lg text-xs font-bold cursor-pointer">
                            {skillForm.id ? "Apply Edit" : "Add Skill"}
                          </button>
                          {skillForm.id && (
                            <button type="button" onClick={() => setSkillForm({ category: "Programming Languages", name: "", level: 80, id: null })} className="px-4 py-2 bg-white/5 text-white rounded-lg text-xs font-bold cursor-pointer border border-white/5">
                              Cancel
                            </button>
                          )}
                        </div>
                      </form>

                      {/* Display flat lists of skills grouped by categories */}
                      <div className="space-y-4">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Skills Index ({skillsList.length})</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {skillsList.map((skill) => (
                            <div key={skill.id} className="p-3.5 rounded-xl border border-white/5 bg-slate-900/20 flex items-center justify-between text-xs">
                              <div>
                                <span className="text-[9px] uppercase font-bold text-accent-indigo font-mono bg-accent-indigo/10 px-2 py-0.5 rounded border border-accent-indigo/15 mr-2">{skill.category}</span>
                                <span className="font-bold text-white">{skill.name}</span>
                                <span className="text-slate-500 font-mono ml-2">({skill.level}%)</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button type="button" onClick={() => setSkillForm({ ...skill })} className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-white/5 cursor-pointer">
                                  <Settings className="w-3.5 h-3.5" />
                                </button>
                                <button type="button" onClick={() => deleteSkill(skill.id)} className="p-1.5 text-red-400 hover:text-red-300 rounded hover:bg-red-500/10 cursor-pointer">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                    </motion.div>
                  )}

                  {/* PROJECTS PANEL */}
                  {activeTab === "projects" && (
                    <motion.div key="projects" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                      
                      {/* Project Form */}
                      <form onSubmit={saveProject} className="p-5 rounded-2xl glass-panel border border-white/10 space-y-4 bg-slate-900/40">
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1 text-accent-indigo">
                          <Plus className="w-4 h-4" />
                          {projectForm.id ? "Edit Project Details" : "Create New Project Card"}
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="flex flex-col gap-1 sm:col-span-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Project Title</label>
                            <input type="text" value={projectForm.title} onChange={(e) => setProjectForm({...projectForm, title: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="ATM Banking System" required />
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Category Tag</label>
                            <select value={projectForm.category} onChange={(e) => setProjectForm({...projectForm, category: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white">
                              <option value="Java">Java</option>
                              <option value="Blockchain">Blockchain</option>
                              <option value="AI/ML">AI/ML</option>
                            </select>
                          </div>

                          <div className="flex flex-col gap-1 sm:col-span-3">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Summary / Description</label>
                            <textarea rows="2" value={projectForm.description} onChange={(e) => setProjectForm({...projectForm, description: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white resize-none" placeholder="Enter brief overview..." required />
                          </div>

                          <div className="flex flex-col gap-1 sm:col-span-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Tech Badges (Comma Separated)</label>
                            <input type="text" value={projectForm.tech} onChange={(e) => setProjectForm({...projectForm, tech: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="Java, Collections, Multithreading" required />
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Project Cover Image Path / URL</label>
                            <input type="text" value={projectForm.image} onChange={(e) => setProjectForm({...projectForm, image: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="/uploads/image.jpg" required />
                          </div>

                          <div className="flex flex-col gap-1 sm:col-span-3">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Core Features (New Line Per Feature)</label>
                            <textarea rows="3" value={projectForm.features} onChange={(e) => setProjectForm({...projectForm, features: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="PIN Validation&#10;Balance Checking" required />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">GitHub Repository URL</label>
                            <input type="text" value={projectForm.github} onChange={(e) => setProjectForm({...projectForm, github: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="https://github.com/username/project" />
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Live Demo Link</label>
                            <input type="text" value={projectForm.demo} onChange={(e) => setProjectForm({...projectForm, demo: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="#" />
                          </div>
                          <div className="flex items-center gap-2 mt-5">
                            <label className="text-xs font-bold text-slate-400 flex items-center gap-1.5 cursor-pointer">
                              <input type="checkbox" checked={projectForm.featured} onChange={(e) => setProjectForm({...projectForm, featured: e.target.checked})} className="rounded bg-slate-900 border-white/10 text-accent-indigo" />
                              Highlight as Featured Project
                            </label>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button type="submit" className="px-4 py-2 bg-accent-indigo text-white rounded-lg text-xs font-bold cursor-pointer">
                            {projectForm.id ? "Save Changes" : "Save Project"}
                          </button>
                          {projectForm.id && (
                            <button type="button" onClick={() => setProjectForm({ id: null, title: "", category: "Java", description: "", tech: "", features: "", github: "", demo: "", image: "", featured: false })} className="px-4 py-2 bg-white/5 text-white rounded-lg text-xs font-bold cursor-pointer border border-white/5">
                              Cancel
                            </button>
                          )}
                        </div>
                      </form>

                      {/* Display projects list with sort up/down action triggers */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Projects ({projectsList.length})</h4>
                        {projectsList.map((p, i) => (
                          <div key={p.id} className="p-3.5 rounded-xl border border-white/5 bg-slate-900/20 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <img src={p.image} alt="" className="w-11 h-11 object-cover rounded-lg border border-white/10" />
                              <div>
                                <h5 className="text-xs font-extrabold text-white flex items-center gap-2">
                                  {p.title}
                                  {p.featured === 1 && (
                                    <span className="text-[8px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold font-mono">Featured</span>
                                  )}
                                </h5>
                                <span className="text-[10px] text-slate-500 font-mono">Category: {p.category} | Tech: {Array.isArray(p.tech) ? p.tech.join(", ") : p.tech}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {/* Reorder Buttons */}
                              <button type="button" onClick={() => moveProjectOrder(p.id, "up")} disabled={i === 0} className="p-1 text-slate-500 hover:text-white disabled:opacity-25 rounded hover:bg-white/5 cursor-pointer">
                                <ArrowUp className="w-4 h-4" />
                              </button>
                              <button type="button" onClick={() => moveProjectOrder(p.id, "down")} disabled={i === projectsList.length - 1} className="p-1 text-slate-500 hover:text-white disabled:opacity-25 rounded hover:bg-white/5 cursor-pointer">
                                <ArrowDown className="w-4 h-4" />
                              </button>

                              {/* Edit Actions */}
                              <button type="button" onClick={() => setProjectForm({
                                id: p.id,
                                title: p.title,
                                category: p.category,
                                description: p.description,
                                tech: Array.isArray(p.tech) ? p.tech.join(", ") : p.tech,
                                features: Array.isArray(p.features) ? p.features.join("\n") : p.features,
                                github: p.github,
                                demo: p.demo,
                                image: p.image,
                                featured: p.featured === 1
                              })} className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-white/5 cursor-pointer ml-2">
                                <Settings className="w-4 h-4" />
                              </button>
                              <button type="button" onClick={() => deleteProject(p.id)} className="p-1.5 text-red-400 hover:text-red-300 rounded hover:bg-red-500/10 cursor-pointer">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                    </motion.div>
                  )}

                  {/* TIMELINES PANEL */}
                  {activeTab === "timelines" && (
                    <motion.div key="timelines" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                      
                      {/* EDUCATION SUBSECTION */}
                      <div className="space-y-4">
                        <form onSubmit={saveEducation} className="p-5 rounded-2xl glass-panel border border-white/10 space-y-4 bg-slate-900/40">
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 text-accent-indigo">
                            <GraduationCap className="w-4.5 h-4.5" />
                            {eduForm.id ? "Edit Education Node" : "Add Education Record"}
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-bold text-slate-500">Degree</label>
                              <input type="text" value={eduForm.degree} onChange={(e) => setEduForm({...eduForm, degree: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="B.Tech AIML" required />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-bold text-slate-500">College / Institution</label>
                              <input type="text" value={eduForm.institution} onChange={(e) => setEduForm({...eduForm, institution: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="NRI College" required />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-bold text-slate-500">Period (Years)</label>
                              <input type="text" value={eduForm.period} onChange={(e) => setEduForm({...eduForm, period: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="2021 - 2025" required />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-bold text-slate-500">CGPA / Grade</label>
                              <input type="text" value={eduForm.grade} onChange={(e) => setEduForm({...eduForm, grade: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="CGPA: 8.6" required />
                            </div>
                            <div className="flex flex-col gap-1 sm:col-span-2">
                              <label className="text-[10px] font-bold text-slate-500">Details</label>
                              <input type="text" value={eduForm.details} onChange={(e) => setEduForm({...eduForm, details: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="Specialization focus" />
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button type="submit" className="px-4 py-2 bg-accent-indigo text-white rounded-lg text-xs font-bold cursor-pointer">
                              Save Education
                            </button>
                            {eduForm.id && (
                              <button type="button" onClick={() => setEduForm({ id: null, degree: "", institution: "", period: "", grade: "", details: "" })} className="px-4 py-2 bg-white/5 text-white rounded-lg text-xs font-bold cursor-pointer border border-white/5">
                                Cancel
                              </button>
                            )}
                          </div>
                        </form>

                        {/* List edu records */}
                        <div className="space-y-2">
                          {educationList.map((edu) => (
                            <div key={edu.id} className="p-3.5 rounded-xl border border-white/5 bg-slate-900/15 flex items-center justify-between text-xs">
                              <div>
                                <span className="font-extrabold text-white">{edu.degree}</span>
                                <p className="text-[10px] text-slate-500 mt-1 font-mono">{edu.institution} | {edu.period} | {edu.grade}</p>
                              </div>
                              <div className="flex items-center gap-1">
                                <button type="button" onClick={() => setEduForm({ ...edu })} className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-white/5 cursor-pointer">
                                  <Settings className="w-3.5 h-3.5" />
                                </button>
                                <button type="button" onClick={() => deleteEdu(edu.id)} className="p-1.5 text-red-400 hover:text-red-300 rounded hover:bg-red-500/10 cursor-pointer">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="h-px bg-white/10 my-6" />

                      {/* EXPERIENCE SUBSECTION */}
                      <div className="space-y-4">
                        <form onSubmit={saveExperience} className="p-5 rounded-2xl glass-panel border border-white/10 space-y-4 bg-slate-900/40">
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 text-accent-indigo">
                            <Briefcase className="w-4.5 h-4.5" />
                            {expForm.id ? "Edit Experience Entry" : "Add Experience Record"}
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-bold text-slate-500">Role / Position</label>
                              <input type="text" value={expForm.role} onChange={(e) => setExpForm({...expForm, role: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="Java Developer Intern" required />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-bold text-slate-500">Company / Organization</label>
                              <input type="text" value={expForm.company} onChange={(e) => setExpForm({...expForm, company: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="Self-Directed" required />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-bold text-slate-500">Period (Years)</label>
                              <input type="text" value={expForm.period} onChange={(e) => setExpForm({...expForm, period: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="2023 - Present" required />
                            </div>
                            <div className="flex flex-col gap-1 sm:col-span-3">
                              <label className="text-[10px] font-bold text-slate-500">Role description</label>
                              <input type="text" value={expForm.description} onChange={(e) => setExpForm({...expForm, description: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="Designed and implemented robust multi-tier Java apps." required />
                            </div>
                            <div className="flex flex-col gap-1 sm:col-span-3">
                              <label className="text-[10px] font-bold text-slate-500">Highlights / Accomplishments (New Line Per Point)</label>
                              <textarea rows="3" value={expForm.points} onChange={(e) => setExpForm({...expForm, points: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="Built ATM simulator using Collections&#10;Deployed secure contract systems" required />
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button type="submit" className="px-4 py-2 bg-accent-indigo text-white rounded-lg text-xs font-bold cursor-pointer">
                              Save Experience
                            </button>
                            {expForm.id && (
                              <button type="button" onClick={() => setExpForm({ id: null, role: "", company: "", period: "", description: "", points: "" })} className="px-4 py-2 bg-white/5 text-white rounded-lg text-xs font-bold cursor-pointer border border-white/5">
                                Cancel
                              </button>
                            )}
                          </div>
                        </form>

                        {/* List exp records */}
                        <div className="space-y-2">
                          {experienceList.map((exp) => (
                            <div key={exp.id} className="p-3.5 rounded-xl border border-white/5 bg-slate-900/15 flex items-center justify-between text-xs">
                              <div>
                                <span className="font-extrabold text-white">{exp.role}</span>
                                <p className="text-[10px] text-slate-500 mt-1 font-mono">{exp.company} | {exp.period}</p>
                              </div>
                              <div className="flex items-center gap-1">
                                <button type="button" onClick={() => setExpForm({
                                  id: exp.id,
                                  role: exp.role,
                                  company: exp.company,
                                  period: exp.period,
                                  description: exp.description,
                                  points: Array.isArray(exp.points) ? exp.points.join("\n") : exp.points
                                })} className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-white/5 cursor-pointer">
                                  <Settings className="w-3.5 h-3.5" />
                                </button>
                                <button type="button" onClick={() => deleteExp(exp.id)} className="p-1.5 text-red-400 hover:text-red-305 rounded hover:bg-red-500/10 cursor-pointer">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                    </motion.div>
                  )}

                  {/* CERTS & ACHIEVEMENTS PANEL */}
                  {activeTab === "certs" && (
                    <motion.div key="certs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                      
                      {/* Certifications CRUD Block */}
                      <div className="space-y-4">
                        <form onSubmit={saveCert} className="p-5 rounded-2xl glass-panel border border-white/10 space-y-4 bg-slate-900/40">
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 text-accent-indigo">
                            <Award className="w-4.5 h-4.5" />
                            {certForm.id ? "Edit Certification Details" : "Add Certification Badge"}
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-bold text-slate-500">Title / Name</label>
                              <input type="text" value={certForm.title} onChange={(e) => setCertForm({...certForm, title: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="Python Basic" required />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-bold text-slate-500">Issuer</label>
                              <input type="text" value={certForm.issuer} onChange={(e) => setCertForm({...certForm, issuer: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="HackerRank" required />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-bold text-slate-500">Credential Link</label>
                              <input type="text" value={certForm.link} onChange={(e) => setCertForm({...certForm, link: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="https://" />
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button type="submit" className="px-4 py-2 bg-accent-indigo text-white rounded-lg text-xs font-bold cursor-pointer">
                              Save Badge
                            </button>
                            {certForm.id && (
                              <button type="button" onClick={() => setCertForm({ id: null, title: "", issuer: "", link: "", badge_color: "border-purple-500/20 text-purple-400 bg-purple-500/5" })} className="px-4 py-2 bg-white/5 text-white rounded-lg text-xs font-bold cursor-pointer border border-white/5">
                                Cancel
                              </button>
                            )}
                          </div>
                        </form>

                        {/* List Certs */}
                        <div className="space-y-2">
                          {certificationsList.map((c) => (
                            <div key={c.id} className="p-3 rounded-xl border border-white/5 bg-slate-900/15 flex items-center justify-between text-xs">
                              <div>
                                <span className="font-bold text-white">{c.title}</span>
                                <span className="text-[10px] text-slate-500 ml-2 font-mono">({c.issuer})</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button type="button" onClick={() => setCertForm({ ...c })} className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-white/5 cursor-pointer">
                                  <Settings className="w-3.5 h-3.5" />
                                </button>
                                <button type="button" onClick={() => deleteCert(c.id)} className="p-1.5 text-red-400 hover:text-red-300 rounded hover:bg-red-500/10 cursor-pointer">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="h-px bg-white/10 my-6" />

                      {/* Achievements CRUD Block */}
                      <div className="space-y-4">
                        <form onSubmit={saveAchievement} className="p-5 rounded-2xl glass-panel border border-white/10 space-y-4 bg-slate-900/40">
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 text-accent-indigo">
                            <Trophy className="w-4.5 h-4.5" />
                            {achForm.id ? "Edit Achievement Details" : "Add Honors / Award"}
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-bold text-slate-500">Honor / Award Title</label>
                              <input type="text" value={achForm.title} onChange={(e) => setAchForm({...achForm, title: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="SIH Grand Finalist" required />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-bold text-slate-500">Icon Key</label>
                              <select value={achForm.icon} onChange={(e) => setAchForm({...achForm, icon: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white">
                                <option value="trophy">Trophy 🏆</option>
                                <option value="video">Video 🎬</option>
                                <option value="lightbulb">Idea Lightbulb 💡</option>
                              </select>
                            </div>
                            <div className="flex flex-col gap-1 sm:col-span-2">
                              <label className="text-[10px] font-bold text-slate-500">Accomplishment details</label>
                              <input type="text" value={achForm.detail} onChange={(e) => setAchForm({...achForm, detail: e.target.value})} className="px-3 py-2 rounded-lg bg-slate-950 border border-white/10 text-xs text-white" placeholder="Details of award presentation" />
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button type="submit" className="px-4 py-2 bg-accent-indigo text-white rounded-lg text-xs font-bold cursor-pointer">
                              Save Achievement
                            </button>
                            {achForm.id && (
                              <button type="button" onClick={() => setAchForm({ id: null, title: "", detail: "", icon: "trophy" })} className="px-4 py-2 bg-white/5 text-white rounded-lg text-xs font-bold cursor-pointer border border-white/5">
                                Cancel
                              </button>
                            )}
                          </div>
                        </form>

                        {/* List Achievements */}
                        <div className="space-y-2">
                          {achievementsList.map((ach) => (
                            <div key={ach.id} className="p-3 rounded-xl border border-white/5 bg-slate-900/15 flex items-center justify-between text-xs">
                              <div>
                                <span className="font-bold text-white">{ach.title}</span>
                                <span className="text-[10px] text-slate-500 ml-2 font-mono">({ach.icon})</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button type="button" onClick={() => setAchForm({ ...ach })} className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-white/5 cursor-pointer">
                                  <Settings className="w-3.5 h-3.5" />
                                </button>
                                <button type="button" onClick={() => deleteAchievement(ach.id)} className="p-1.5 text-red-400 hover:text-red-300 rounded hover:bg-red-500/10 cursor-pointer">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                    </motion.div>
                  )}

                  {/* SQLite MESSAGE INBOX */}
                  {activeTab === "inbox" && (
                    <motion.div key="inbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contact Submission queries ({messages.length})</h4>
                      {messages.length === 0 ? (
                        <div className="p-8 rounded-xl border border-dashed border-white/10 text-center text-slate-500">
                          Inbox is empty. No messages query received.
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {messages.map((msg) => (
                            <div key={msg.id} className="p-4 rounded-xl border border-white/5 bg-slate-900/10 flex flex-col md:flex-row md:items-start justify-between gap-4">
                              <div className="space-y-2 max-w-xl text-xs">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-white">{msg.name}</span>
                                  <span className="text-slate-500 font-mono">({msg.email})</span>
                                  <span className="text-[10px] text-accent-indigo font-mono bg-accent-indigo/10 px-2 py-0.5 rounded border border-accent-indigo/15">{msg.date}</span>
                                </div>
                                <h5 className="font-bold text-slate-200">Sub: {msg.subject}</h5>
                                <p className="text-slate-400 leading-relaxed font-sans">{msg.message}</p>
                              </div>
                              <button onClick={() => deleteInboxMessage(msg.id)} className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg cursor-pointer">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* MEDIA LIBRARY */}
                  {activeTab === "media" && (
                    <motion.div key="media" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                      
                      {/* Upload files triggers */}
                      <div className="p-6 rounded-2xl border-2 border-dashed border-white/10 bg-slate-900/15 flex flex-col items-center justify-center space-y-3 relative group">
                        <Upload className="w-8 h-8 text-slate-500 group-hover:text-white transition-colors" />
                        <div className="text-center">
                          <p className="text-xs font-bold text-white">Drag or select files to upload</p>
                          <p className="text-[10px] text-slate-500 mt-1">Images or PDF documents (10MB limit)</p>
                        </div>
                        <input
                          type="file"
                          onChange={handleMediaUpload}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          disabled={isUploading}
                        />
                        {isUploading && (
                          <div className="absolute inset-0 bg-slate-950/80 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-white">
                            <RefreshCw className="w-4 h-4 animate-spin text-accent-indigo" />
                            Uploading media...
                          </div>
                        )}
                      </div>

                      {/* Display files list */}
                      <div className="space-y-4">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Uploaded Media Files ({mediaFiles.length})</h4>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                          {mediaFiles.map((file) => (
                            <div key={file.id} className="p-3.5 rounded-xl border border-white/5 bg-slate-900/10 flex flex-col justify-between space-y-4 text-xs relative overflow-hidden group">
                              <div className="space-y-2">
                                <div className="h-24 bg-slate-950 rounded-lg flex items-center justify-center border border-white/5 overflow-hidden">
                                  {file.mimetype.startsWith("image/") ? (
                                    <img src={file.path} alt="" className="w-full h-full object-cover" />
                                  ) : (
                                    <FileText className="w-8 h-8 text-slate-600" />
                                  )}
                                </div>
                                
                                <div className="space-y-1">
                                  <p className="font-bold text-white truncate" title={file.originalname}>{file.originalname}</p>
                                  <p className="text-[9px] text-slate-500 font-mono uppercase truncate">{file.mimetype} | {(file.size / 1024).toFixed(1)} KB</p>
                                </div>
                              </div>

                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(file.path);
                                    triggerToast("Media path copied to clipboard.");
                                  }}
                                  className="flex-grow py-1.5 bg-white/5 hover:bg-white/10 text-white rounded text-[10px] font-bold cursor-pointer text-center"
                                >
                                  Copy Path
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteMedia(file.id)}
                                  className="p-1.5 text-red-400 hover:text-red-350 rounded bg-red-500/5 hover:bg-red-500/10 cursor-pointer"
                                  title="Delete Permanent"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}

                          {mediaFiles.length === 0 && (
                            <p className="text-xs text-slate-500 text-center py-6 col-span-full">No media files uploaded yet.</p>
                          )}
                        </div>
                      </div>

                    </motion.div>
                  )}

                  {/* SETTINGS & BACKUPS PANEL */}
                  {activeTab === "backup" && (
                    <motion.div key="backup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                      
                      {/* Backups trigger */}
                      <div className="p-5 rounded-2xl border border-white/5 bg-slate-900/10 space-y-4">
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider border-b border-white/5 pb-2">
                          Database Backup & Restore Actions
                        </h4>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          
                          {/* Export */}
                          <div className="p-4 rounded-xl border border-white/5 bg-slate-950/40 flex flex-col justify-between space-y-4">
                            <div className="text-xs space-y-1">
                              <p className="font-bold text-white flex items-center gap-1.5">
                                <FileJson className="w-4 h-4 text-amber-400" />
                                Export Backup File
                              </p>
                              <p className="text-slate-500">Downloads all profile fields, skills, projects, and timelines as a portable JSON file.</p>
                            </div>
                            <button
                              onClick={handleExportBackup}
                              className="py-2.5 bg-amber-500/10 hover:bg-amber-500/15 text-amber-400 border border-amber-500/20 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Export JSON
                            </button>
                          </div>

                          {/* SQLite Raw Download */}
                          <div className="p-4 rounded-xl border border-white/5 bg-slate-950/40 flex flex-col justify-between space-y-4">
                            <div className="text-xs space-y-1">
                              <p className="font-bold text-white flex items-center gap-1.5">
                                <Database className="w-4 h-4 text-blue-400" />
                                Download SQLite DB File
                              </p>
                              <p className="text-slate-500">Download the raw binary database containing full configurations, schemas, and credentials.</p>
                            </div>
                            <a
                              href="/api/backup/download"
                              headers={{ "Authorization": `Bearer ${token}` }}
                              className="py-2.5 bg-blue-500/10 hover:bg-blue-500/15 text-blue-400 border border-blue-500/20 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer text-center"
                              download
                            >
                              <Download className="w-3.5 h-3.5" />
                              Download Binary sqlite
                            </a>
                          </div>

                          {/* Import File */}
                          <div className="p-4 rounded-xl border border-white/5 bg-slate-950/40 flex flex-col justify-between space-y-4 sm:col-span-2">
                            <div className="text-xs space-y-1">
                              <p className="font-bold text-white flex items-center gap-1.5">
                                <Upload className="w-4 h-4 text-emerald-400" />
                                Import / Restore Backup JSON
                              </p>
                              <p className="text-slate-500">Overwrite current database tables using a previously downloaded portfolio JSON backup file. This cannot be undone.</p>
                            </div>
                            
                            <div className="relative w-full py-2.5 border border-dashed border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-400 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer text-center">
                              <Upload className="w-3.5 h-3.5" />
                              Upload & Restore Backup
                              <input
                                type="file"
                                accept=".json"
                                onChange={handleImportBackup}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                              />
                            </div>
                          </div>

                        </div>
                      </div>

                    </motion.div>
                  )}

                </AnimatePresence>
              </div>

            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default AdminPortal;

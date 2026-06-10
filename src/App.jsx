import React, { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";

// UI utilities
import LoadingScreen from "./components/LoadingScreen";
import Navbar from "./components/Navbar";
import ScrollProgress from "./components/ScrollProgress";
import ParticlesBg from "./components/ParticlesBg";
import CustomCursor from "./components/CustomCursor";
import BackToTop from "./components/BackToTop";
import AdminPortal from "./components/AdminPortal";

// Page sections
import Hero from "./sections/Hero";
import About from "./sections/About";
import Skills from "./sections/Skills";
import Experience from "./sections/Experience";
import Education from "./sections/Education";
import Projects from "./sections/Projects";
import Achievements from "./sections/Achievements";
import Certifications from "./sections/Certifications";
import Contact from "./sections/Contact";
import Footer from "./sections/Footer";

// Default Data fallbacks
import {
  personalInfo as defaultInfo,
  skills as defaultSkills,
  projects as defaultProjects,
  education as defaultEdu,
  experience as defaultExp,
  certifications as defaultCerts,
  achievements as defaultAchs
} from "./data/portfolioData";

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  
  // Dynamic portfolio states
  const [personalInfo, setPersonalInfo] = useState(defaultInfo);
  const [skillsList, setSkillsList] = useState(defaultSkills);
  const [projectsList, setProjectsList] = useState(defaultProjects);
  const [educationList, setEducationList] = useState(defaultEdu);
  const [experienceList, setExperienceList] = useState(defaultExp);
  const [certificationsList, setCertificationsList] = useState(defaultCerts);
  const [achievementsList, setAchievementsList] = useState(defaultAchs);

  // Fetch all states from the server
  const fetchPortfolioData = async () => {
    try {
      const [profileRes, skillsRes, projectsRes, eduRes, certsRes, achsRes, expRes] = await Promise.all([
        fetch("/api/profile").then((r) => r.json()),
        fetch("/api/skills").then((r) => r.json()),
        fetch("/api/projects").then((r) => r.json()),
        fetch("/api/education").then((r) => r.json()),
        fetch("/api/certifications").then((r) => r.json()),
        fetch("/api/achievements").then((r) => r.json()),
        fetch("/api/experience").then((r) => r.json())
      ]);

      if (profileRes.success && profileRes.data) {
        setPersonalInfo(profileRes.data);
      }
      if (skillsRes.success && skillsRes.data && skillsRes.data.length > 0) {
        setSkillsList(skillsRes.data);
      }
      if (projectsRes.success && projectsRes.data && projectsRes.data.length > 0) {
        setProjectsList(projectsRes.data);
      }
      if (eduRes.success && eduRes.data && eduRes.data.length > 0) {
        setEducationList(eduRes.data);
      }
      if (certsRes.success && certsRes.data && certsRes.data.length > 0) {
        setCertificationsList(certsRes.data);
      }
      if (achsRes.success && achsRes.data && achsRes.data.length > 0) {
        setAchievementsList(achsRes.data);
      }
      if (expRes.success && expRes.data && expRes.data.length > 0) {
        setExperienceList(expRes.data);
      }
    } catch (error) {
      console.error("Failed to load portfolio dynamic database rows:", error);
    }
  };

  // Check URL route for /admin / #admin, force dark mode, load data
  useEffect(() => {
    document.documentElement.classList.remove("light");
    document.documentElement.classList.add("dark");

    fetchPortfolioData();

    const checkAdminPath = () => {
      if (window.location.pathname === "/admin" || window.location.hash === "#admin") {
        setIsAdminOpen(true);
      } else {
        setIsAdminOpen(false);
      }
    };

    checkAdminPath();
    window.addEventListener("hashchange", checkAdminPath);
    window.addEventListener("popstate", checkAdminPath);
    
    return () => {
      window.removeEventListener("hashchange", checkAdminPath);
      window.removeEventListener("popstate", checkAdminPath);
    };
  }, []);

  const handleAdminClose = () => {
    setIsAdminOpen(false);
    // Reset path/hash in URL to avoid persistent modals
    if (window.location.pathname === "/admin") {
      window.history.pushState({}, "", "/");
    } else if (window.location.hash === "#admin") {
      window.history.pushState({}, "", window.location.pathname);
    }
  };

  const handleAdminOpen = () => {
    setIsAdminOpen(true);
    window.history.pushState({}, "", "#admin");
  };

  return (
    <>
      {/* Intro Loading Sequence */}
      <AnimatePresence mode="wait">
        {isLoading && (
          <LoadingScreen onComplete={() => setIsLoading(false)} />
        )}
      </AnimatePresence>

      {/* Main Portfolio Layout */}
      {!isLoading && (
        <div className="relative min-h-screen selection:bg-accent-indigo selection:text-white transition-colors duration-300">
          
          {/* Scroll Progress Indicator */}
          <ScrollProgress />
          
          {/* Floating Navigation Header */}
          <Navbar onAdminClick={handleAdminOpen} />
          
          {/* Drifting background canvas particles */}
          <ParticlesBg isDarkMode={true} />
          
          {/* Premium responsive mouse pointer trail (fine-pointer screens only) */}
          <CustomCursor isDisabled={isAdminOpen} />

          {/* Sections Compilation Wrapper */}
          <main className="relative z-10 w-full overflow-hidden">
            <Hero personalInfo={personalInfo} stats={personalInfo.stats} />
            <About personalInfo={personalInfo} />
            <Skills skills={skillsList} />
            <Experience experience={experienceList} />
            <Education education={educationList} />
            <Projects projects={projectsList} />
            <Achievements achievements={achievementsList} />
            <Certifications certifications={certificationsList} />
            <Contact personalInfo={personalInfo} />
          </main>

          {/* Bottom Footer Credits */}
          <Footer onAdminClick={handleAdminOpen} />

          {/* Scrolling utility to quickly snap back to page start */}
          <BackToTop />

          {/* Admin Dashboard Portal Panel */}
          <AnimatePresence>
            {isAdminOpen && (
              <AdminPortal
                isOpen={isAdminOpen}
                onClose={handleAdminClose}
                onRefresh={fetchPortfolioData}
                profileData={personalInfo}
                projectsList={projectsList}
                skillsList={skillsList}
                certificationsList={certificationsList}
                educationList={educationList}
                experienceList={experienceList}
                achievementsList={achievementsList}
              />
            )}
          </AnimatePresence>

        </div>
      )}
    </>
  );
}

export default App;

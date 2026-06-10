import React, { useState, useEffect } from "react";
import { ArrowRight, Download, Briefcase, Award } from "lucide-react";
import { motion } from "framer-motion";
import { personalInfo as defaultInfo } from "../data/portfolioData";
import heroImg from "../assets/hero.jpg";

const Hero = ({ personalInfo: dynamicInfo, stats }) => {
  const personalInfo = dynamicInfo || defaultInfo;
  const [currentRoleText, setCurrentRoleText] = useState("");
  const [roleIndex, setRoleIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // Resume download logic generating a dynamic summary document
  const downloadResume = () => {
    const resumeContent = `
=========================================
${personalInfo.name.toUpperCase()}
=========================================
Role: ${personalInfo.roles.join(" | ")}
Email: ${personalInfo.email}
Phone: ${personalInfo.phone}
LinkedIn: ${personalInfo.linkedin}
Location: ${personalInfo.location}

SUMMARY:
${personalInfo.summary}

ACADEMIC METRICS:
- B.Tech (AI & ML) CGPA: 8.6
- Intermediate CGPA: 9.19
- SSC CGPA: 9.0

ACADEMIC & TRAINING EXPERIENCE:
- Java Developer Training (OOP, Collections, Exceptions, REST APIs)
- AI & ML Academic Project Research (Python static compiler complexity tools)
- Blockchain Developer Lead (SIH Smart Contracts, Ethereum, IPFS)

MAJOR PROJECTS:
1. Java ATM Simulator
   Tech: Java, Collections, Exception Handling, OOP
2. Blockchain Intellectual Property Protection Platform
   Tech: Ethereum, Solidity, IPFS, Web3.js
3. AI Code Complexity Analyzer
   Tech: Python, AST, Cyclomatic Complexity

ACHIEVEMENTS & CERTIFICATIONS:
- Smart India Hackathon 2023 Grand Finalist
- Winner - Hacked-Life Short Film Contest
- Winner - SUNRISE 2K24 Idea Exhibition
- Python Basic (HackerRank), SQL Intermediate (HackerRank)
- NPTEL Blockchain Applications (IIT)
=========================================
Generated from Ravindra Babu's Portfolio.
`;
    const blob = new Blob([resumeContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Ravindra_Babu_Modepalli_Resume.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    const roles = personalInfo.roles;
    let timer;
    const fullText = roles[roleIndex];
    
    // Typing / deleting character speed
    const speed = isDeleting ? 40 : 80;

    const handleTyping = () => {
      if (!isDeleting) {
        // Type characters
        setCurrentRoleText(fullText.substring(0, currentRoleText.length + 1));
        if (currentRoleText === fullText) {
          // Pause at the end
          timer = setTimeout(() => setIsDeleting(true), 1500);
          return;
        }
      } else {
        // Delete characters
        setCurrentRoleText(fullText.substring(0, currentRoleText.length - 1));
        if (currentRoleText === "") {
          setIsDeleting(false);
          setRoleIndex((prev) => (prev + 1) % roles.length);
          return;
        }
      }
      
      timer = setTimeout(handleTyping, speed);
    };

    timer = setTimeout(handleTyping, speed);
    return () => clearTimeout(timer);
  }, [currentRoleText, isDeleting, roleIndex]);

  return (
    <section
      id="hero"
      className="min-h-screen relative flex items-center justify-center pt-24 pb-16 overflow-hidden bg-radial-glow bg-grid-pattern"
    >
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-accent-blue/15 filter blur-[90px] animate-pulse-slow pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-accent-purple/15 filter blur-[90px] animate-pulse-slow pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        
        {/* Left Grid: Introduction details */}
        <div className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center self-center lg:self-start gap-2 px-3 py-1.5 rounded-full glass-panel border border-accent-indigo/20 text-accent-indigo dark:text-accent-indigo mb-5 text-sm font-semibold"
          >
            <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
            Available for Opportunities
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-4"
          >
            Hi, I'm <br />
            <span className="text-gradient font-black">{personalInfo.name}</span>
          </motion.h1>

          {/* Typing Roles Container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="h-10 text-xl sm:text-2xl font-semibold text-slate-700 dark:text-slate-300 font-mono mb-5"
          >
            <span>I'm a </span>
            <span className="text-accent-blue font-bold">{currentRoleText}</span>
            <span className="animate-ping font-light text-accent-blue">|</span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-base sm:text-lg text-slate-600 dark:text-slate-400 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed"
          >
            {personalInfo.tagline}
          </motion.p>

          {/* Call to Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-12"
          >
            <a
              href="#contact"
              className="px-6 py-3.5 bg-gradient-to-r from-accent-indigo to-accent-purple text-white rounded-xl font-bold flex items-center justify-center gap-1.5 hover:shadow-lg hover:shadow-accent-indigo/20 transform hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              Contact Me
              <ArrowRight className="w-4.5 h-4.5" />
            </a>

            <button
              onClick={downloadResume}
              className="px-6 py-3.5 bg-accent-blue/10 hover:bg-accent-blue/20 text-accent-blue border border-accent-blue/30 rounded-xl font-bold flex items-center justify-center gap-2 transform hover:-translate-y-0.5 transition-all cursor-pointer shadow-md shadow-accent-blue/5"
            >
              <Download className="w-4.5 h-4.5" />
              Download Resume
            </button>
            
            <a
              href="#projects"
              className="px-6 py-3.5 bg-slate-100/10 hover:bg-slate-100/20 text-slate-200 rounded-xl font-bold border border-white/10 flex items-center justify-center gap-2 transform hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <Briefcase className="w-4.5 h-4.5 text-accent-indigo" />
              View Projects
            </a>
          </motion.div>

          {/* Statistics Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {(stats || personalInfo.stats || defaultInfo.stats || []).map((stat, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl glass-panel border border-lightBg-border dark:border-darkBg-border flex flex-col items-center lg:items-start glow-card"
              >
                <span className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-accent-blue to-accent-indigo">
                  {stat.value}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wide">
                  {stat.label}
                </span>
              </div>
            ))}
          </motion.div>

        </div>

        {/* Right Grid: Avatar Profile graphic */}
        <div className="lg:col-span-5 flex justify-center items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96"
          >
            {/* Pulsing ring */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-accent-blue via-accent-indigo to-accent-purple blur-xl opacity-40 animate-glow-pulse" />
            
            {/* Spinning decorative frame */}
            <div className="absolute -inset-4 rounded-full border border-dashed border-accent-indigo/30 animate-spin-slow" />
            
            {/* Inner profile area */}
            <div className="absolute inset-2 rounded-full overflow-hidden glass-panel border-2 border-white/10 flex items-center justify-center select-none shadow-2xl">
              <img
                src={personalInfo.avatar_url || heroImg}
                alt={personalInfo.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Float badges */}
            <motion.div
              className="absolute -top-2 -left-2 p-3.5 rounded-xl glass-panel shadow-md flex items-center justify-center border border-accent-blue/30"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="text-2xl">☕</span>
            </motion.div>

            <motion.div
              className="absolute bottom-4 -right-4 p-3.5 rounded-xl glass-panel shadow-md flex items-center justify-center border border-accent-purple/30"
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            >
              <span className="text-2xl">🤖</span>
            </motion.div>
          </motion.div>
        </div>

      </div>
    </section>
  );
};

export default Hero;

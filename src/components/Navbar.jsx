import React, { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const navLinks = [
  { name: "About", href: "#about" },
  { name: "Skills", href: "#skills" },
  { name: "Experience", href: "#experience" },
  { name: "Education", href: "#education" },
  { name: "Projects", href: "#projects" },
  { name: "Achievements", href: "#achievements" },
  { name: "Certifications", href: "#certifications" },
  { name: "Contact", href: "#contact" }
];

const Navbar = ({ onAdminClick }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      // Section spy to highlight active nav link
      const scrollPosition = window.scrollY + 200;
      const sections = navLinks.map(link => document.querySelector(link.href));
      
      let currentSection = "";
      for (const section of sections) {
        if (section && scrollPosition >= section.offsetTop) {
          currentSection = section.id;
        }
      }
      
      // Check if we are at the bottom of the page
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 50) {
        currentSection = "contact";
      }

      setActiveSection(currentSection);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Initial run

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
        isScrolled
          ? "py-3 bg-lightBg-deep/70 dark:bg-darkBg-deep/70 backdrop-blur-md border-b border-lightBg-border dark:border-darkBg-border shadow-lg"
          : "py-5 bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <a
          href="#hero"
          className="text-2xl font-bold font-sans tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-1.5 cursor-pointer"
        >
          <span className="text-gradient font-black">Ravindra</span>
          <span className="hidden sm:inline text-sm font-semibold px-2 py-0.5 rounded bg-accent-indigo/10 text-accent-indigo border border-accent-indigo/15">
            Dev
          </span>
        </a>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center space-x-1">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                activeSection === link.href.substring(1)
                  ? "text-accent-indigo bg-accent-indigo/10 font-semibold border border-accent-indigo/15"
                  : "text-slate-400 dark:text-slate-300 hover:text-accent-indigo dark:hover:text-accent-indigo hover:bg-slate-100 dark:hover:bg-slate-800/40 border border-transparent"
              }`}
            >
              {link.name}
            </a>
          ))}
          <button
            onClick={onAdminClick}
            className="ml-2 px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-accent-indigo to-accent-purple shadow-md shadow-accent-indigo/10 hover:shadow-lg hover:shadow-accent-indigo/20 transform hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            Admin Login
          </button>
        </div>

        {/* Mobile menu controls */}
        <div className="lg:hidden flex items-center gap-3">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-lg bg-slate-150 dark:bg-slate-950/60 border border-lightBg-border dark:border-darkBg-border text-slate-700 dark:text-slate-300 cursor-pointer"
            aria-label="Toggle mobile menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer (Framer Motion) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="lg:hidden w-full bg-lightBg-deep/95 dark:bg-darkBg-deep/95 backdrop-blur-xl border-b border-lightBg-border dark:border-darkBg-border overflow-hidden"
          >
            <div className="px-6 py-5 flex flex-col space-y-3">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`px-4 py-2.5 rounded-lg text-base font-medium transition-all ${
                    activeSection === link.href.substring(1)
                      ? "text-accent-indigo bg-accent-indigo/10 font-bold border border-accent-indigo/15"
                      : "text-slate-600 dark:text-slate-300 hover:text-accent-indigo dark:hover:text-accent-indigo border border-transparent"
                  }`}
                >
                  {link.name}
                </a>
              ))}
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onAdminClick();
                }}
                className="w-full text-center px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-accent-indigo to-accent-purple shadow-md cursor-pointer"
              >
                Admin Login
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;

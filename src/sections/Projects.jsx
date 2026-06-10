import React, { useState } from "react";
import { ExternalLink, Code2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { projects } from "../data/portfolioData";

const GithubIcon = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const categories = ["All", "Java", "Blockchain", "AI/ML"];

const Projects = ({ projects: projectsList }) => {
  const [activeCategory, setActiveCategory] = useState("All");
  const list = projectsList || projects;

  const filteredProjects = activeCategory === "All"
    ? list
    : list.filter(p => p.category === activeCategory);

  return (
    <section id="projects" className="py-24 relative overflow-hidden bg-slate-50/30 dark:bg-transparent">
      {/* Light highlights */}
      <div className="absolute top-1/2 right-1/4 w-96 h-96 rounded-full bg-accent-blue/5 filter blur-[120px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-1/2 left-1/4 w-96 h-96 rounded-full bg-accent-purple/5 filter blur-[120px] pointer-events-none animate-pulse-slow" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Title */}
        <div className="text-center mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl font-extrabold mb-3 tracking-tight text-slate-900 dark:text-white"
          >
            Featured <span className="text-gradient">Projects</span>
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="w-20 h-1 bg-gradient-to-r from-accent-blue to-accent-purple mx-auto rounded-full"
          />
        </div>

        {/* Filter Navigation */}
        <div className="flex flex-wrap justify-center gap-3 mb-16">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 border cursor-pointer ${
                activeCategory === category
                  ? "bg-gradient-to-r from-accent-indigo to-accent-purple text-white border-transparent shadow-lg shadow-accent-indigo/15"
                  : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-lightBg-border dark:border-darkBg-border"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Projects Cards Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, y: 30 }}
                transition={{ duration: 0.4 }}
                key={project.id}
                className="rounded-2xl glass-panel border border-lightBg-border dark:border-darkBg-border overflow-hidden flex flex-col h-full glow-card"
              >
                {/* Visual Header Image Container */}
                <div className="relative h-48 sm:h-52 overflow-hidden group">
                  <div className="absolute inset-0 bg-slate-950/40 z-10 group-hover:bg-slate-950/20 transition-all duration-300" />
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />
                  {/* Category Pill Tag */}
                  <span className="absolute top-4 left-4 z-25 px-3 py-1 rounded-full bg-slate-950/70 border border-white/10 text-white font-mono text-xs font-bold">
                    {project.category}
                  </span>
                </div>

                {/* Content details */}
                <div className="p-6 flex flex-col justify-between flex-grow">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-3 font-sans">
                      {project.title}
                    </h3>
                    
                    <p className="text-slate-500 dark:text-slate-400 text-sm mb-5 leading-relaxed">
                      {project.description}
                    </p>

                    {/* Features checklist block */}
                    <div className="mb-6">
                      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide block mb-2.5">
                        Key Features
                      </span>
                      <ul className="space-y-2">
                        {project.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
                            <span className="text-accent-indigo mt-0.5 font-bold">✓</span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Tech stack & Actions footer */}
                  <div>
                    {/* Tech Badges */}
                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {project.tech.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 text-xs font-mono font-medium rounded-md bg-accent-indigo/5 text-accent-indigo dark:bg-accent-indigo/10 border border-accent-indigo/15"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    {/* Action Links */}
                    <div className="flex items-center gap-4 pt-4 border-t border-slate-200/50 dark:border-slate-800/80">
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-accent-indigo dark:hover:text-accent-indigo transition-colors"
                      >
                        <GithubIcon className="w-4 h-4" />
                        Code Link
                      </a>
                      
                      <a
                        href={project.demo}
                        className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-accent-indigo dark:hover:text-accent-indigo transition-colors ml-auto"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Live Demo
                      </a>
                    </div>
                  </div>

                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

      </div>
    </section>
  );
};

export default Projects;

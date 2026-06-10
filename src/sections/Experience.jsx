import React from "react";
import { Calendar, Briefcase, Award, Code2, Globe } from "lucide-react";
import { motion } from "framer-motion";
import { experience } from "../data/portfolioData";

const iconMap = {
  "Java Developer Training": Code2,
  "AI & ML Academic Project Research": Award,
  "Blockchain Developer Lead (SIH Team)": Globe,
  "Software Development Fundamentals": Briefcase
};

const Experience = ({ experience: experienceList }) => {
  const list = experienceList || experience;
  return (
    <section id="experience" className="py-24 relative overflow-hidden bg-slate-50/30 dark:bg-transparent">
      {/* Visual background lights */}
      <div className="absolute top-1/3 left-10 w-72 h-72 rounded-full bg-accent-indigo/5 filter blur-[90px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-1/3 right-10 w-72 h-72 rounded-full bg-accent-purple/5 filter blur-[90px] pointer-events-none animate-pulse-slow" />

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        
        {/* Title */}
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl font-extrabold mb-3 tracking-tight text-slate-900 dark:text-white"
          >
            Training & <span className="text-gradient">Academic Experience</span>
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="w-20 h-1 bg-gradient-to-r from-accent-blue to-accent-purple mx-auto rounded-full"
          />
        </div>

        {/* Timeline Path */}
        <div className="relative border-l border-slate-800 ml-4 md:ml-6 space-y-12">
          {list.map((item, index) => {
            const Icon = iconMap[item.role] || Briefcase;
            return (
              <div key={item.role} className="relative pl-8 md:pl-10">
                {/* Timeline node icon */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.4 }}
                  className="absolute -left-5 md:-left-6 top-1.5 w-10 h-10 rounded-full bg-slate-900 border-2 border-accent-indigo text-accent-indigo flex items-center justify-center shadow-lg shadow-accent-indigo/10 z-10"
                >
                  <Icon className="w-4.5 h-4.5" />
                </motion.div>

                {/* Timeline content card */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="p-6 rounded-2xl glass-panel border border-lightBg-border dark:border-darkBg-border glow-card"
                >
                  {/* Meta items */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">
                        {item.role}
                      </h3>
                      <span className="text-sm font-semibold text-accent-indigo">
                        {item.company}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-900/60 border border-lightBg-border dark:border-darkBg-border text-slate-500 dark:text-slate-400 text-xs font-mono font-medium self-start md:self-center">
                      <Calendar className="w-3.5 h-3.5" />
                      {item.period}
                    </div>
                  </div>

                  {/* Summary */}
                  <p className="text-slate-600 dark:text-slate-400 text-sm mb-4 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Accomplishment lists */}
                  <ul className="space-y-2.5">
                    {item.points.map((point, ptIdx) => (
                      <li key={ptIdx} className="flex items-start gap-2.5 text-sm text-slate-500 dark:text-slate-400">
                        <span className="text-accent-blue mt-1.5">▪</span>
                        <span className="leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>

                </motion.div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default Experience;

import React from "react";
import { GraduationCap, Landmark, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { education } from "../data/portfolioData";

const Education = ({ education: educationList }) => {
  const list = educationList || education;
  return (
    <section id="education" className="py-24 relative overflow-hidden bg-radial-glow">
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
            My <span className="text-gradient">Education</span>
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="w-20 h-1 bg-gradient-to-r from-accent-blue to-accent-purple mx-auto rounded-full"
          />
        </div>

        {/* Education Timeline */}
        <div className="relative border-l border-slate-300 dark:border-slate-800 ml-4 md:ml-6 space-y-12">
          {list.map((item, index) => (
            <div key={item.degree} className="relative pl-8 md:pl-10">
              
              {/* Node Icon */}
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.4 }}
                className="absolute -left-5 md:-left-6 top-1.5 w-10 h-10 rounded-full bg-slate-900 border-2 border-accent-purple text-accent-purple flex items-center justify-center shadow-lg shadow-accent-purple/10 z-10 animate-pulse-slow"
              >
                <GraduationCap className="w-5 h-5" />
              </motion.div>

              {/* Content Card */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="p-6 rounded-2xl glass-panel border border-lightBg-border dark:border-darkBg-border glow-card relative overflow-hidden"
              >
                {/* Visual blur shape for header */}
                <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-accent-purple/5 filter blur-lg pointer-events-none" />

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">
                      {item.degree}
                    </h3>
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-sm mt-1.5 font-medium">
                      <Landmark className="w-4 h-4 text-slate-400" />
                      <span>{item.institution}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-start md:items-end gap-1.5">
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-900/60 border border-lightBg-border dark:border-darkBg-border text-slate-500 dark:text-slate-400 text-xs font-mono font-medium">
                      <Calendar className="w-3.5 h-3.5" />
                      {item.period}
                    </span>
                    <span className="text-sm font-bold text-accent-purple mt-1 md:mt-0 font-mono">
                      {item.grade}
                    </span>
                  </div>
                </div>

                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed border-t border-slate-200/50 dark:border-slate-800/80 pt-4">
                  {item.details}
                </p>

              </motion.div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Education;

import React from "react";
import { motion } from "framer-motion";
import { skills } from "../data/portfolioData";
import { Award, Code2, Database, Terminal, Users } from "lucide-react";

const categoryIcons = {
  "Programming Languages": Code2,
  "Frontend": Terminal,
  "Backend & Database": Database,
  "Tools & IDES": Terminal,
  "Soft Skills": Users,
};

const Skills = ({ skills: skillsList }) => {
  const groupSkills = (flatSkills) => {
    if (!flatSkills || flatSkills.length === 0) return [];
    if (flatSkills[0].items) return flatSkills;
    
    const grouped = [];
    flatSkills.forEach(skill => {
      let cat = grouped.find(c => c.category === skill.category);
      if (!cat) {
        cat = { category: skill.category, items: [] };
        grouped.push(cat);
      }
      cat.items.push({ name: skill.name, level: skill.level });
    });
    return grouped;
  };

  const list = skillsList ? groupSkills(skillsList) : skills;

  return (
    <section id="skills" className="py-24 relative overflow-hidden bg-radial-glow">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Title */}
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl font-extrabold mb-3 tracking-tight text-slate-900 dark:text-white"
          >
            My <span className="text-gradient">Skills</span>
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="w-20 h-1 bg-gradient-to-r from-accent-blue to-accent-purple mx-auto rounded-full"
          />
        </div>

        {/* Skills Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {list.map((categoryObj, index) => {
            const Icon = categoryIcons[categoryObj.category] || Award;
            return (
              <motion.div
                key={categoryObj.category}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="p-6 rounded-2xl glass-panel border border-lightBg-border dark:border-darkBg-border glow-card flex flex-col justify-between"
              >
                <div>
                  {/* Category Header */}
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-lightBg-border dark:border-darkBg-border">
                    <div className="w-10 h-10 rounded-xl bg-accent-indigo/10 border border-accent-indigo/15 text-accent-indigo flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 font-sans">
                      {categoryObj.category}
                    </h3>
                  </div>

                  {/* Skills List */}
                  <div className="space-y-5">
                    {categoryObj.items.map((skill) => (
                      <div key={skill.name} className="flex flex-col">
                        <div className="flex justify-between items-center mb-1 text-sm font-medium">
                          <span className="text-slate-700 dark:text-slate-300 font-sans">{skill.name}</span>
                          <span className="text-accent-indigo font-mono">{skill.level}%</span>
                        </div>
                        {/* Progress Tracker */}
                        <div className="w-full h-2 bg-slate-200 dark:bg-slate-900 rounded-full overflow-hidden border border-slate-300/10">
                          <motion.div
                            className="h-full bg-gradient-to-r from-accent-blue via-accent-indigo to-accent-purple"
                            initial={{ width: 0 }}
                            whileInView={{ width: `${skill.level}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, ease: "easeOut", delay: 0.1 }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default Skills;

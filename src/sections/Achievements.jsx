import React from "react";
import { Trophy, Video, Lightbulb, Award } from "lucide-react";
import { motion } from "framer-motion";
import { achievements } from "../data/portfolioData";

const iconMap = {
  trophy: Trophy,
  video: Video,
  lightbulb: Lightbulb
};

const Achievements = ({ achievements: achievementsList }) => {
  const list = achievementsList || achievements;
  return (
    <section id="achievements" className="py-24 relative overflow-hidden bg-radial-glow">
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        
        {/* Title */}
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl font-extrabold mb-3 tracking-tight text-slate-900 dark:text-white"
          >
            Honors & <span className="text-gradient">Achievements</span>
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="w-20 h-1 bg-gradient-to-r from-accent-blue to-accent-purple mx-auto rounded-full"
          />
        </div>

        {/* Achievements cards list */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {list.map((item, index) => {
            const Icon = iconMap[item.icon] || Award;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="p-6 rounded-2xl glass-panel border border-lightBg-border dark:border-darkBg-border glow-card flex flex-col justify-start items-center text-center relative group overflow-hidden"
              >
                {/* Background light glow */}
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-accent-blue via-accent-indigo to-accent-purple" />
                <div className="absolute -bottom-8 -right-8 w-24 h-24 rounded-full bg-accent-indigo/5 filter blur-md pointer-events-none group-hover:bg-accent-indigo/10 transition-colors" />

                {/* Animated graphic representation */}
                <div className="w-14 h-14 rounded-2xl bg-accent-indigo/10 border border-accent-indigo/15 text-accent-indigo flex items-center justify-center mb-6 shadow-inner group-hover:scale-110 transition-transform">
                  <Icon className="w-6.5 h-6.5" />
                </div>

                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 font-sans mb-3 min-h-[56px] flex items-center justify-center">
                  {item.title}
                </h3>
                
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                  {item.detail}
                </p>

              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default Achievements;

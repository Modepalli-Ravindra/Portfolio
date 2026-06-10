import React from "react";
import { Award, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import { certifications } from "../data/portfolioData";

const Certifications = ({ certifications: certificationsList }) => {
  const list = certificationsList || certifications;
  return (
    <section id="certifications" className="py-24 relative overflow-hidden bg-slate-50/30 dark:bg-transparent">
      {/* Visual neon ambient */}
      <div className="absolute top-1/4 left-1/3 w-64 h-64 rounded-full bg-accent-blue/5 filter blur-[80px] pointer-events-none animate-pulse-slow" />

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
            Certifications & <span className="text-gradient">Licenses</span>
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="w-20 h-1 bg-gradient-to-r from-accent-blue to-accent-purple mx-auto rounded-full"
          />
        </div>

        {/* Credentials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {list.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="p-5 rounded-2xl glass-panel border border-lightBg-border dark:border-darkBg-border glow-card flex flex-col justify-between items-start"
            >
              <div className="w-full">
                {/* Header Icon & Tag */}
                <div className="flex items-center justify-between mb-4 w-full">
                  <div className="w-9 h-9 rounded-xl bg-accent-purple/10 border border-accent-purple/15 text-accent-purple flex items-center justify-center">
                    <Award className="w-4.5 h-4.5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200/50 dark:border-slate-800/80">
                    Verified
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 font-sans mb-1">
                  {item.title}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs font-mono font-medium mb-5">
                  Issuer: {item.issuer}
                </p>
              </div>

              {/* View Button Link */}
              <a
                href={item.link}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 rounded-xl border border-lightBg-border dark:border-darkBg-border hover:border-accent-purple hover:bg-accent-purple/5 hover:text-accent-purple text-slate-700 dark:text-slate-300 text-xs font-semibold font-sans flex items-center justify-center gap-1.5 transition-all"
              >
                View Credentials
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Certifications;

import React from "react";
import { Cpu, Database, Code, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { personalInfo as defaultInfo } from "../data/portfolioData";

const corePillars = [
  {
    title: "Core Java & OOP",
    description: "Writing object-oriented, clean, and scalable backend code with strict error handling.",
    icon: Code,
    color: "text-accent-blue bg-accent-blue/10 border-accent-blue/15"
  },
  {
    title: "AI & ML Systems",
    description: "Designing intelligent analyzers and predictive models using Python stacks.",
    icon: Cpu,
    color: "text-accent-purple bg-accent-purple/10 border-accent-purple/15"
  },
  {
    title: "SQL & Databases",
    description: "Writing queries and designing schema layouts using relational database structures.",
    icon: Database,
    color: "text-accent-indigo bg-accent-indigo/10 border-accent-indigo/15"
  },
  {
    title: "Blockchain Security",
    description: "Deploying secure, decentralized Ethereum smart contracts with IPFS assets.",
    icon: ShieldCheck,
    color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/15"
  }
];

const About = ({ personalInfo: dynamicInfo }) => {
  const personalInfo = dynamicInfo || defaultInfo;
  return (
    <section id="about" className="py-24 relative overflow-hidden bg-slate-50/30 dark:bg-transparent">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Title */}
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl font-extrabold mb-3 tracking-tight text-slate-900 dark:text-white"
          >
            About <span className="text-gradient">Me</span>
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="w-20 h-1 bg-gradient-to-r from-accent-blue to-accent-purple mx-auto rounded-full"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Narrative details */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-6"
          >
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 font-sans">
              Passionate Developer Building Scalable Solutions
            </h3>
            
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-base sm:text-lg">
              {personalInfo.summary}
            </p>
            
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Throughout my B.Tech specializing in Artificial Intelligence & Machine Learning, I have bridged standard theoretical methodologies with hands-on systems creation. From creating safe transactional tools in Java to protecting content signatures on Ethereum frameworks, I strive to design software that is secure, fast, and structured.
            </p>

            <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-mono text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <span className="text-accent-indigo">✦</span>
                <span>Name: {personalInfo.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-accent-indigo">✦</span>
                <span>Location: {personalInfo.location}</span>
              </div>
              <div className="flex items-center gap-2 break-all">
                <span className="text-accent-indigo">✦</span>
                <span>Email: {personalInfo.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-accent-indigo">✦</span>
                <span>Phone: {personalInfo.phone}</span>
              </div>
            </div>
          </motion.div>

          {/* Right Core Pillars Grid */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {corePillars.map((pillar, index) => {
              const IconComponent = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="p-6 rounded-2xl glass-panel border border-lightBg-border dark:border-darkBg-border glow-card flex flex-col justify-start"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center border mb-5 ${pillar.color}`}>
                    <IconComponent className="w-5.5 h-5.5" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">
                    {pillar.title}
                  </h4>
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                    {pillar.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
};

export default About;

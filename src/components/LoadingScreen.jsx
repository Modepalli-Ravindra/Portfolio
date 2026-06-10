import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const LoadingScreen = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [textIndex, setTextIndex] = useState(0);
  const loadingTexts = [
    "Initializing Portfolio...",
    "Loading Java modules...",
    "Connecting to AI core...",
    "Rendering visual experiences...",
    "Ready."
  ];

  useEffect(() => {
    // Progress increment
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 500); // Small buffer before hiding
          return 100;
        }
        return prev + 1;
      });
    }, 25);

    return () => clearInterval(interval);
  }, [onComplete]);

  useEffect(() => {
    // Cycle text based on progress
    if (progress < 25) setTextIndex(0);
    else if (progress < 50) setTextIndex(1);
    else if (progress < 75) setTextIndex(2);
    else if (progress < 95) setTextIndex(3);
    else setTextIndex(4);
  }, [progress]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#030303] text-white"
      exit={{ opacity: 0, transition: { duration: 0.6, ease: "easeInOut" } }}
    >
      <div className="w-11/12 max-w-md px-6 py-8 glass-panel rounded-2xl flex flex-col items-center border border-white/10 relative overflow-hidden">
        {/* Glowing aura */}
        <div className="absolute -inset-10 bg-gradient-to-r from-accent-blue/10 via-accent-indigo/10 to-accent-purple/10 blur-xl opacity-80 pointer-events-none" />

        {/* Visual Terminal Header */}
        <div className="flex justify-start space-x-1.5 w-full mb-6 relative">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
          <div className="w-3 h-3 rounded-full bg-green-500/80" />
        </div>

        {/* Tech Icon / Pulsing Circle */}
        <div className="relative mb-6">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-accent-blue to-accent-purple blur-md opacity-60 animate-glow-pulse" />
          <div className="relative w-16 h-16 rounded-full bg-slate-900 border border-white/20 flex items-center justify-center font-mono text-xl font-bold text-accent-indigo">
            R
          </div>
        </div>

        {/* Loading Message */}
        <div className="h-6 font-mono text-sm text-slate-300 mb-2 relative">
          <span className="text-accent-blue">&gt; </span>
          {loadingTexts[textIndex]}
        </div>

        {/* Progress Value */}
        <div className="font-mono text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-accent-blue via-accent-indigo to-accent-purple mb-4">
          {progress}%
        </div>

        {/* Outer Bar */}
        <div className="w-full h-1.5 bg-slate-900/60 rounded-full border border-white/5 overflow-hidden">
          {/* Inner Fill */}
          <motion.div
            className="h-full bg-gradient-to-r from-accent-blue via-accent-indigo to-accent-purple"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: "easeInOut" }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default LoadingScreen;

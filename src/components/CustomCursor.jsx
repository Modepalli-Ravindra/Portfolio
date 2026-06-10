import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

const CustomCursor = ({ isDisabled }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(true);

  // Position coordinates
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  // Springs for smooth delayed follow effect on the outer ring
  const springConfig = { damping: 30, stiffness: 250, mass: 0.5 };
  const ringX = useSpring(cursorX, springConfig);
  const ringY = useSpring(cursorY, springConfig);

  useEffect(() => {
    // If disabled (e.g. in Admin Dashboard), make sure standard cursor is shown
    if (isDisabled) {
      document.documentElement.classList.remove("custom-cursor-active");
      return;
    }

    // Check if pointer device is fine (desktop mouse)
    const mediaQuery = window.matchMedia("(pointer: fine)");
    setIsMobile(!mediaQuery.matches);

    const handleMediaChange = (e) => {
      setIsMobile(!e.matches);
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleMediaChange);
    }

    // Update coordinates on mouse move
    const moveCursor = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleMouseEnter = () => {
      setIsVisible(true);
    };

    // Global event listener for hover state
    const handleMouseOver = (e) => {
      const target = e.target;
      const isInteractive = 
        target.tagName === "A" || 
        target.tagName === "BUTTON" || 
        target.closest("a") || 
        target.closest("button") ||
        target.closest(".interactive-hover") ||
        window.getComputedStyle(target).cursor === "pointer";

      setIsHovered(!!isInteractive);
    };

    if (mediaQuery.matches) {
      window.addEventListener("mousemove", moveCursor);
      document.addEventListener("mouseleave", handleMouseLeave);
      document.addEventListener("mouseenter", handleMouseEnter);
      document.addEventListener("mouseover", handleMouseOver);
      
      // Inject CSS body hook to set cursor to none
      document.documentElement.classList.add("custom-cursor-active");
    }

    return () => {
      if (mediaQuery.matches) {
        window.removeEventListener("mousemove", moveCursor);
        document.removeEventListener("mouseleave", handleMouseLeave);
        document.removeEventListener("mouseenter", handleMouseEnter);
        document.removeEventListener("mouseover", handleMouseOver);
        document.documentElement.classList.remove("custom-cursor-active");
      }
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener("change", handleMediaChange);
      }
    };
  }, [cursorX, cursorY, isVisible, isDisabled]);

  // Don't render cursor on mobile, touchscreens, or if disabled
  if (isDisabled || isMobile || !isVisible) return null;

  return (
    <>
      {/* Central Pointer Dot */}
      <motion.div
        className="fixed top-0 left-0 w-2.5 h-2.5 bg-accent-indigo rounded-full pointer-events-none z-[9999] mix-blend-difference"
        style={{
          x: cursorX,
          y: cursorY,
          translateX: "-50%",
          translateY: "-50%",
        }}
      />
      {/* Lag-following Outer Circle */}
      <motion.div
        className="fixed top-0 left-0 rounded-full border border-accent-indigo pointer-events-none z-[9999] mix-blend-difference"
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          width: isHovered ? 45 : 24,
          height: isHovered ? 45 : 24,
          backgroundColor: isHovered ? "rgba(99, 102, 241, 0.2)" : "rgba(99, 102, 241, 0)",
          borderColor: isHovered ? "rgba(168, 85, 247, 0.8)" : "rgba(99, 102, 241, 0.8)"
        }}
        transition={{ type: "spring", stiffness: 350, damping: 25 }}
      />
    </>
  );
};

export default CustomCursor;

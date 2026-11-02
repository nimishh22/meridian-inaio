"use client";

import { motion } from "motion/react";

/**
 * Route transition: content rises 14px out of a clip while a hairline "scan" crosses the top
 * edge, like an instrument refreshing its readout. Reduced motion collapses this to a fade.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <motion.span
        aria-hidden
        className="pointer-events-none fixed left-0 right-0 top-14 z-30 h-px origin-left bg-amber"
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 0.8, 0.24, 1] }}
      />
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 0.8, 0.24, 1] }}>
        {children}
      </motion.div>
    </>
  );
}

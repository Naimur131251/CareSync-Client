"use client";
import { motion, useReducedMotion } from "framer-motion";
import { ReactNode, useEffect, useState } from "react";

/**
 * Shared lightweight animations.
 * Phone / touch / reduced-motion: shorter, smaller movement, opacity+transform only.
 * Desktop: slightly richer rise + stagger. Content always ends visible.
 */
export function useLiteMotion() {
  const reduced = useReducedMotion();
  const [lite, setLite] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px), (pointer: coarse)");
    const update = () => setLite(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return { lite: lite || !!reduced, reduced: !!reduced };
}

export function PageEnter({ children, className }: { children: ReactNode; className?: string }) {
  const { lite, reduced } = useLiteMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : lite ? 6 : 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0.01 : lite ? 0.25 : 0.45, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const { lite, reduced } = useLiteMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : lite ? 10 : 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: reduced ? 0.01 : lite ? 0.35 : 0.55,
        delay: reduced ? 0 : lite ? Math.min(delay, 0.08) : delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  const { lite, reduced } = useLiteMotion();
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-40px" }}
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: reduced ? 0 : lite ? 0.03 : 0.08,
            delayChildren: reduced ? 0 : lite ? 0 : 0.05,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  const { lite, reduced } = useLiteMotion();
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: reduced ? 0 : lite ? 8 : 20 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: reduced ? 0.01 : lite ? 0.3 : 0.5, ease: [0.16, 1, 0.3, 1] },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

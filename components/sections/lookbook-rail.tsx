"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * No desktop a seção prende e a rolagem vertical anda a fileira para o lado.
 * No toque, ou com movimento reduzido, é uma faixa que se arrasta.
 */
export function LookbookRail({
  title,
  children,
}: {
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [travel, setTravel] = useState(0);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, [0, 1], [0, -travel]);

  useEffect(() => {
    const row = rowRef.current;
    if (!row || reduced) return;
    const measure = () => {
      const desktop = window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches;
      setTravel(desktop ? Math.max(0, row.scrollWidth - window.innerWidth) : 0);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [reduced]);

  const pinned = travel > 0;

  return (
    <div ref={sectionRef} style={pinned ? { height: `calc(100svh + ${travel}px)` } : undefined}>
      <div
        className={
          pinned
            ? "sticky top-[73px] flex h-[calc(100svh-73px)] flex-col justify-center overflow-hidden"
            : undefined
        }
      >
        {title}
        <motion.div
          ref={rowRef}
          style={{ x: pinned ? x : 0 }}
          className={`no-scrollbar mt-8 flex gap-[clamp(14px,2vw,24px)] px-[var(--gutter)] pb-2 ${
            pinned ? "w-max" : "overflow-x-auto"
          }`}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}

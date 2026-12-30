"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect } from "react";

/** A number that counts to its new value when it changes. */
export function CountUp({ value }: { value: number }) {
  const reducedMotion = useReducedMotion();
  const current = useMotionValue(0);
  const shown = useTransform(current, (number) => Math.round(number));

  useEffect(() => {
    const controls = animate(current, value, {
      duration: reducedMotion ? 0 : 0.8,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [current, value, reducedMotion]);

  return (
    <>
      <motion.span aria-hidden>{shown}</motion.span>
      <span className="sr-only">{value}</span>
    </>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { animate, useMotionValue, useTransform, motion } from "framer-motion";

/** Número que sobe animado de 0 até o valor final quando entra na tela. */
export function CountUp({ valor }: { valor: number }) {
  const motionValue = useMotionValue(0);
  const arredondado = useTransform(motionValue, (v) => Math.round(v).toLocaleString("pt-BR"));
  const jaAnimou = useRef(false);

  useEffect(() => {
    if (jaAnimou.current) return;
    jaAnimou.current = true;
    const controls = animate(motionValue, valor, { duration: 0.9, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [valor, motionValue]);

  return <motion.span>{arredondado}</motion.span>;
}

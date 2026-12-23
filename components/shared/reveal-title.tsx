"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Título que sobe de dentro da própria linha quando entra na tela. O texto já
 * nasce visível: só se esconde o que está abaixo da dobra no momento da
 * montagem, então sem JavaScript nada some.
 */
export function Reveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<"rest" | "hidden" | "shown">("rest");

  useEffect(() => {
    const node = ref.current;
    if (!node || node.getBoundingClientRect().top < window.innerHeight) return;
    setState("hidden");
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setState("shown");
      observer.disconnect();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={ref} className="reveal" data-state={state}>
      <span>{children}</span>
    </span>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { AtelierVideo } from "@/components/shared/atelier-video";
import { ATELIER_MEDIA } from "@/lib/atelier-media";
import { PROCESS_STAGES } from "@/lib/atelier-facts";
import { DEFAULT_ATELIER_POSTERS } from "@/lib/home-media";
import { cn } from "@/lib/utils";
import type { HomeImage } from "@/types/settings";

/** O que acontece em cada uma das etapas de `PROCESS_STAGES`, na ordem. */
const NOTES = [
  "A ideia vira um desenho em 3D. Dá para mudar tamanho, texto e encaixe antes de gastar um grama de filamento.",
  "O desenho é cortado em camadas de 0,12 mm. É esse arquivo que a impressora lê.",
  "O bico deposita uma camada sobre a outra. É a etapa mais longa, e não se apressa.",
  "Sai o suporte, entra a lixa em três grãos. O encaixe é conferido na mão.",
  "Olhamos a peça inteira, embalamos com proteção e mandamos com rastreio.",
];

/** Onde cada etapa começa, no mesmo compasso da cena. */
const STARTS = [0, 0.16, 0.38, 0.7, 0.86];

export function PrintJourney({ videoPoster }: { videoPoster?: HomeImage }) {
  const poster = videoPoster ?? DEFAULT_ATELIER_POSTERS.atelierProcess;
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const setRef = useRef<(value: number) => void>(() => {});
  const [stage, setStage] = useState(0);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let dispose = () => {};
    import("@/lib/three/print-scene")
      .then(({ mountPrintScene }) => {
        if (cancelled) return;
        const scene = mountPrintScene(canvas);
        setRef.current = scene.set;
        dispose = scene.dispose;
        scene.set(scrollYProgress.get());
      })
      .catch(() => {
        // Sem WebGL as etapas continuam legíveis.
      });
    return () => {
      cancelled = true;
      dispose();
    };
  }, [scrollYProgress]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setRef.current(value);
    setStage(STARTS.filter((start) => value >= start).length - 1);
  });

  return (
    <section
      ref={sectionRef}
      id="processo"
      aria-labelledby="processo-titulo"
      className="ink section-rhythm relative h-[420vh]"
    >
      <div className="sticky top-[73px] h-[calc(100svh-73px)] overflow-hidden">
        <div className="shell grid h-full grid-rows-[auto_1fr_auto] gap-4 py-6 lg:grid-cols-[1fr_1.2fr] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:py-12">
          <h2
            id="processo-titulo"
            className="font-display text-[clamp(30px,4.6vw,68px)] font-bold leading-[1.02] tracking-[-0.03em] lg:col-start-1"
          >
            Sete horas de máquina <span className="text-accent">por objeto.</span>
          </h2>

          <div className="relative min-h-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />
            <div
              className={cn(
                "absolute bottom-0 right-0 aspect-square w-[min(34%,200px)] overflow-hidden rounded-2xl transition-[opacity,scale] duration-300",
                stage === 2 ? "opacity-100" : "scale-90 opacity-0"
              )}
            >
              <AtelierVideo src={ATELIER_MEDIA.process.src} poster={poster.url} alt={poster.alt} />
            </div>
          </div>

          <ol className="self-end lg:col-start-1 lg:self-center">
            {PROCESS_STAGES.map((item, index) => {
              const active = index === stage;
              return (
                <li key={item.title} aria-current={active ? "step" : undefined} className="py-1.5 lg:py-2.5">
                  <div
                    className={cn(
                      "flex items-baseline justify-between gap-4 font-display transition-colors duration-300",
                      active ? "text-primary" : "text-tertiary"
                    )}
                  >
                    <span className="text-heading-3 lg:text-heading-1">{item.title}</span>
                    <span className="whitespace-nowrap text-[13px]">{item.meta}</span>
                  </div>
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows] duration-300",
                      active ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    )}
                  >
                    <p className="max-w-[46ch] overflow-hidden text-body-small text-secondary">
                      {NOTES[index]}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

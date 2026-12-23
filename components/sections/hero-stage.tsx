"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Logotipo } from "@/components/brand/logo";

/**
 * O palco 3D. O three.js chega por `import()` depois da hidratação: fora do
 * bundle do Worker e sem atrasar o texto e os botões do hero.
 *
 * Sem WebGL fica o logotipo em texto, que é o que já estava na tela enquanto
 * a cena carregava.
 */
export function HeroStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const replayRef = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    let dispose = () => {};

    import("@/lib/three/hero-scene")
      .then(({ mountHeroScene }) => {
        if (cancelled) return;
        const scene = mountHeroScene(canvas, { still: reduced });
        dispose = scene.dispose;
        replayRef.current = scene.replay;
        setStill(reduced);
        setReady(true);
      })
      .catch(() => {
        // Sem WebGL: o logotipo em texto continua no lugar.
      });

    return () => {
      cancelled = true;
      dispose();
    };
  }, []);

  return (
    <div className="relative h-[clamp(300px,52svh,600px)] w-full">
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />
      {!ready && (
        <div aria-hidden className="absolute inset-0 grid place-items-center">
          <Logotipo className="text-[clamp(56px,15vw,200px)]" />
        </div>
      )}
      {ready && !still && (
        <button
          type="button"
          onClick={() => replayRef.current()}
          className="btn-press absolute bottom-2 right-[var(--gutter)] inline-flex min-h-11 items-center gap-2 rounded-full bg-surface/80 px-4 text-[13px] font-medium text-secondary backdrop-blur hover:text-primary"
        >
          <RotateCcw size={14} strokeWidth={1.75} aria-hidden />
          Imprimir de novo
        </button>
      )}
    </div>
  );
}

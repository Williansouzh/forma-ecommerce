"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Inclina o conteúdo na direção do ponteiro, como quem gira a peça na mão.
 * Só com mouse; no toque e com movimento reduzido fica parado.
 */
export function Tilt({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const set = (x: number, y: number) => {
    ref.current?.style.setProperty("--rx", `${(-y * 9).toFixed(2)}deg`);
    ref.current?.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
  };

  return (
    <div
      className={cn("tilt", className)}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        set(
          (event.clientX - box.left) / box.width - 0.5,
          (event.clientY - box.top) / box.height - 0.5
        );
      }}
      onPointerLeave={() => set(0, 0)}
    >
      <div ref={ref} className="tilt-inner">
        {children}
      </div>
    </div>
  );
}

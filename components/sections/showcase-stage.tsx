"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { SHOWCASE } from "@/lib/showcase";
import { cn, formatPrice } from "@/lib/utils";
import type { Product } from "@/types/product";

const EASE = [0.2, 0.7, 0.2, 1] as const;

/** Fatos da própria peça, girando em volta dela. */
function ring(product: Product) {
  const facts = [
    product.name,
    product.material,
    typeof product.productionTime === "number"
      ? `pronto em ${product.productionTime} dias`
      : null,
    "impresso em Campina Grande",
  ].filter(Boolean);
  // Duas voltas curtas: uma só ficava com as letras afastadas demais.
  return `${facts.join(" · ")} · `.repeat(2);
}

/**
 * A vitrine presa na rolagem: cada trecho traz uma peça, que entra girando
 * sobre a palavra gigante enquanto o fundo troca para a cor dela.
 */
export function ShowcaseStage({ products, total }: { products: Product[]; total: number }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const drift = useTransform(scrollYProgress, [0, 1], ["6vw", "-6vw"]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setIndex(Math.min(total - 1, Math.floor(value * total)));
  });

  const product = products[index];
  const look = SHOWCASE[product.slug];
  const image = `/images/cutouts/${product.slug}.webp`;

  const goTo = (target: number) => {
    const node = sectionRef.current;
    if (!node) return;
    const top = node.getBoundingClientRect().top + window.scrollY;
    const travel = node.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + travel * ((target + 0.5) / total), behavior: "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Peças em destaque"
      className="relative mt-[clamp(20px,3vw,40px)]"
      style={{ height: `${total * 100}vh` }}
    >
      <div
        className="sticky top-[73px] h-[calc(100svh-73px)] overflow-hidden text-white transition-colors duration-500"
        style={{ backgroundColor: look.background }}
      >
        <motion.p
          aria-hidden
          style={{ x: reduced ? 0 : drift }}
          className="pointer-events-none absolute inset-x-0 top-[6%] select-none text-center font-display font-bold uppercase leading-[0.8] tracking-[-0.05em] text-white/90"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={look.word}
              initial={{ y: "70%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-70%", opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="block whitespace-nowrap"
              style={{ fontSize: `min(${132 / look.word.length}vw, 34svh)` }}
            >
              {look.word}
            </motion.span>
          </AnimatePresence>
        </motion.p>

        <div className="absolute left-1/2 top-[47%] aspect-square w-[min(92vw,62svh)] -translate-x-1/2 -translate-y-1/2">
          <svg
            aria-hidden
            viewBox="0 0 200 200"
            className="absolute inset-[-8%] size-[116%] motion-safe:animate-[spin_28s_linear_infinite]"
          >
            <path id="showcase-ring" fill="none" d="M100 100m-94 0a94 94 0 1 1 188 0a94 94 0 1 1-188 0" />
            <text className="fill-white/70 text-[5.6px] font-semibold">
              <textPath href="#showcase-ring" textLength="588" lengthAdjust="spacing">
                {ring(product)}
              </textPath>
            </text>
          </svg>

          {/* A troca gira em torno de um ponto bem abaixo, como prato de vitrine. */}
          <AnimatePresence initial={false}>
            <motion.div
              key={product.id}
              initial={reduced ? { opacity: 0 } : { rotate: 55, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { rotate: -55, opacity: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              style={{ transformOrigin: "50% 190%" }}
              className="absolute inset-[7%]"
            >
              <motion.div
                animate={reduced ? undefined : { y: [0, -14, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="relative size-full"
              >
                <Image
                  src={image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 92vw, 62vh"
                  className="object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.35)]"
                />
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="shell absolute inset-x-0 bottom-5 flex flex-wrap items-end justify-between gap-4 lg:bottom-10">
          <div className="min-w-0 max-w-[420px]" aria-live="polite">
            <h2 className="font-display text-[clamp(24px,2.6vw,38px)] font-bold leading-tight tracking-[-0.02em]">
              {product.name}
            </h2>
            <p className="mt-1 line-clamp-2 text-body-small text-white/85">
              {product.shortDescription}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-display text-[26px] font-bold">
              {formatPrice(product.price)}
            </span>
            <Link
              href={`/produto/${product.slug}`}
              className="btn-press inline-flex min-h-[52px] items-center rounded-full bg-white px-7 text-[15px] font-semibold text-[#101012] hover:bg-[#101012] hover:text-white"
            >
              Ver a peça
            </Link>
          </div>
        </div>

        <ul className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col">
          {products.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={item.name}
                aria-current={i === index ? "true" : undefined}
                className="grid size-11 place-items-center"
              >
                <span
                  className={cn(
                    "block w-1.5 rounded-full bg-white transition-all duration-300",
                    i === index ? "h-8" : "h-1.5 opacity-50"
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

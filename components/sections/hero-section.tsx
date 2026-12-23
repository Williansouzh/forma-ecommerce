import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { AtelierVideo } from "@/components/shared/atelier-video";
import { HeroStage } from "@/components/sections/hero-stage";
import { ATELIER_MEDIA } from "@/lib/atelier-media";
import { DEFAULT_ATELIER_POSTERS, DEFAULT_HERO } from "@/lib/home-media";
import type { HomeImage } from "@/types/settings";

/**
 * A vitrine responde quatro perguntas antes de qualquer rolagem: o que a loja
 * vende, o diferencial, para quem, e o que fazer agora.
 *
 * A versão anterior era uma foto sangrada de 88vh com "Feito camada por
 * camada, à mão" em 152px. Bonita, e sobre método: quem chegava não descobria
 * ali o que estava à venda. A manchete agora nomeia três peças que existem no
 * catálogo — dragão articulado, vaso canelado, tag de pet — porque a amplitude
 * é o argumento, e nomear é mais rápido que descrever.
 *
 * Acima do texto fica o palco 3D (`HeroStage`): o logotipo é impresso camada
 * por camada. A foto e o vídeo do ateliê, editáveis no painel, vêm logo abaixo.
 */
interface HeroSectionProps {
  image?: HomeImage;
  videoPoster?: HomeImage;
}

/** Onde fica, desde quando, para onde envia. Prova barata e verdadeira. */
const CREDENTIALS = [
  "Ateliê em Campina Grande — PB",
  "Desde 2024",
  "Envio para todo o Brasil",
];

export function HeroSection({ image, videoPoster }: HeroSectionProps = {}) {
  const hero = image ?? DEFAULT_HERO;
  const poster = videoPoster ?? DEFAULT_ATELIER_POSTERS.atelierHero;

  return (
    <section aria-label="Apresentação">
      <div className="ink overflow-hidden pb-[clamp(32px,5vw,64px)]">
        <span className="sr-only">camada.</span>
        <HeroStage />

        <div className="shell mt-6 flex flex-wrap items-end justify-between gap-x-16 gap-y-8">
          <h1 className="min-w-0 flex-[1_1_min(100%,520px)] font-display text-[clamp(30px,3.6vw,50px)] font-bold leading-[1.06] tracking-[-0.025em] text-balance">
            Um dragão articulado, um vaso canelado e o chaveiro do seu cachorro.
          </h1>

          <div className="min-w-0 flex-[1_1_min(100%,420px)]">
            <p className="max-w-[46ch] text-body-large text-secondary">
              Tudo impresso em 3D aqui em Campina Grande, uma peça por vez, na
              cor que você escolher. A sua sai depois que você pede.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/colecoes"
                className="btn-press group inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-primary px-7 text-[15px] font-semibold text-background hover:bg-accent sm:w-auto"
              >
                Ver a coleção
                <ArrowRight
                  size={17}
                  strokeWidth={1.75}
                  aria-hidden
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
              <Link
                href="/personalizados"
                className="btn-press inline-flex min-h-[52px] w-full items-center justify-center rounded-full border border-border-strong px-7 text-[15px] font-medium text-primary hover:border-primary sm:w-auto"
              >
                Quero uma peça minha
              </Link>
            </div>
          </div>
        </div>

        <ul className="shell mt-10 flex flex-wrap gap-x-8 gap-y-2 text-[13px] text-tertiary">
          {CREDENTIALS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="shell mt-[clamp(20px,3vw,40px)] grid gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface-muted sm:aspect-[16/9]">
          <Image
            src={hero.url}
            alt={hero.alt}
            fill
            sizes="(max-width: 1024px) 100vw, 860px"
            className="object-cover motion-safe:md:animate-slowzoom"
          />
        </div>
        {/*
          A impressora rodando agora, em todas as telas: é o elemento mais
          difícil de copiar do site inteiro.
        */}
        <div className="flex flex-col rounded-2xl bg-surface-muted p-3">
          <div className="relative min-h-[240px] flex-1 overflow-hidden rounded-[8px]">
            <AtelierVideo
              src={ATELIER_MEDIA.hero.src}
              poster={poster.url}
              alt={poster.alt}
            />
          </div>
          <div className="px-2 pb-1 pt-3">
            <div className="flex items-center gap-2 text-caption uppercase text-tertiary">
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full bg-accent motion-safe:animate-breathe"
              />
              Ao vivo no ateliê
            </div>
            <p className="data mt-1 text-[13px] text-secondary">
              Nº 001 · Vaso Canelado · camada 47 · 0,12 mm
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

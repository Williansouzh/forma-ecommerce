import { PrintJourney } from "@/components/sections/print-journey";
import type { HomeImage } from "@/types/settings";

/** A seção escura do meio: a loja para de vender e mostra como a peça nasce. */
export function ProcessSection({ videoPoster }: { videoPoster?: HomeImage } = {}) {
  return <PrintJourney videoPoster={videoPoster} />;
}

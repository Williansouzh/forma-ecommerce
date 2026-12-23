import { ShowcaseStage } from "@/components/sections/showcase-stage";
import { fetchProducts } from "@/lib/api";
import { inCatalogOrder } from "@/lib/catalog-order";
import { SHOWCASE } from "@/lib/showcase";

/** Os destaques do painel entram primeiro; o resto completa a vitrine. */
export async function ShowcaseSection() {
  const products = inCatalogOrder(await fetchProducts())
    .filter((product) => product.slug in SHOWCASE)
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))
    .slice(0, 5);
  if (products.length === 0) return null;
  return <ShowcaseStage products={products} total={products.length} />;
}

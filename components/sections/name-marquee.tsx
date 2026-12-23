import Link from "next/link";
import { fetchProducts } from "@/lib/api";

/**
 * Os nomes das peças correndo, cada um levando à sua página. A segunda cópia
 * só existe para o laço não ter emenda, e fica fora do leitor de tela.
 */
export async function NameMarquee() {
  const products = await fetchProducts();
  if (products.length === 0) return null;
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {products.map((product) => (
        <li key={product.id} className="flex items-center">
          <Link
            href={`/produto/${product.slug}`}
            tabIndex={hidden ? -1 : undefined}
            className="whitespace-nowrap px-6 font-display text-[clamp(34px,6vw,84px)] font-bold tracking-[-0.03em] transition-colors duration-200 hover:text-accent"
          >
            {product.name}
          </Link>
          <span aria-hidden className="size-3 rounded-full bg-accent" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee overflow-hidden py-[clamp(24px,5vw,56px)]">
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

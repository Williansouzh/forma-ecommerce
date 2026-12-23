import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";

/**
 * Quanto falta para o frete zerar. O valor do frete fica na tabela de totais
 * de quem usa este aviso — repeti-lo aqui duplicava a linha "Frete".
 *
 * Sem simulação por CEP: o frete é fixo, e o prazo real de cada peça está no
 * card e na página do produto.
 */
export function ShippingNote({ subtotal = 0 }: { subtotal?: number }) {
  const missing = FREE_SHIPPING_THRESHOLD - subtotal;

  return (
    <p className="text-body-small text-tertiary">
      {missing <= 0
        ? "Frete grátis liberado."
        : `Faltam ${formatPrice(missing)} para o frete grátis.`}
    </p>
  );
}

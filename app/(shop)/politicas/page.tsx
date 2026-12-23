import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/shared/breadcrumb";

export const metadata: Metadata = {
  title: "Políticas",
  description:
    "Prazos, trocas, desistência, personalização e cuidados para peças do estúdio produzidas por impressão 3D.",
  alternates: { canonical: "/politicas" },
};

const policies = [
  {
    title: "Produção sob demanda",
    text: "A maioria das peças começa a ser produzida após a confirmação do pagamento. O prazo de produção aparece na página do produto e não inclui o tempo de transporte.",
  },
  {
    title: "Trocas e defeitos",
    text: "Trocamos peças com defeito de fabricação comunicado em até 7 dias após o recebimento. Pequenas variações de textura, linhas de camada e tonalidade fazem parte do processo de impressão 3D.",
  },
  {
    title: "Desistência da compra",
    text: "Comprou pelo site e mudou de ideia? Pelo Código de Defesa do Consumidor (art. 49), você pode desistir em até 7 dias corridos a partir do recebimento, sem precisar explicar o motivo. Avise pelo WhatsApp ou por e-mail, devolva a peça sem uso e nós reembolsamos o valor integral, frete incluído, pelo mesmo meio de pagamento.",
  },
  {
    title: "Personalizados",
    text: "Pedidos personalizados passam por análise de viabilidade, orçamento e aprovação antes da produção. Alterações depois da aprovação podem mudar prazo e valor.",
  },
  {
    title: "Cuidados com PLA e resina",
    text: "Evite exposição prolongada ao sol, calor excessivo e impacto. Peças decorativas não devem ir à lava-louças, micro-ondas ou forno.",
  },
];

export default function PoliciesPage() {
  return (
    <div className="shell pb-24 pt-[clamp(30px,6vh,70px)]">
      <Breadcrumb
        items={[{ label: "Início", href: "/" }, { label: "Políticas" }]}
      />
      <div className="max-w-3xl">
        <p className="text-caption uppercase text-accent">Compra segura</p>
        <h1 className="mt-2 font-display text-display-2 tracking-tight">
          Prazos, trocas e cuidados
        </h1>
        <p className="mt-4 text-body-large text-secondary">
          Regras simples para produtos físicos feitos em impressão 3D: o que é
          prazo de produção, o que é variação normal de material e quando a
          troca se aplica.
        </p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {policies.map((policy) => (
          <section
            key={policy.title}
            className="rounded-2xl border border-border-subtle bg-surface p-6"
          >
            <h2 className="font-display text-heading-3">{policy.title}</h2>
            <p className="mt-3 text-body-small leading-relaxed text-secondary">
              {policy.text}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-12 rounded-2xl bg-surface-muted p-6">
        <p className="text-body-small text-secondary">
          Como tratamos seus dados:{" "}
          <Link href="/privacidade" className="font-medium text-accent">
            política de privacidade
          </Link>
          .
        </p>
        <p className="mt-3 text-body-small text-secondary">
          Ficou em dúvida sobre material, escala ou prazo?{" "}
          <Link href="/personalizados" className="font-medium text-accent">
            Solicite uma análise personalizada
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

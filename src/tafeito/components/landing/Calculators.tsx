import { Coins, Check } from "lucide-react";

export function BillingSummary() {
  return (
    <div className="rounded-3xl border bg-card p-6 text-card-foreground shadow-xl">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Sem comissões</p>
          <h3 className="mt-1 text-xl font-extrabold">Resumo do profissional</h3>
        </div>
        <span className="flex size-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <Coins className="size-5" />
        </span>
      </div>

      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground">Consultar detalhes do pedido</dt>
          <dd className="font-bold text-primary">Grátis</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground">Desbloquear contacto do cliente</dt>
          <dd className="font-semibold">Usa moedas</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground">Comissão sobre o valor do serviço</dt>
          <dd className="font-bold text-primary">0%</dd>
        </div>
        <div className="flex items-center justify-between border-t pt-3">
          <dt className="font-semibold">O que recebe do cliente</dt>
          <dd className="text-base font-extrabold">100% do orçamento</dd>
        </div>
      </dl>

      <div className="mt-5 rounded-2xl bg-muted/70 p-4 text-xs text-muted-foreground">
        <p className="flex items-center gap-2 font-semibold text-foreground">
          <Check className="size-4 text-primary" />
          Transparência antes de aceitar
        </p>
        <p className="mt-1">
          O custo em moedas aparece sempre antes de desbloquear o contacto. O pagamento do serviço é combinado diretamente consigo.
        </p>
      </div>
    </div>
  );
}

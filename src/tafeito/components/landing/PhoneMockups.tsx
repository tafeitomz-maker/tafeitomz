import { CheckCircle2, ShieldCheck, Star, Wrench } from "lucide-react";
import canalizador from "../../assets/canalizador.jpg";

export function ProCard() {
  return (
    <div className="w-60 rounded-2xl border bg-card p-3.5 text-card-foreground shadow-xl">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground">
          CM
        </div>
        <div className="min-w-0">
          <p className="flex items-center gap-1 truncate text-sm font-bold">
            Carlos M.
            <ShieldCheck className="size-4 shrink-0 text-primary" />
          </p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="size-3.5 fill-amber text-amber" />
            <span className="font-semibold text-foreground">4.9</span> · 48 serviços
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-xl bg-muted px-3 py-2 text-xs">
        <span className="font-medium text-muted-foreground">Canalização</span>
        <span className="rounded-full bg-amber/10 px-2 py-0.5 font-semibold text-amber-hover">Verificado</span>
      </div>
    </div>
  );
}

export function TrackingScreen() {
  return (
    <figure className="mx-auto max-w-md overflow-hidden rounded-lg border bg-card shadow-soft">
      <img src={canalizador} alt="Canalizador a resolver uma fuga de água" className="aspect-[4/3] w-full object-cover" loading="lazy" />
      <figcaption className="p-5">
        <p className="flex items-center gap-2 text-xs font-semibold text-primary"><Wrench className="size-4" /> EXEMPLO DE ACOMPANHAMENTO</p>
        <p className="mt-2 text-xl font-bold">Da chamada ao problema resolvido.</p>
        <ol className="tracking-stages mt-5 grid grid-cols-3 gap-2 text-xs">
          {["Combinado", "A caminho", "TáFeito!"].map((stage, index) => <li key={stage} className={`tracking-stage stage-${index} border-t-2 border-primary pt-3`}><CheckCircle2 className="mb-2 size-5 text-primary" /><span className="font-semibold">{stage}</span></li>)}
        </ol>
      </figcaption>
    </figure>
  );
}

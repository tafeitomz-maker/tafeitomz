import { Check } from "lucide-react";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 font-extrabold tracking-tight text-xl ${light ? "text-primary-foreground" : "text-foreground"}`}>
      <span
        className={`flex size-8 items-center justify-center rounded-xl ${
          light ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground"
        }`}
      >
        <Check className="size-5 stroke-[3]" />
      </span>
      <span>TáFeito</span>
    </span>
  );
}

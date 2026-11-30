import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { Button } from "../ui/button";
import { landingServices } from "./services";

export function ServiceShowcase({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((value) => (value + 1) % landingServices.length), 5500);
    return () => window.clearInterval(timer);
  }, [playing]);
  const service = landingServices[active];
  if (!service) return null;
  const move = (direction: number) => setActive((value) => (value + direction + landingServices.length) % landingServices.length);

  return (
    <section className="service-hero relative isolate overflow-hidden bg-hero-surface text-hero-foreground" aria-label="Serviços TáFeito">
      {landingServices.map((item, index) => (
        <img key={item.name} src={item.image} alt={index === active ? item.alt : ""} aria-hidden={index !== active} fetchPriority={index === 0 ? "high" : "auto"} className={`service-hero-photo absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${index === active ? "opacity-100" : "opacity-0"}`} />
      ))}
      <div className="service-hero-shade absolute inset-0" />
      <div className="relative mx-auto flex min-h-[560px] max-w-7xl flex-col justify-between gap-10 px-5 py-12 md:min-h-[580px] md:px-8 md:py-14">
        {children}
        <div className="flex flex-wrap items-end justify-between gap-5 border-t border-hero-foreground/30 pt-5">
          <div>
            <p className="text-xs font-semibold uppercase">Gente de cá. Trabalho bem feito.</p>
            <p className="mt-1 text-2xl font-bold" aria-live={playing ? "off" : "polite"}>{service.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="mr-2 min-w-12 text-sm tabular-nums">0{active + 1} / 08</span>
            <Button variant="ghost" size="icon" className="hero-control" aria-label="Serviço anterior" title="Serviço anterior" onClick={() => move(-1)}><ArrowLeft className="size-5" /></Button>
            <Button variant="ghost" size="icon" className="hero-control" aria-label={playing ? "Pausar fotografias" : "Continuar fotografias"} title={playing ? "Pausar fotografias" : "Continuar fotografias"} onClick={() => setPlaying(!playing)}>{playing ? <Pause className="size-4" /> : <Play className="size-4" />}</Button>
            <Button variant="ghost" size="icon" className="hero-control" aria-label="Próximo serviço" title="Próximo serviço" onClick={() => move(1)}><ArrowRight className="size-5" /></Button>
          </div>
        </div>
      </div>
    </section>
  );
}
import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import {
  ArrowRight,
  Pause,
  Play,
  MapPin,
  LockKeyhole,
  Check,
  Download,
  FileCheck,
  History,
  LifeBuoy,
  Menu,
  Navigation,
  Phone as PhoneIcon,
  ShieldCheck,
  Smartphone,
  Star,
  UserCheck,
  X,
} from "lucide-react";
import { Logo } from "./components/landing/Logo";
import { TrackingScreen } from "./components/landing/PhoneMockups";
import { ServiceShowcase } from "./components/landing/ServiceShowcase";
import { landingServices } from "./components/landing/services";
import { BillingSummary } from "./components/landing/Calculators";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./components/ui/accordion";
import { Button } from "./components/ui/button";
import { AuthenticatedPayload, WelcomeAccountRole, WelcomeAuthModal } from "./components/auth/WelcomeAuthModal";
import { restoreSession, setActiveMode } from "./lib/api";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { ClientPortal } from "./components/client/ClientPortal";
import { ClientTabId, RequestStepId } from "./components/client/types";
import { CompanyPortal } from "./components/company/CompanyPortal";
import { CompanyAccountProfile } from "./components/company/types";
import { ProPortal } from "./components/pro/ProPortal";
import { ProTabId } from "./components/pro/types";
import eletricistaImg from "./assets/eletricista.jpg";
import limpezaImg from "./assets/limpeza.jpg";
import canalizadorImg from "./assets/canalizador.jpg";
import jardineiroImg from "./assets/jardineiro.jpg";
import tecnicoImg from "./assets/tecnico.jpg";
import mudancasImg from "./assets/mudancas.jpg";

type EntryTarget = "client" | "empresa" | "pro-portal";

const EntryContext = createContext<(target: EntryTarget) => void>(() => {});

function Link({
  to,
  roleHint = "client",
  className,
  children,
}: {
  to: string;
  roleHint?: EntryTarget;
  className?: string;
  children: ReactNode;
}) {
  const handleEntry = useContext(EntryContext);
  if (to === "/welcome") {
    return (
      <a
        href={roleHint === "empresa" ? "#empresa" : "#welcome"}
        className={className}
        onClick={(e) => {
          e.preventDefault();
          handleEntry(roleHint);
        }}
      >
        {children}
      </a>
    );
  }
  return (
    <a
      href="#"
      className={className}
      onClick={(e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    >
      {children}
    </a>
  );
}

const nav = [
  ["Serviços", "#servicos"],
  ["Como funciona", "#como-funciona"],
  ["Para profissionais", "#profissionais"],
  ["Segurança", "#seguranca"],
  ["FAQ", "#faq"],
  ["Ajuda", "#ajuda"],
] as const;

const btn = "inline-flex h-12 items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold transition-colors";
const eyebrow = "inline-flex items-center gap-2 text-sm font-semibold text-primary before:size-1.5 before:rounded-full before:bg-primary";
const h2 = "text-3xl font-extrabold md:text-5xl";

function getProTabFromPath(pathname: string): ProTabId | null {
  if (!pathname.startsWith("/profissional")) return null;
  const segment = pathname.replace("/profissional", "").replace(/^\//, "");
  if (segment === "inicio" || segment === "trabalhos" || segment === "carteira" || segment === "historico" || segment === "perfil") {
    return segment;
  }
  return "perfil";
}

function getClientRouteFromPath(pathname: string): { tab: ClientTabId; step: RequestStepId | null } | null {
  if (pathname === "/home") return { tab: "home", step: null };
  if (pathname === "/pedidos") return { tab: "pedidos", step: null };
  if (pathname === "/mensagens") return { tab: "mensagens", step: null };
  if (pathname === "/perfil") return { tab: "perfil", step: null };
  if (pathname.startsWith("/request/")) {
    const step = pathname.replace("/request/", "") as RequestStepId;
    if (step === "category" || step === "details" || step === "location" || step === "price") {
      return { tab: "home", step };
    }
  }
  return null;
}

export default function App() {
  const [authSessions, setAuthSessions] = useState<{
    client: AuthenticatedPayload | null;
    pro: AuthenticatedPayload | null;
    empresa: CompanyAccountProfile | null;
  }>({
    client: null,
    pro: null,
    empresa: null,
  });

  const [activePortal, setActivePortal] = useState<"landing" | "client" | "pro" | "empresa">("landing");
  const [proInitialTab, setProInitialTab] = useState<ProTabId>("perfil");
  const [clientState, setClientState] = useState<{ tab: ClientTabId; step: RequestStepId | null }>({
    tab: "home",
    step: null,
  });
  const [hasBothModes, setHasBothModes] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [welcomeRole, setWelcomeRole] = useState<WelcomeAccountRole>("client");

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname;
      const proTab = getProTabFromPath(path);
      const clientRoute = getClientRouteFromPath(path);
      if (proTab && authSessions.pro) {
        setProInitialTab(proTab);
        setActivePortal("pro");
      } else if (clientRoute && (authSessions.client || hasBothModes)) {
        setClientState(clientRoute);
        setActivePortal("client");
      } else if (path === "/empresa" && authSessions.empresa) {
        setActivePortal("empresa");
      } else {
        setActivePortal("landing");
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [authSessions, hasBothModes]);

  // Restaura a sessão real do Supabase (se o utilizador já tinha entrado) e abre a rota certa.
  useEffect(() => {
    let cancelled = false;
    restoreSession().then((payload) => {
      if (cancelled || !payload) return;
      applySession(payload);
      const path = window.location.pathname;
      if (payload.role === "pro") {
        const proTab = getProTabFromPath(path);
        if (proTab) {
          setProInitialTab(proTab);
          setActivePortal("pro");
        }
      } else if (payload.role === "client") {
        const clientRoute = getClientRouteFromPath(path);
        if (clientRoute) {
          setClientState(clientRoute);
          setActivePortal("client");
        }
      } else if (path === "/empresa") {
        setActivePortal("empresa");
      }
    });
    if (!isSupabaseConfigured) return () => {};
    const { data } = supabase.auth.onAuthStateChange((event) => {
      // Sessão terminada noutro separador ou token revogado
      if (event === "SIGNED_OUT") setAuthSessions({ client: null, pro: null, empresa: null });
    });
    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, []);

  // Só existe uma sessão real de cada vez: o perfil devolvido pelo servidor define a área.
  const applySession = (payload: AuthenticatedPayload) => {
    if (payload.role === "empresa") {
      const companyProfile: CompanyAccountProfile = {
        userId: payload.userId,
        contactName: payload.name,
        companyName: payload.companyName || payload.name,
        phone: payload.phone,
        email: payload.email,
        province: payload.province ?? "Maputo Cidade (Sul)",
      };
      setAuthSessions({ client: null, pro: null, empresa: companyProfile });
    } else if (payload.role === "pro") {
      setAuthSessions({ client: null, pro: payload, empresa: null });
    } else {
      setAuthSessions({ client: payload, pro: null, empresa: null });
    }
  };

  const handleEntry = (target: EntryTarget) => {
    if (target === "pro-portal") {
      if (authSessions.pro) {
        setHasBothModes(false);
        setProInitialTab("perfil");
        setActivePortal("pro");
        window.scrollTo({ top: 0 });
      } else {
        setWelcomeRole("pro");
        setWelcomeOpen(true);
      }
      return;
    }

    if (target === "client") {
      if (authSessions.client) {
        setHasBothModes(false);
        setClientState({ tab: "home", step: null });
        setActivePortal("client");
        window.scrollTo({ top: 0 });
      } else {
        setWelcomeRole("client");
        setWelcomeOpen(true);
      }
      return;
    }

    // Perfil 3: Empresa
    if (authSessions.empresa) {
      setActivePortal("empresa");
      window.history.pushState({}, "", "/empresa");
      window.scrollTo({ top: 0 });
    } else {
      setWelcomeRole("empresa");
      setWelcomeOpen(true);
    }
  };

  const handleAuthenticated = (payload: AuthenticatedPayload) => {
    setWelcomeOpen(false);
    applySession(payload);
    if (payload.role === "client") {
      setHasBothModes(false);
      setClientState({ tab: "home", step: null });
      setActivePortal("client");
      window.scrollTo({ top: 0 });
      return;
    }
    if (payload.role === "pro") {
      setHasBothModes(false);
      setProInitialTab("perfil");
      setActivePortal("pro");
      window.scrollTo({ top: 0 });
      return;
    }
    // empresa
    setActivePortal("empresa");
    window.history.pushState({}, "", "/empresa");
    window.scrollTo({ top: 0 });
  };

  if (activePortal === "client") {
    const activeClientUser = authSessions.client ?? (hasBothModes ? authSessions.pro : null);
    return (
      <ClientPortal
        initialTab={clientState.tab}
        initialRequestStep={clientState.step}
        initialUser={
          activeClientUser
            ? {
                name: activeClientUser.name,
                phone: activeClientUser.phone,
                email: activeClientUser.email,
              }
            : undefined
        }
        hasBothModes={hasBothModes}
        onReturnToProMode={() => {
          void setActiveMode("pro").catch(() => {});
          setProInitialTab("perfil");
          setActivePortal("pro");
          window.scrollTo({ top: 0 });
        }}
        onSessionCleared={() => {
          setAuthSessions((prev) => ({ ...prev, client: null }));
          setHasBothModes(false);
        }}
        onRequestReauth={() => {
          setAuthSessions((prev) => ({ ...prev, client: null }));
          setHasBothModes(false);
          setActivePortal("landing");
          window.history.pushState({}, "", "/");
          setWelcomeRole("client");
          setWelcomeOpen(true);
        }}
        onExitToSite={() => {
          setActivePortal("landing");
          setHasBothModes(false);
          window.history.pushState({}, "", "/");
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  if (activePortal === "pro") {
    return (
      <ProPortal
        initialTab={proInitialTab}
        initialUser={
          authSessions.pro
            ? {
                name: authSessions.pro.name,
                phone: authSessions.pro.phone,
                email: authSessions.pro.email,
              }
            : undefined
        }
        onSwitchToClientMode={() => {
          void setActiveMode("client").catch(() => {});
          setHasBothModes(true);
          setClientState({ tab: "home", step: null });
          setActivePortal("client");
          window.scrollTo({ top: 0 });
        }}
        onSessionCleared={() => {
          setAuthSessions((prev) => ({ ...prev, pro: null }));
          setHasBothModes(false);
        }}
        onRequestReauth={() => {
          setAuthSessions((prev) => ({ ...prev, pro: null }));
          setHasBothModes(false);
          setActivePortal("landing");
          window.history.pushState({}, "", "/");
          setWelcomeRole("pro");
          setWelcomeOpen(true);
        }}
        onExitToSite={() => {
          setActivePortal("landing");
          setHasBothModes(false);
          window.history.pushState({}, "", "/");
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  if (activePortal === "empresa" && authSessions.empresa) {
    return (
      <CompanyPortal
        account={authSessions.empresa}
        onUpdateAccount={(updater) =>
          setAuthSessions((prev) => ({
            ...prev,
            empresa: prev.empresa ? updater(prev.empresa) : prev.empresa,
          }))
        }
        onSwitchToClientPortal={() => {
          setActivePortal("landing");
          handleEntry("client");
        }}
        onSwitchToProPortal={() => {
          setActivePortal("landing");
          handleEntry("pro-portal");
        }}
        onLogout={() => {
          setAuthSessions((prev) => ({ ...prev, empresa: null }));
          setActivePortal("landing");
          window.history.pushState({}, "", "/");
          window.scrollTo({ top: 0 });
        }}
        onExitToSite={() => {
          setActivePortal("landing");
          window.history.pushState({}, "", "/");
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  return (
    <EntryContext.Provider value={handleEntry}>
      <div className="bg-background font-sans text-foreground">
        <a href="#conteudo" className="sr-only focus:not-sr-only">
          Saltar para o conteúdo
        </a>
        <Header />
        <main id="conteudo">
          <Hero />
          <WebApp />
          <Comparison />
          <Steps />
          <People />
          <Price />
          <Tracking />
          <Safety />
          <Privacy />
          <Services />
          <Pros />
          <Payments />
          <Launch />
          <FinalCta />
          <Faq />
        </main>
        <Footer />
        <WelcomeAuthModal
          open={welcomeOpen}
          initialRole={welcomeRole}
          onClose={() => setWelcomeOpen(false)}
          onAuthenticated={handleAuthenticated}
        />
      </div>
    </EntryContext.Provider>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 shadow-soft backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 py-3">
        <Link to="/">
          <Logo />
        </Link>
        <nav className="hidden gap-7 text-sm font-medium text-muted-foreground lg:flex">
          {nav.map(([l, h]) => (
            <a key={h} href={h} className="hover:text-foreground">
              {l}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <Button asChild size="lg" className="h-11">
              <Link to="/welcome" roleHint="client">
                Pedir um serviço
              </Link>
            </Button>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav className="grid gap-1 border-t bg-background px-5 py-3 lg:hidden">
          {nav.map(([l, h]) => (
            <a key={h} href={h} onClick={() => setOpen(false)} className="rounded-lg px-2 py-2.5 font-medium hover:bg-muted">
              {l}
            </a>
          ))}
          <Button asChild size="lg" className="mt-2">
            <Link to="/welcome" roleHint="client">
              Pedir um serviço
            </Link>
          </Button>
        </nav>
      )}
    </header>
  );
}

function Checks({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted-foreground">
      {items.map((i) => (
        <li key={i} className="flex items-center gap-2">
          <Check className="size-4 text-primary" />
          {i}
        </li>
      ))}
    </ul>
  );
}

function Hero() {
  return (
    <ServiceShowcase>
      <div className="max-w-xl">
        <span className="inline-flex items-center gap-2 text-sm font-semibold"><MapPin className="size-4 text-amber" /><span aria-hidden="true" className="text-base leading-none">🇲🇿</span> Serviços em todo Moçambique</span>
        <h1 className="mt-5 text-6xl font-extrabold leading-tight md:text-8xl">TáFeito.</h1>
        <p className="mt-2 text-2xl font-bold md:text-3xl">Há um biscate por resolver?</p>
        <p className="mt-5 max-w-md text-base leading-relaxed text-hero-foreground/90 md:text-lg">Da torneira a pingar ao quintal por arranjar: encontre quem sabe fazer, aqui no seu bairro. Você combina. Nós juntamos as pessoas.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild size="lg" className="h-12 bg-amber text-foreground hover:bg-amber-hover"><Link to="/welcome" roleHint="client">Vamos resolver <ArrowRight className="size-4" /></Link></Button>
          <Button asChild size="lg" variant="outline" className="h-12"><Link to="/welcome" roleHint="pro-portal">Quero fazer biscates</Link></Button>
          <Button asChild variant="ghost" className="hero-control h-12"><Link to="/welcome" roleHint="empresa">Sou empresa</Link></Button>
        </div>
        <p className="mt-5 flex items-center gap-2 text-sm"><ShieldCheck className="size-4 text-amber" /> Gente de confiança. Preço combinado consigo.</p>
      </div>
    </ServiceShowcase>
  );
}

function WebApp() {
  const items = [
    [Smartphone, "Zero downloads", "Funciona direto no navegador, no telemóvel ou no computador."],
    [Download, "Atalho no ecrã", "Toque em «Instalar» e o TáFeito fica à mão, como qualquer app."],
    [UserCheck, "Uma só conta", "Na futura app Android, entra com o mesmo número de sempre."],
  ] as const;
  return (
    <section className="bg-muted/60 py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-2">
        <img
          src={tecnicoImg}
          alt="Técnico explica a reparação de um portátil a uma cliente"
          width={1024}
          height={768}
          loading="lazy"
          className="aspect-[4/3] w-full rounded-3xl object-cover shadow-elevated"
        />
        <div>
          <span className={eyebrow}>Disponível agora</span>
          <h2 className={`${h2} mt-3`}>No seu telemóvel. Sem complicar.</h2>
          <p className="mt-3 text-muted-foreground">Não precisa de baixar nada. Abra o TáFeito, conte o que se passa e vamos a isso.</p>
          <ul className="mt-6 space-y-4">
            {items.map(([I, t, d]) => (
              <li key={t} className="flex gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <I className="size-5" />
                </span>
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="text-sm text-muted-foreground">{d}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="default" className="h-12 px-6">
              <Link to="/welcome" roleHint="client">
                Abrir o TáFeito
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 px-6">
              <Link to="/welcome" roleHint="pro-portal">
                Quero ser profissional
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Comparison() {
  const without = ["Procurar contactos", "Telefonar a vários", "Perguntar o preço", "Negociar", "Esperar sem saber", "Voltar a ligar"];
  const withUs = ["Descrever o serviço", "Publicar gratuitamente", "Receber contactos", "Comparar orçamentos", "Escolher e combinar", "Pagar ao profissional"];
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <h2 className={`${h2} max-w-3xl`}>Chega de perguntar no grupo: “Alguém conhece um bom técnico?”</h2>
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border bg-card p-8 shadow-soft">
          <h3 className="text-lg font-bold text-muted-foreground">Sem o TáFeito</h3>
          <ol className="mt-5 space-y-3">
            {without.map((s, i) => (
              <li key={s} className="flex items-center gap-3 text-muted-foreground">
                <span className="flex size-7 items-center justify-center rounded-full bg-muted text-xs font-bold">{i + 1}</span>
                <span className="line-through decoration-muted-foreground/40">{s}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-3xl bg-primary p-8 text-primary-foreground">
          <h3 className="flex items-center gap-2 text-lg font-bold">
            <Logo light />
          </h3>
          <ol className="mt-5 space-y-3">
            {withUs.map((s, i) => (
              <li key={s} className="flex items-center gap-3 font-medium">
                <span className="flex size-7 items-center justify-center rounded-full bg-primary-foreground/20 text-xs font-bold">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Steps() {
  const steps = [
    ["Descreva", "O quê, quando e em que bairro — em menos de um minuto."],
    ["Publique", "O pedido chega, sem custo, aos profissionais mais próximos."],
    ["Receba contactos", "Os profissionais interessados usam moedas para desbloquear o contacto e apresentar um orçamento."],
    ["Decida", "Compare propostas e combine diretamente o preço e a visita."],
    ["Resolvido", "Pague ao profissional e deixe a sua avaliação."],
  ];
  return (
    <section id="como-funciona" className="scroll-mt-20 bg-foreground py-24 text-background">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className={h2}>Do “preciso de ajuda” ao “já está”.</h2>
        <p className="mt-3 opacity-70">Publicar não custa nada — e o preço final é sempre decidido entre si e o profissional.</p>
        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map(([t, d], i) => (
            <li key={t} className="rounded-2xl border border-background/15 p-5">
              <span className="text-sm font-bold text-amber">0{i + 1}</span>
              <h3 className="mt-3 text-lg font-bold">{t}</h3>
              <p className="mt-1 text-sm opacity-70">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function People() {
  const cards = [
    [eletricistaImg, "Eletricidade sem riscos", "Eletricista a instalar uma tomada numa casa"],
    [limpezaImg, "Casa limpa, sem makas", "Profissional de limpeza a limpar uma bancada de cozinha"],
    [canalizadorImg, "Fugas resolvidas à primeira", "Canalizador a reparar o sifão de um lavatório"],
  ] as const;
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <h2 className={h2}>Mãos de cá. Serviço bem feito.</h2>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Cada perfil tem documento confirmado e notas deixadas por clientes reais.
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {cards.map(([src, cap, alt]) => (
          <figure key={cap} className="group relative overflow-hidden rounded-3xl shadow-soft">
            <img src={src} alt={alt} width={768} height={1024} loading="lazy" className="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <figcaption className="absolute inset-x-3 bottom-3 rounded-xl bg-card/95 px-4 py-3 text-sm font-semibold">{cap}</figcaption>
          </figure>
        ))}
      </div>
          </section>
  );
}

function Price() {
  return (
    <section className="bg-muted/60 py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-2">
        <div>
          <span className={eyebrow}>Sem surpresas na conta</span>
          <h2 className={`${h2} mt-3`}>Primeiro combina. Depois, TáFeito.</h2>
          <p className="mt-4 text-muted-foreground">Nada de aceitar às cegas, boss. Conte o que precisa, ouça as propostas e acerte os detalhes antes de começar.</p>
          <ul className="mt-6 space-y-4 text-sm">
            {["Publicar o pedido não custa nada.", "Compare o valor, os materiais e a deslocação.", "Combine o pagamento: dinheiro ou M-Pesa, diretamente com o profissional."].map((text) => <li key={text} className="flex gap-3"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{text}</li>)}
          </ul>
          <Button asChild className="mt-8 h-12" size="lg"><Link to="/welcome" roleHint="client">Vamos pedir propostas <ArrowRight className="size-4" /></Link></Button>
        </div>
        <figure className="relative overflow-hidden rounded-lg">
          <img src={tecnicoImg} alt="Profissional e cliente a conversar sobre uma reparação" className="aspect-[4/3] w-full object-cover" loading="lazy" />
          <figcaption className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-lg bg-card/95 p-4 shadow-soft"><span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-primary"><Check className="size-5" /></span><div><p className="font-bold">Tudo combinado, sem makas.</p><p className="text-xs text-muted-foreground">Serviço · materiais · dia · valor</p></div></figcaption>
        </figure>
      </div>
    </section>
  );
}

function Tracking() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 md:grid-cols-2">
      <div className="order-2 md:order-1">
        <TrackingScreen />
      </div>
      <div className="order-1 md:order-2">
        <h2 className={h2}>“Já estou a caminho, boss.” Agora sabe mesmo.</h2>
        <p className="mt-4 text-muted-foreground">
          Depois de combinar a visita, acompanhe a chegada do profissional. Menos chamadas de “estás onde?”, mais tempo para o seu dia.
        </p>
        <ul className="mt-6 space-y-3 text-sm">
          {[
            "Posição e hora de chegada em tempo real",
            "Nome, avaliação e selo de verificado de quem vem",
            "Aviso quando está perto e quando chega",
          ].map((t) => (
            <li key={t} className="flex gap-2">
              <Check className="size-4 text-primary" />
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Safety() {
  const items = [
    [ShieldCheck, "Identidade verificada", "A equipa TáFeito confirma o documento (BI, passaporte ou DIRE) antes de o profissional receber pedidos."],
    [PhoneIcon, "Telefone confirmado", "Cada conta confirma o número com um código enviado por SMS."],
    [FileCheck, "Serviços declarados", "Cada profissional indica os serviços que presta e só recebe pedidos dessas categorias."],
    [Star, "Avaliações reais", "Depois de cada serviço, cliente e profissional avaliam-se. A nota fica visível no perfil."],
    [History, "Histórico de serviços", "O número de serviços concluídos aparece antes de aceitar o profissional."],
    [LifeBuoy, "Suporte e disputas", "Se algo correr mal, abra uma disputa na app. A equipa analisa cada caso."],
  ] as const;
  return (
    <section id="seguranca" className="scroll-mt-20 bg-muted/60 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className={h2}>Pode entrar. A confiança vem primeiro.</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Antes de aceitar um profissional, vê o nome, a avaliação e quantos serviços já concluiu. E o TáFeito verifica cada um antes de o deixar receber pedidos.
        </p>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(([I, t, d]) => (
            <li key={t} className="rounded-2xl border bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated">
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <I className="size-5" />
              </span>
              <h3 className="mt-4 font-bold">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Privacy() {
  const [active, setActive] = useState(0);
  const [moving, setMoving] = useState(true);
  const steps = [
    [MapPin, "Só o bairro", "Ao publicar, mostra a zona aproximada. A morada certinha não fica à vista de todos."],
    [LockKeyhole, "Primeiro, conversa", "O profissional desbloqueia o seu contacto com moedas. A morada combina-se com quem escolher."],
    [Navigation, "Sabe quem vem", "Acompanhe a posição do profissional a caminho. A sua posição em tempo real continua privada."],
    [ShieldCheck, "Chegou? TáFeito.", "À chegada, a partilha termina. O percurso guardado é apagado ao fim de 30 dias."],
  ] as const;
  useEffect(() => {
    if (!moving || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((value) => (value + 1) % 4), 3200);
    return () => window.clearInterval(timer);
  }, [moving]);
  return (
    <section className={`privacy-section mx-auto max-w-6xl px-5 py-24 ${moving ? "" : "motion-paused"}`}>
      <div className="flex items-start justify-between gap-4">
        <div><span className={eyebrow}>A sua privacidade, primeiro</span><h2 className={`${h2} mt-3`}>A sua morada fica consigo.</h2></div>
        <Button size="icon" variant="outline" className="shrink-0" aria-label={moving ? "Pausar movimento" : "Continuar movimento"} title={moving ? "Pausar movimento" : "Continuar movimento"} onClick={() => setMoving(!moving)}>{moving ? <Pause className="size-4" /> : <Play className="size-4" />}</Button>
      </div>
      <p className="mt-4 max-w-2xl text-muted-foreground">O bairro basta para começar. O resto, você combina com a pessoa certa — sem espalhar a sua morada.</p>
      <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(([Icon, title, description], index) => (
          <li key={title} className={`privacy-step privacy-step-${index}`}>
            <Button variant="ghost" className={`privacy-tile h-full w-full flex-col items-start justify-start whitespace-normal rounded-lg border p-5 text-left ${active === index ? "border-primary bg-accent shadow-soft" : "bg-card"}`} aria-pressed={active === index} onClick={() => { setActive(index); setMoving(false); }}>
              <span className="flex w-full items-center justify-between"><Icon className="size-6 text-primary" /><span className="text-xs text-muted-foreground">0{index + 1}</span></span>
              <span className="mt-5 text-base font-bold">{title}</span>
              <span className="mt-2 text-sm font-normal leading-relaxed text-muted-foreground">{description}</span>
            </Button>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Services() {
  const [filter, setFilter] = useState("Todos");
  const visible = landingServices.filter((service) => filter === "Todos" || service.group === filter);
  return (
    <section id="servicos" className="scroll-mt-20 bg-muted/60 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <span className={eyebrow}>Do pequeno biscate ao grande arranjo</span>
        <h2 className={`${h2} mt-3 max-w-3xl`}>Tudo o que a sua casa precisa, num só sítio.</h2>
        <p className="mt-4 text-muted-foreground">Dentro de casa ou lá no quintal, há sempre alguém que sabe fazer. Escolha o serviço.</p>
        <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Filtrar serviços">
          {["Todos", "Dentro de casa", "Quintal e mudanças"].map((label) => <Button key={label} variant={filter === label ? "default" : "outline"} aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</Button>)}
        </div>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((service) => (
            <li key={service.name} className="service-item">
              <Link to="/welcome" roleHint="client" className="group block h-full overflow-hidden rounded-lg border bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated focus-visible:outline-2 focus-visible:outline-primary">
                <div className="relative overflow-hidden"><img src={service.image} alt={service.alt} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" /><span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-card/95 px-2 py-1 text-xs font-semibold"><span className="size-1.5 rounded-full bg-primary" />Disponível</span></div>
                <div className="p-5"><h3 className="text-lg font-bold">{service.name}</h3><p className="mt-2 min-h-12 text-sm text-muted-foreground">{service.description}</p><span className="mt-4 flex items-center justify-between border-t pt-3 text-sm font-semibold text-primary">Pedir serviço <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span></div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Pros() {
  return (
    <section id="profissionais" className="scroll-mt-20 bg-primary py-24 text-primary-foreground">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-2">
        <div>
          <h2 className={h2}>Sabe fazer? Há trabalho à sua espera.</h2>
          <p className="mt-4 opacity-90">Da canalização à pintura: mostre o seu jeito, encontre pedidos no bairro e faça o seu nome crescer.</p>
          <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            {[
              "Pedidos perto de si, quando está disponível",
              "Veja os detalhes e o custo em moedas antes de desbloquear",
              "Recebe do cliente o valor total do serviço",
              "Escolha os serviços, o raio e o horário",
              "Construa a sua reputação com avaliações",
              "Compre moedas em pacotes",
            ].map((t) => (
              <li key={t} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0" />
                {t}
              </li>
            ))}
          </ul>
          <Link to="/welcome" roleHint="pro-portal" className={`${btn} mt-8 bg-card text-foreground hover:bg-card/90`}>
            Quero ser profissional
          </Link>
        </div>
        <div className="relative">
          <img
            src={jardineiroImg}
            alt="Jardineiro consulta um novo pedido no telemóvel"
            width={768}
            height={1024}
            loading="lazy"
            className="aspect-[4/5] w-full rounded-3xl object-cover"
          />
          <div className="absolute inset-x-5 bottom-5 rounded-2xl bg-card p-4 text-card-foreground shadow-xl">
            <p className="text-xs font-semibold text-amber-hover">Mais um biscate no bairro</p>
            <p className="font-bold">Jardinagem · Novo pedido</p>
            <p className="text-xs text-muted-foreground">1,8 km · contacto bloqueado · acesso com moedas</p>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-20 grid max-w-6xl items-center gap-10 px-5 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Sem comissões. Paga só pelos contactos que escolhe.</h2>
          <p className="mt-3 opacity-90">
            Compre moedas em pacotes e use-as para desbloquear o contacto dos clientes que quer atender. O custo de cada contacto aparece antes de desbloquear.
          </p>
          <p className="mt-3 text-sm opacity-80">
            Não há comissão sobre o valor do serviço. As moedas pagam o acesso ao contacto, mesmo que não haja contratação; o orçamento e o pagamento são combinados diretamente com o cliente.
          </p>
        </div>
        <div className="text-foreground">
          <BillingSummary />
        </div>
      </div>
    </section>
  );
}

function Payments() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24">
      <h2 className={h2}>Pagamentos à moçambicana.</h2>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border bg-card p-8 shadow-soft">
          <p className="text-2xl font-extrabold text-destructive">M-Pesa</p>
          <p className="mt-2 text-muted-foreground">
            Cliente paga diretamente ao profissional. A compra de pacotes de moedas por M-Pesa ainda não está disponível.
          </p>
        </div>
        <div className="rounded-3xl border bg-card p-8 shadow-soft">
          <p className="text-2xl font-extrabold text-primary">Dinheiro</p>
          <p className="mt-2 text-muted-foreground">Cliente paga ao profissional no fim do serviço.</p>
        </div>
      </div>
    </section>
  );
}

function Launch() {
  const [role, setRole] = useState<"cliente" | "pro">("cliente");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState(false);
  const [done, setDone] = useState(false);
  const field = "h-11 w-full rounded-lg border bg-card px-3 text-sm";
  return (
    <section id="ajuda" className="scroll-mt-20 bg-muted/60 py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-2">
        <div>
          <span className={eyebrow}>Estamos a selecionar os primeiros profissionais de Maputo.</span>
          <h2 className={`${h2} mt-3`}>Maputo primeiro. Moçambique a seguir.</h2>
          <p className="mt-4 text-muted-foreground">
            O TáFeito já funciona na Web App. A app Android chega à Google Play em breve: deixe o seu contacto e avisamos quando estiver na loja ou na sua zona.
          </p>
          <figure className="relative mt-6 overflow-hidden rounded-lg">
            <img src={mudancasImg} alt="Profissionais de mudanças a transportar um sofá" className="aspect-[16/9] w-full object-cover" loading="lazy" />
            <figcaption className="absolute bottom-3 left-3 right-3 flex items-center gap-2 rounded-lg bg-card/95 px-4 py-3 text-sm"><MapPin className="size-4 shrink-0 text-primary" /><span><b>Maputo</b> · Gente do bairro, pronta para ajudar.</span></figcaption>
          </figure>
        </div>
        <form
          className="rounded-3xl border bg-card p-6 shadow-sm"
          onSubmit={(e) => {
            e.preventDefault();
            const ok = /^8[2-7]\d{7}$/.test(phone.replace(/\s/g, ""));
            setError(!ok);
            if (ok) setDone(true);
          }}
        >
          {done ? (
            <p className="py-10 text-center font-semibold">O registo de contactos ainda não está disponível. Nenhum contacto foi enviado.</p>
          ) : (
            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1 text-sm font-semibold">
                {([
                  ["cliente", "Quero contratar"],
                  ["pro", "Quero trabalhar"],
                ] as const).map(([v, l]) => (
                  <Button type="button" variant={role === v ? "secondary" : "ghost"} key={v} onClick={() => setRole(v)} aria-pressed={role === v}>
                    {l}
                  </Button>
                ))}
              </div>
              <label className="text-sm font-medium">
                Nome
                <input required className={`${field} mt-1.5`} />
              </label>
              <label className="text-sm font-medium">
                Telefone
                <div className="mt-1.5 flex gap-2">
                  <span className="flex h-11 items-center rounded-lg border bg-muted px-3 text-sm">+258</span>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="84 123 4567" className={field} />
                </div>
              </label>
              {error && <p className="text-xs text-destructive">Introduza um número de telemóvel válido (ex.: 84 123 4567).</p>}
              <label className="text-sm font-medium">
                Email (opcional)
                <input type="email" className={`${field} mt-1.5`} />
              </label>
              <Button className="h-12" type="submit">
                Avisem-me
              </Button>
              <p className="text-xs text-muted-foreground">Registo de contactos ainda não conectado. Nenhum dado será enviado.</p>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="px-5 py-24 text-center">
      <h2 className="text-5xl font-extrabold tracking-tighter md:text-7xl">Precisou?</h2>
      <p className="mt-3 text-xl text-muted-foreground">Do seu bairro, para a sua casa. TáFeito.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg" variant="default" className="h-12 px-6">
          <Link to="/welcome" roleHint="client">
            Pedir um serviço
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="h-12 px-6">
          <Link to="/welcome" roleHint="pro-portal">
            Ser profissional
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-12 px-6">
          <Link to="/welcome" roleHint="empresa">
            Sou Empresa
          </Link>
        </Button>
      </div>
    </section>
  );
}

const faqs: [string, string][] = [
  ["Desbloquear um contacto garante trabalho?", "Não. As moedas pagam o acesso ao contacto de um potencial cliente, não uma contratação garantida. O cliente decide com quem trabalhar e pode comparar propostas."],
  ["Quando são gastas as moedas?", "Ao desbloquear o contacto, antes de negociar com o cliente. Consultar os detalhes do pedido é gratuito; aceitar ou concluir o serviço não gera uma comissão."],
  ["O que é o TáFeito?", "Uma plataforma para publicar pedidos gratuitos de serviços em casa, receber orçamentos e escolher um profissional. Os profissionais usam moedas para desbloquear contactos de clientes interessados."],
  ["Onde está disponível?", "Em Maputo, já hoje, na Web App: funciona no telemóvel e no computador, sem instalar nada, e pode adicioná-la ao ecrã principal. A app Android chega à Google Play em breve."],
  ["Como encontro um profissional?", "Descreve o que precisa e publica o pedido gratuitamente. Os profissionais interessados consultam os detalhes, usam moedas para desbloquear o seu contacto e conversam consigo. Compare os orçamentos e escolha quem contratar."],
  ["Como sei quanto vou pagar?", "Cada profissional apresenta o seu orçamento. Combine diretamente o valor, os materiais, a deslocação e eventuais condições especiais antes de contratar."],
  ["Os profissionais são verificados?", "Sim. Cada profissional confirma o telefone por SMS e o documento de identificação é verificado pela equipa TáFeito antes de receber pedidos."],
  ["Como funciona o acompanhamento no mapa?", "Quando o profissional sai para o seu serviço, vê a posição dele no mapa e a hora prevista de chegada. A partilha termina quando ele chega."],
  ["Como pago?", "Paga diretamente ao profissional, em dinheiro ou M-Pesa, no fim do serviço."],
  ["E se o profissional não aparecer?", "Na app, toque em «O profissional não apareceu». Procuramos outro profissional para si e o caso é registado."],
  ["Como faço uma reclamação?", "Em cada serviço concluído pode abrir uma disputa, e há um canal de suporte na app. A equipa analisa cada caso."],
  ["Como posso ser profissional?", "Registe-se na app como profissional, escolha os serviços que presta e envie o seu documento. Depois de verificado, fica disponível para receber pedidos perto de si."],
  ["Quanto custa usar o TáFeito?", "O cliente publica pedidos gratuitamente. O profissional compra moedas em pacotes e usa-as para desbloquear contactos. Não há comissão sobre o serviço. O custo em moedas é mostrado antes de desbloquear; pacotes e preços em MT ainda estão por definir."],
];

function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 pb-24">
      <h2 className={h2}>Ficou alguma dúvida? Vamos conversar.</h2>
      <Accordion type="single" collapsible className="mt-8">
        {faqs.map(([q, a]) => (
          <AccordionItem key={q} value={q}>
            <AccordionTrigger className="text-left text-base font-semibold">{q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <div className="mt-10 text-center">
        <Button asChild size="lg" variant="default" className="h-12 px-6">
          <Link to="/welcome" roleHint="client">
            Pedir um serviço
          </Link>
        </Button>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t py-10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 text-sm text-muted-foreground">
        <Logo />
        <div className="space-y-1">
          <p className="font-bold text-foreground">TáFeito é Maningue Nice</p>
          <a href="mailto:tafeitomz@gmail.com" className="block hover:text-primary">tafeitomz@gmail.com</a>
          <p>
            <a href="tel:+258879251295" className="hover:text-primary">+258 879251295</a>
            <span aria-hidden="true">/</span>
            <a href="tel:+258852251295" className="hover:text-primary">852251295</a>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link to="/welcome" roleHint="empresa" className="font-semibold text-foreground hover:text-primary">
            Portal de Empresas &amp; Vagas
          </Link>
          <p>© {new Date().getFullYear()} TáFeito · Maputo, Moçambique</p>
        </div>
      </div>
    </footer>
  );
}

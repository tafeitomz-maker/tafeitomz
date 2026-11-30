import * as React from "react";
import { ChevronDown } from "lucide-react";

interface AccordionContextValue {
  openValue: string | null;
  toggle: (value: string) => void;
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null);
const ItemContext = React.createContext<{ value: string; isOpen: boolean } | null>(null);

export function Accordion({
  children,
  className = "",
  collapsible = true,
}: {
  type?: "single";
  collapsible?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const [openValue, setOpenValue] = React.useState<string | null>(null);

  const toggle = React.useCallback(
    (value: string) => {
      setOpenValue((prev) => {
        if (prev === value) {
          return collapsible ? null : prev;
        }
        return value;
      });
    },
    [collapsible],
  );

  return (
    <AccordionContext.Provider value={{ openValue, toggle }}>
      <div className={`divide-y border-y ${className}`}>{children}</div>
    </AccordionContext.Provider>
  );
}

export function AccordionItem({
  value,
  children,
  className = "",
}: {
  value: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ctx = React.useContext(AccordionContext);
  const isOpen = ctx?.openValue === value;

  return (
    <ItemContext.Provider value={{ value, isOpen }}>
      <div className={className}>{children}</div>
    </ItemContext.Provider>
  );
}

export function AccordionTrigger({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const acc = React.useContext(AccordionContext);
  const item = React.useContext(ItemContext);
  if (!acc || !item) return null;

  return (
    <button
      type="button"
      onClick={() => acc.toggle(item.value)}
      aria-expanded={item.isOpen}
      className={`flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-primary cursor-pointer ${className}`}
    >
      <span>{children}</span>
      <ChevronDown
        className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
          item.isOpen ? "rotate-180" : ""
        }`}
      />
    </button>
  );
}

export function AccordionContent({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const item = React.useContext(ItemContext);
  if (!item || !item.isOpen) return null;

  return <div className={`pb-4 text-sm leading-relaxed ${className}`}>{children}</div>;
}

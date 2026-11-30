import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "../ui/button";

interface DeleteAccountModalProps {
  open: boolean;
  onClose: () => void;
  /** Elimina a conta no servidor. Deve lançar erro com mensagem legível se falhar. */
  onConfirm: () => Promise<void>;
}

/** Confirmação de «Eliminar conta» (Clientes e Empresas). O Profissional usa a folha equivalente em ProPerfilTab. */
export function DeleteAccountModal({ open, onClose, onConfirm }: DeleteAccountModalProps) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const close = () => {
    if (busy) return;
    setText("");
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/55 p-4 backdrop-blur-xs sm:items-center"
      onClick={close}
    >
      <div
        className="w-full max-w-md space-y-4 rounded-3xl border bg-card p-6 text-card-foreground shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b pb-3">
          <h3 className="text-lg font-extrabold">Eliminar conta</h3>
          <Button type="button" variant="ghost" size="icon" onClick={close} aria-label="Fechar">
            <X className="size-4" />
          </Button>
        </div>
        <div className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-xs text-muted-foreground">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
          <p>
            Ao eliminar a sua conta, os dados pessoais, pedidos, mensagens, vagas e ficheiros são apagados (exceto
            registos financeiros exigidos por lei). Esta ação é permanente.
          </p>
        </div>
        <label className="block text-xs font-medium text-muted-foreground">
          Escreva <b className="text-foreground">ELIMINAR</b> para confirmar
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-lg border bg-card px-3 text-sm text-foreground"
          />
        </label>
        {error && <p className="text-xs font-medium text-destructive">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={close}>
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={busy || text.trim().toUpperCase() !== "ELIMINAR"}
            onClick={async () => {
              setBusy(true);
              setError(null);
              try {
                await onConfirm();
                setText("");
                onClose();
              } catch (err) {
                setError(err instanceof Error ? err.message : "Não foi possível eliminar a conta.");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "A eliminar…" : "Eliminar conta"}
          </Button>
        </div>
      </div>
    </div>
  );
}

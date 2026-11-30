import { useEffect, useState } from "react";
import { ArrowLeft, Briefcase, Building2, Eye, EyeOff, Home, X } from "lucide-react";
import { Logo } from "../landing/Logo";
import { Button } from "../ui/button";
import { LegalDocType, LegalModal } from "./LegalModals";
import {
  AuthenticatedPayload,
  confirmPhoneCode,
  normalizeMzPhone,
  requestPasswordReset,
  signInWithPassword,
  signUpWithPhone,
} from "../../lib/api";

export type WelcomeAccountRole = "client" | "pro" | "empresa";
export type WelcomeMode = "register" | "login";

export type { AuthenticatedPayload };

interface WelcomeAuthModalProps {
  open: boolean;
  initialRole: WelcomeAccountRole;
  onClose: () => void;
  onAuthenticated: (payload: AuthenticatedPayload) => void;
}

export function WelcomeAuthModal({ open, initialRole, onClose, onAuthenticated }: WelcomeAuthModalProps) {
  const [mode, setMode] = useState<WelcomeMode>("login");
  const [accountType, setAccountType] = useState<WelcomeAccountRole>(initialRole);

  // Register state
  const [companyName, setCompanyName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [smsStep, setSmsStep] = useState(false);
  const [smsCode, setSmsCode] = useState("");
  const [busy, setBusy] = useState(false);

  // Login state
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotIdentifier, setForgotIdentifier] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  // Legal doc modal
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);

  useEffect(() => {
    if (open) {
      setAccountType(initialRole);
      setMode("login");
      setRegisterError(null);
      setLoginError(null);
      setSmsStep(false);
      setSmsCode("");
      setForgotMode(false);
      setForgotSent(false);
    }
  }, [open, initialRole]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !legalDoc) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, legalDoc, onClose]);

  if (!open) return null;

  const inputCls =
    "h-11 w-full rounded-lg border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary";

  const roleBadgeLabel =
    accountType === "client"
      ? "Perfil 1 · Cliente"
      : accountType === "pro"
        ? "Perfil 2 · Profissional"
        : "Perfil 3 · Empresa (Portal de Empresas & Vagas)";

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError(null);

    if (accountType === "empresa" && !companyName.trim()) {
      setRegisterError("Introduza o nome da empresa.");
      return;
    }

    if (!firstName.trim() || !lastName.trim()) {
      setRegisterError("Introduza o seu nome e apelido.");
      return;
    }

    if (!normalizeMzPhone(phone)) {
      setRegisterError("Introduza um número de telemóvel válido de Moçambique (ex.: 84 123 4567).");
      return;
    }

    if (password.length < 8 || /\s/.test(password)) {
      setRegisterError("A palavra-passe deve ter no mínimo 8 caracteres, sem espaços.");
      return;
    }

    if (password !== confirmPassword) {
      setRegisterError("As palavras-passe não coincidem.");
      return;
    }

    if (!acceptedTerms) {
      setRegisterError("Deve ler e aceitar os Termos e Condições.");
      return;
    }

    if (!acceptedPrivacy) {
      setRegisterError("Deve confirmar que leu a Política de Privacidade.");
      return;
    }

    setBusy(true);
    try {
      const { payload } = await signUpWithPhone({
        role: accountType,
        firstName,
        lastName,
        phone,
        password,
        email,
        companyName,
      });
      if (payload) {
        onAuthenticated(payload); // projeto sem confirmação por SMS
      } else {
        setSmsStep(true); // SMS enviado pelo Supabase
      }
    } catch (err) {
      setRegisterError(err instanceof Error ? err.message : "Não foi possível criar a conta.");
    } finally {
      setBusy(false);
    }
  };

  const handleSmsVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError(null);
    if (!/^\d{4,8}$/.test(smsCode.trim())) {
      setRegisterError("Introduza o código SMS enviado para +258 " + phone + ".");
      return;
    }
    setBusy(true);
    try {
      onAuthenticated(await confirmPhoneCode(phone, smsCode, email));
    } catch (err) {
      setRegisterError(err instanceof Error ? err.message : "Não foi possível confirmar o código.");
    } finally {
      setBusy(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!loginIdentifier.trim()) {
      setLoginError("Introduza o seu telemóvel ou email.");
      return;
    }
    if (!loginPassword) {
      setLoginError("Introduza a sua palavra-passe.");
      return;
    }
    setBusy(true);
    try {
      onAuthenticated(await signInWithPassword(loginIdentifier, loginPassword, accountType));
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Não foi possível entrar.");
    } finally {
      setBusy(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!forgotIdentifier.trim()) {
      setLoginError("Introduza o seu telemóvel ou email.");
      return;
    }
    setBusy(true);
    try {
      await requestPasswordReset(forgotIdentifier);
      setForgotSent(true);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Não foi possível enviar as instruções.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-foreground/55 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label={mode === "register" ? "Criar conta" : "Entrar"}
        onClick={onClose}
      >
        <div
          className="relative my-auto w-full max-w-lg overflow-hidden rounded-3xl border bg-card p-6 text-card-foreground shadow-2xl sm:p-8"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Logo />
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-primary">
                {roleBadgeLabel}
              </span>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Fechar">
              <X className="size-5" />
            </Button>
          </div>

          {smsStep ? (
            <form onSubmit={handleSmsVerify} className="mt-6 space-y-4">
              <button
                type="button"
                onClick={() => {
                  setSmsStep(false);
                  setRegisterError(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <ArrowLeft className="size-3.5" /> Alterar dados
              </button>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">Confirmar telemóvel</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Enviamos um código SMS para confirmar o número <span className="font-semibold text-foreground">+258 {phone}</span>.
                </p>
              </div>

              <label className="block text-sm font-medium">
                Código SMS
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={smsCode}
                  onChange={(e) => setSmsCode(e.target.value)}
                  placeholder="000000"
                  className={`${inputCls} mt-1.5 text-center tracking-[0.3em] font-bold`}
                  autoFocus
                />
              </label>

              {registerError && <p className="text-xs font-medium text-destructive">{registerError}</p>}

              <Button type="submit" className="h-12 w-full" disabled={busy}>
                Confirmar e continuar
              </Button>
            </form>
          ) : mode === "register" ? (
            <div className="mt-5">
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1 text-sm font-semibold">
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className="rounded-lg bg-card py-2 text-foreground shadow-xs cursor-pointer"
                >
                  Criar conta
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setLoginError(null);
                  }}
                  className="rounded-lg py-2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Entrar
                </button>
              </div>

              <div className="mt-5">
                <h2 className="text-2xl font-extrabold tracking-tight">
                  {accountType === "empresa" ? "Criar conta de Empresa" : "Criar conta"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">Leva menos de um minuto</p>
              </div>

              {/* Cartão exclusivo do perfil selecionado */}
              <div className="mt-4">
                {accountType === "client" && (
                  <div className="flex items-center gap-3 rounded-2xl border border-primary bg-accent/50 p-3.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                      <Home className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-foreground">Preciso de serviços</p>
                      <p className="text-xs text-muted-foreground">Peça ajuda em minutos</p>
                    </div>
                  </div>
                )}

                {accountType === "pro" && (
                  <div className="flex items-center gap-3 rounded-2xl border border-primary bg-accent/50 p-3.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                      <Briefcase className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-foreground">Quero trabalhar</p>
                      <p className="text-xs text-muted-foreground">Receba pedidos perto de si</p>
                    </div>
                  </div>
                )}

                {accountType === "empresa" && (
                  <div className="flex items-center gap-3 rounded-2xl border border-primary bg-accent p-3.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                      <Building2 className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-foreground">Portal de Empresas &amp; Vagas</p>
                      <p className="text-xs text-muted-foreground">Publique oportunidades e gira candidaturas em Moçambique</p>
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-3.5">
                {accountType === "empresa" && (
                  <label className="block text-sm font-medium">
                    Nome da empresa
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Construções Maputo Lda"
                      className={`${inputCls} mt-1.5`}
                    />
                  </label>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <label className="text-sm font-medium">
                    Nome
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className={`${inputCls} mt-1.5`}
                    />
                  </label>
                  <label className="text-sm font-medium">
                    Apelido
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className={`${inputCls} mt-1.5`}
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium">
                    Telemóvel
                    <div className="mt-1.5 flex gap-2">
                      <span className="flex h-11 items-center rounded-lg border bg-muted px-3 text-sm font-medium">
                        +258
                      </span>
                      <input
                        type="tel"
                        inputMode="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="84 123 4567"
                        className={inputCls}
                      />
                    </div>
                  </label>
                  <p className="mt-1 text-xs text-muted-foreground">Enviamos um código SMS para confirmar.</p>
                </div>

                <label className="block text-sm font-medium">
                  Email (opcional)
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`${inputCls} mt-1.5`}
                  />
                </label>

                <div>
                  <label className="block text-sm font-medium">
                    Palavra-passe
                    <div className="relative mt-1.5">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={`${inputCls} pr-20`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute inset-y-0 right-2.5 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                        {showPassword ? "Ocultar" : "Mostrar"}
                      </button>
                    </div>
                  </label>
                  <p className="mt-1 text-xs text-muted-foreground">Mínimo de 8 caracteres, sem espaços.</p>
                </div>

                <label className="block text-sm font-medium">
                  Confirmar palavra-passe
                  <div className="relative mt-1.5">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`${inputCls} pr-20`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      className="absolute inset-y-0 right-2.5 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                      {showConfirmPassword ? "Ocultar" : "Mostrar"}
                    </button>
                  </div>
                </label>

                <div className="space-y-2 pt-1 text-xs text-muted-foreground">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 size-4 rounded border accent-primary"
                    />
                    <span>
                      Li e aceito os Termos e Condições{" "}
                      <button
                        type="button"
                        onClick={() => setLegalDoc("terms")}
                        className="font-semibold text-primary hover:underline cursor-pointer"
                      >
                        (ler)
                      </button>
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptedPrivacy}
                      onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                      className="mt-0.5 size-4 rounded border accent-primary"
                    />
                    <span>
                      Li a Política de Privacidade{" "}
                      <button
                        type="button"
                        onClick={() => setLegalDoc("privacy")}
                        className="font-semibold text-primary hover:underline cursor-pointer"
                      >
                        (ler)
                      </button>
                      .
                    </span>
                  </label>
                </div>

                {registerError && <p className="text-xs font-medium text-destructive">{registerError}</p>}

                <Button type="submit" className="h-12 w-full" disabled={busy}>
                  Criar conta
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  Já tem conta?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setRegisterError(null);
                    }}
                    className="font-semibold text-primary hover:underline cursor-pointer"
                  >
                    Entrar
                  </button>
                </p>
              </form>
            </div>
          ) : (
            <div className="mt-5">
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1 text-sm font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setLoginError(null);
                  }}
                  className="rounded-lg py-2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Criar conta
                </button>
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="rounded-lg bg-card py-2 text-foreground shadow-xs cursor-pointer"
                >
                  Entrar
                </button>
              </div>

              {forgotMode ? (
                <form onSubmit={handleForgotSubmit} className="mt-5 space-y-4">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(false);
                      setForgotSent(false);
                      setLoginError(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <ArrowLeft className="size-3.5" /> Voltar a Entrar
                  </button>
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-tight">Recuperar palavra-passe</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Introduza o seu telemóvel ou email para receber instruções.
                    </p>
                  </div>
                  {forgotSent ? (
                    <div className="rounded-2xl bg-accent/60 p-4 text-sm font-medium text-accent-foreground">
                      Enviámos instruções de recuperação para {forgotIdentifier}.
                    </div>
                  ) : (
                    <>
                      <label className="block text-sm font-medium">
                        Telemóvel ou email
                        <input
                          type="text"
                          required
                          value={forgotIdentifier}
                          onChange={(e) => setForgotIdentifier(e.target.value)}
                          className={`${inputCls} mt-1.5`}
                        />
                      </label>
                      {loginError && <p className="text-xs font-medium text-destructive">{loginError}</p>}
                      <Button type="submit" className="h-12 w-full" disabled={busy}>
                        Enviar instruções
                      </Button>
                    </>
                  )}
                </form>
              ) : (
                <>
                  <div className="mt-5">
                    <h2 className="text-2xl font-extrabold tracking-tight">
                      {accountType === "empresa"
                        ? "Entrar · Portal de Empresas"
                        : accountType === "pro"
                          ? "Entrar · Profissional"
                          : "Entrar · Cliente"}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">Bem-vindo de volta</p>
                  </div>

                  <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
                    <label className="block text-sm font-medium">
                      Telemóvel ou email
                      <input
                        type="text"
                        required
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        className={`${inputCls} mt-1.5`}
                      />
                    </label>

                    <div>
                      <label className="block text-sm font-medium">
                        Palavra-passe
                        <div className="relative mt-1.5">
                          <input
                            type={showLoginPassword ? "text" : "password"}
                            required
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            className={`${inputCls} pr-20`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowLoginPassword((v) => !v)}
                            className="absolute inset-y-0 right-2.5 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                          >
                            {showLoginPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                            {showLoginPassword ? "Ocultar" : "Mostrar"}
                          </button>
                        </div>
                      </label>
                      <div className="mt-1.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setForgotMode(true);
                            setLoginError(null);
                          }}
                          className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                        >
                          Esqueceu a palavra-passe?
                        </button>
                      </div>
                    </div>

                    {loginError && <p className="text-xs font-medium text-destructive">{loginError}</p>}

                    <Button type="submit" className="h-12 w-full" disabled={busy}>
                      Entrar
                    </Button>

                    <p className="text-center text-sm text-muted-foreground">
                      Ainda não tem conta?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setMode("register");
                          setLoginError(null);
                        }}
                        className="font-semibold text-primary hover:underline cursor-pointer"
                      >
                        Criar conta
                      </button>
                    </p>
                  </form>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <LegalModal
        doc={legalDoc}
        onClose={() => setLegalDoc(null)}
        onAccept={(doc) => {
          if (doc === "terms") setAcceptedTerms(true);
          if (doc === "privacy") setAcceptedPrivacy(true);
        }}
      />
    </>
  );
}

import { useNavigate } from "react-router-dom";
import { useRef, useState } from "react";
import { MailCheck, Sparkles, ShieldCheck, TrendingUp } from "lucide-react";
import { getAppLogoUrl, getAppLogoOnDark, getRuntimeBrandName, appLogoAlt } from "@/config/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { InstallGuideLink } from "@/features/pwa/InstallPromotionBanner";
import {
  login,
  register,
  recoverPassword,
  requestEmailConfirmation,
  setToken,
} from "@/services/api";

type View = "tabs" | "forgot";
type AuthTab = "login" | "register";

export default function AuthPage() {
  const [view, setView] = useState<View>("tabs");
  const [authTab, setAuthTab] = useState<AuthTab>("login");

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <aside className="hidden lg:flex flex-col justify-between p-12 text-primary-foreground relative overflow-hidden" style={{ background: "var(--gradient-primary)" }}>
        <div className="flex items-center gap-2 text-xl font-semibold">
          {getAppLogoUrl() ? (
            <img
              src={getAppLogoUrl()}
              alt={appLogoAlt}
              width={260}
              height={56}
              decoding="async"
              fetchPriority="high"
              className={getAppLogoOnDark()
                ? "h-14 w-auto max-w-[260px] object-contain"
                : "h-14 w-auto max-w-[260px] object-contain rounded-md bg-white px-2 py-1.5"}
            />
          ) : (
            <span className="text-2xl font-bold tracking-tight">
              {getRuntimeBrandName() || "Plataforma"}
            </span>
          )}
        </div>
        <div className="space-y-6 relative z-10">
          <h1 className="text-4xl font-bold leading-tight">A plataforma onde sua startup encontra investidores.</h1>
          <p className="text-primary-foreground/85 text-lg">Cadastre sua empresa, organize sua documentação CVM 88 e lance sua campanha de captação em poucos passos.</p>
          <ul className="space-y-3 text-primary-foreground/90">
            <li className="flex items-center gap-3"><Sparkles className="w-5 h-5" /> Onboarding rápido com busca automática por CNPJ</li>
            <li className="flex items-center gap-3"><ShieldCheck className="w-5 h-5" /> Checklist de documentos conforme CVM 88</li>
            <li className="flex items-center gap-3"><TrendingUp className="w-5 h-5" /> Acompanhamento de campanhas em tempo real</li>
          </ul>
        </div>
        <p className="text-sm text-primary-foreground/70 relative z-10">© {new Date().getFullYear()} {getRuntimeBrandName() || "Plataforma"} — Crowdfunding regulado pela CVM</p>
        <div aria-hidden className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        <div aria-hidden className="absolute -top-24 -left-16 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
      </aside>
      <main className="flex min-w-0 items-center justify-center p-4 min-[360px]:p-6 sm:p-12">
        <Card className="w-full min-w-0 max-w-md p-4 min-[360px]:p-8 shadow-[var(--shadow-soft)] border-border/60">
          <div className="lg:hidden flex items-center gap-2 text-xl font-semibold text-primary mb-6">
            {getAppLogoUrl() ? (
              <img
                src={getAppLogoUrl()}
                alt={appLogoAlt}
                width={200}
                height={40}
                decoding="async"
                fetchPriority="high"
                className={getAppLogoOnDark()
                  ? "h-10 w-auto max-w-[200px] object-contain"
                  : "h-10 w-auto max-w-[200px] object-contain rounded-md bg-white px-2 py-1"}
              />
            ) : (
              <span className="font-bold tracking-tight">{getRuntimeBrandName() || "Plataforma"}</span>
            )}
          </div>

          {view === "tabs" && (
            <>
              <h2 className="text-2xl font-semibold text-foreground">Bem-vindo(a) de volta</h2>
              <p className="text-sm text-muted-foreground mt-1 mb-6">Acesse sua conta ou cadastre sua startup.</p>
              <Tabs value={authTab} onValueChange={(value) => setAuthTab(value as AuthTab)}>
                <TabsList className="grid grid-cols-2 w-full mb-6">
                  <TabsTrigger value="login">Entrar</TabsTrigger>
                  <TabsTrigger value="register">Cadastrar startup</TabsTrigger>
                </TabsList>
                <TabsContent value="login"><LoginForm onForgot={() => setView("forgot")} /></TabsContent>
                <TabsContent value="register"><RegisterForm onBackToLogin={() => setAuthTab("login")} /></TabsContent>
              </Tabs>
            </>
          )}

          {view === "forgot" && (
            <>
              <h2 className="text-2xl font-semibold text-foreground">Recuperar senha</h2>
              <p className="text-sm text-muted-foreground mt-1 mb-6">Informe seu e-mail e enviaremos um link para redefinir sua senha.</p>
              <ForgotForm onBack={() => setView("tabs")} />
            </>
          )}

          <InstallGuideLink />
        </Card>
      </main>
    </div>
  );
}

function LoginForm({ onForgot }: { onForgot: () => void }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    status: "idle" | "sending" | "requested" | "error";
    message: string;
  }>({ status: "idle", message: "" });
  const confirmationInFlight = useRef(false);
  const sendingConfirmation = confirmation.status === "sending";

  const onRequestConfirmation = async () => {
    if (confirmationInFlight.current || loading) return;
    confirmationInFlight.current = true;
    setConfirmation({
      status: "sending",
      message: "Solicitando o envio da confirmação…",
    });
    try {
      await requestEmailConfirmation(email);
      setConfirmation({
        status: "requested",
        message:
          "Solicitação de envio recebida. Abra o link no e-mail para confirmar sua conta; depois volte para entrar. Confira também a pasta de spam.",
      });
    } catch (err: unknown) {
      const error = err as { status?: number; message?: string };
      setConfirmation({
        status: "error",
        message:
          error?.status === 429
            ? "Limite de solicitações atingido. Aguarde antes de tentar novamente."
            : error?.status === 400
              ? "Informe um e-mail válido para solicitar a confirmação."
              : "Não foi possível confirmar a solicitação de envio. Confira o e-mail e aguarde antes de tentar novamente.",
      });
    } finally {
      confirmationInFlight.current = false;
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmationInFlight.current) return;
    if (!email || !password) return toast.error("Preencha e-mail e senha");
    setLoading(true);
    try {
      const res = await login(email, password);
      setToken(res.data.token);
      toast.success("Bem-vindo(a)!");
      navigate("/app/dashboard");
    } catch (err: any) {
      const msg = err?.errors?.[0]?.message || err?.message || "E-mail ou senha inválidos";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          type="email"
          placeholder="voce@startup.com"
          value={email}
          disabled={sendingConfirmation}
          onChange={(e) => {
            setEmail(e.target.value);
            setConfirmation({ status: "idle", message: "" });
          }}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Senha</Label>
        <Input
          id="password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading || sendingConfirmation}>
        {loading ? "Entrando..." : "Entrar"}
      </Button>
      <button
        type="button"
        onClick={onForgot}
        className="text-sm text-muted-foreground hover:text-primary w-full text-center"
      >
        Esqueci minha senha
      </button>
      <div className="space-y-2 border-t border-border pt-4">
        <p className="text-sm text-muted-foreground">
          Ainda não confirmou seu e-mail? Use o endereço da sua conta acima.
        </p>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={loading || sendingConfirmation}
          onClick={() => {
            void onRequestConfirmation();
          }}
        >
          {sendingConfirmation ? "Solicitando confirmação…" : "Reenviar confirmação de e-mail"}
        </Button>
        {confirmation.message && (
          <p
            role={confirmation.status === "error" ? "alert" : "status"}
            className="text-sm text-muted-foreground"
          >
            {confirmation.message}
          </p>
        )}
      </div>
    </form>
  );
}

function RegisterForm({ onBackToLogin }: { onBackToLogin: () => void }) {
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name || !form.email || !form.password) return toast.error("Preencha os campos obrigatórios");
    if (form.password.length < 6) return toast.error("A senha deve ter ao menos 6 caracteres");
    setLoading(true);
    try {
      await register(form);
      setRegisteredEmail(form.email);
      setForm({ full_name: "", email: "", phone: "", password: "" });
      toast.success("Cadastro realizado. Confirme seu e-mail antes de entrar.");
    } catch (err: any) {
      const msg =
        err?.errors?.[0]?.message ||
        err?.message ||
        "Erro ao criar conta. Verifique os dados e tente novamente.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (registeredEmail) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <MailCheck className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">Registro concluído</h3>
          <p className="text-sm text-muted-foreground">
            Enviamos um link de confirmação para <strong className="text-foreground">{registeredEmail}</strong>.
            Confirme o e-mail antes de acessar a plataforma.
          </p>
        </div>
        <Alert className="text-left">
          <AlertTitle>Validação de e-mail pendente</AlertTitle>
          <AlertDescription>
            Em QA/local, verifique também a captura SMTP configurada. Depois de confirmar o e-mail,
            volte para o login e acesse com a senha cadastrada.
          </AlertDescription>
        </Alert>
        <Button type="button" className="w-full" onClick={onBackToLogin}>
          Ir para login
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="r-name">Nome completo</Label>
        <Input id="r-name" placeholder="Seu nome" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="r-email">E-mail</Label>
        <Input id="r-email" type="email" placeholder="voce@startup.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="r-phone">Telefone</Label>
        <Input id="r-phone" placeholder="(11) 99999-9999" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="r-pwd">Senha</Label>
        <Input id="r-pwd" type="password" placeholder="Mín. 6 caracteres" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>{loading ? "Criando conta..." : "Criar conta"}</Button>
      <p className="text-xs text-muted-foreground text-center">Ao se cadastrar você concorda com os termos da plataforma Loor.</p>
    </form>
  );
}

function ForgotForm({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return toast.error("Informe seu e-mail");
    setLoading(true);
    try {
      await recoverPassword(email);
      setSent(true);
      toast.success("E-mail de recuperação enviado! Verifique sua caixa de entrada.");
    } catch (err: any) {
      const msg =
        err?.errors?.[0]?.message ||
        err?.message ||
        "Não foi possível enviar o e-mail. Verifique o endereço informado.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-muted-foreground">
          Enviamos um link para <strong>{email}</strong>. Acesse seu e-mail e clique no link para redefinir sua senha.
        </p>
        <Button variant="outline" className="w-full" onClick={onBack}>Voltar ao login</Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="forgot-email">E-mail</Label>
        <Input id="forgot-email" type="email" placeholder="voce@startup.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>{loading ? "Enviando..." : "Enviar link de recuperação"}</Button>
      <Button type="button" variant="ghost" className="w-full" onClick={onBack}>Voltar ao login</Button>
    </form>
  );
}


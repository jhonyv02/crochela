import { language, tr } from '../i18n';
import React, { useState } from 'react';
import { ArrowLeft, KeyRound, Lock, LogOut, ShieldCheck, ShoppingBag } from 'lucide-react';
import type { AuthSessionState } from '../hooks/useAuthSession';

interface AuthGateViewProps {
  session: AuthSessionState;
  loading: boolean;
  onLogin: (payload: { email: string; password: string }) => Promise<unknown>;
  onRecoverAccess: (payload: {
    email: string;
    referenceOrPaymentId: string;
    newPassword: string;
    name?: string;
  }) => Promise<unknown>;
  onLogout: () => Promise<void>;
  onGoToSalesPage: () => void;
}

const authErrorsEs: Record<string, string> = {
  'Informe seu e-mail e sua senha.': 'Ingresa tu correo y contraseña.',
  'E-mail ou senha incorretos.': 'Correo o contraseña incorrectos.',
  'Informe o e-mail usado na compra.': 'Ingresa el correo que usaste para la compra.',
  'A nova senha precisa ter pelo menos 6 caracteres.': 'La nueva contraseña debe tener al menos 6 caracteres.',
  'Muitas tentativas. Tente novamente em 15 minutos.': 'Demasiados intentos. Vuelve a intentarlo en 15 minutos.',
  'Não foi possível vincular este pedido.': 'No se pudo vincular este pedido.',
};
function authError(error: unknown, fallback: string): string {
  if (!(error instanceof Error)) return fallback;
  if (language !== 'es') return error.message;
  return authErrorsEs[error.message] ?? error.message.split(' / ')[1] ?? fallback;
}

export const AuthGateView: React.FC<AuthGateViewProps> = ({
  session,
  loading,
  onLogin,
  onRecoverAccess,
  onLogout,
  onGoToSalesPage,
}) => {
  const [mode, setMode] = useState<'login' | 'recover'>(
    session.authenticated && !session.hasPaidAccess ? 'recover' : 'login'
  );
  const [email, setEmail] = useState(session.user?.email ?? '');
  const [password, setPassword] = useState('');
  const [referenceOrPaymentId, setReferenceOrPaymentId] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex flex-col items-center justify-center p-6 text-center space-y-3">
        <div className="w-9 h-9 rounded-full border-2 border-[#1B5E4A] border-t-transparent animate-spin" />
        <p className="text-sm font-semibold text-[#575D59]">{tr("Verificando seu acesso à Crochela...", "Verificando tu acceso a Crochela…")}</p>
      </div>
    );
  }

  const handleSubmitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onLogin({ email: email.trim(), password });
    } catch (err) {
      setError(authError(err, tr("Não foi possível entrar.", "No se pudo iniciar sesión.")));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onRecoverAccess({
        email: email.trim(),
        referenceOrPaymentId: referenceOrPaymentId.trim(),
        newPassword,
        name: name.trim() || undefined,
      });
    } catch (err) {
      setError(
        authError(err, tr("Não foi possível localizar esse pedido pago.", "No encontramos ese pedido pagado."))
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1F2421] flex flex-col">
      <header className="border-b border-[#E5E2DC] bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <span className="font-display text-xl font-bold text-[#1B5E4A]">Crochela</span>
          <button
            type="button"
            onClick={onGoToSalesPage}
            className="min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold text-[#1B5E4A] hover:bg-[#F1EFEA] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Página de compra</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div
          className="w-full max-w-md bg-white rounded-3xl border border-[#E5E2DC] p-6 sm:p-8 space-y-6 shadow-xs"
          data-testid="auth-gate-card"
        >
          <div className="space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-[#EBF4F0] text-[#1B5E4A] flex items-center justify-center">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2421]">{tr("Acesse sua Crochela", "Entra a Crochela")}</h1>
            <p className="text-sm text-[#575D59] leading-relaxed">{tr("Área exclusiva para quem já garantiu o acesso. Entre com seu e-mail e senha ou recupere com o código do pedido.", "Área exclusiva para quienes ya compraron el acceso. Entra con tu correo y contraseña o recupéralo con el código del pedido.")}</p>
          </div>

          {session.authenticated && !session.hasPaidAccess && (
            <div
              role="status"
              className="rounded-2xl bg-[#FFF8EB] border border-[#E7C88B] p-4 space-y-2 text-xs sm:text-sm text-[#6B420B]"
            >
              <p className="font-bold">{tr("Você entrou como ", "Iniciaste sesión como ")}{session.user?.email}{tr(", mas esta conta ainda não tem uma compra aprovada vinculada.", ", pero esta cuenta aún no tiene una compra aprobada vinculada.")}</p>
              <p>{tr("Se você já pagou, informe seu código do pedido na aba “Recuperar acesso” ou conclua a compra na página inicial.", "Si ya pagaste, ingresa el código del pedido en «Recuperar acceso» o completa la compra en la página principal.")}</p>
              <button
                type="button"
                onClick={() => void onLogout()}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#E7C88B] font-semibold text-[#6B420B] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tr("Sair desta conta", "Cerrar sesión")}</span>
              </button>
            </div>
          )}

          {/* Segmented tabs */}
          <div
            role="tablist"
            aria-label={tr("Escolha como entrar", "Elige cómo entrar")}
            className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F1EFEA]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-white text-[#1B5E4A] shadow-xs' : 'text-[#575D59]'
              }`}
            >{tr("Entrar", "Iniciar sesión")}</button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'recover'}
              onClick={() => {
                setMode('recover');
                setError(null);
              }}
              className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'recover' ? 'bg-white text-[#1B5E4A] shadow-xs' : 'text-[#575D59]'
              }`}
            >{tr("Recuperar acesso", "Recuperar acceso")}</button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleSubmitLogin} className="space-y-4">
              <div>
                <label htmlFor="auth-login-email" className="block text-sm font-semibold mb-1.5">{tr("E-mail cadastrado", "Correo registrado")}</label>
                <input
                  id="auth-login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={tr("voce@email.com", "tu@correo.com")}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-base"
                />
              </div>

              <div>
                <label htmlFor="auth-login-password" className="block text-sm font-semibold mb-1.5">{tr("Senha", "Contraseña")}</label>
                <input
                  id="auth-login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={tr("Sua senha", "Tu contraseña")}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-base"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm font-medium text-[#991B1B]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[52px] px-5 py-3 rounded-xl bg-[#1B5E4A] text-white text-base font-bold hover:bg-[#144838] cursor-pointer disabled:opacity-60"
              >
                {submitting ? tr("Entrando...", "Iniciando sesión…") : tr("Entrar no aplicativo", "Entrar a la aplicación")}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmitRecover} className="space-y-4">
              <div>
                <label htmlFor="auth-recover-email" className="block text-sm font-semibold mb-1.5">{tr("E-mail usado na compra", "Correo utilizado en la compra")}</label>
                <input
                  id="auth-recover-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={tr("voce@email.com", "tu@correo.com")}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-base"
                />
              </div>

              <div>
                <label htmlFor="auth-recover-ref" className="block text-sm font-semibold mb-1.5">{tr("Código do pedido ou ID do pagamento", "Código del pedido o ID del pago")}</label>
                <input
                  id="auth-recover-ref"
                  type="text"
                  required
                  value={referenceOrPaymentId}
                  onChange={(e) => setReferenceOrPaymentId(e.target.value)}
                  placeholder={tr("Ex: código Cakto ou nº Mercado Pago", "Ej.: código de Cakto o n.º de Mercado Pago")}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-base font-mono"
                />
              </div>

              <div>
                <label htmlFor="auth-recover-name" className="block text-sm font-semibold mb-1.5">{tr("Seu nome (opcional se já tiver conta)", "Tu nombre (opcional si ya tienes cuenta)")}</label>
                <input
                  id="auth-recover-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={tr("Ex: Ana Paula", "Ej.: Ana Paula")}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-base"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-recover-password"
                  className="block text-sm font-semibold mb-1.5"
                >{tr("Defina uma nova senha (mín. 6 letras)", "Elige una contraseña nueva (mín. 6 caracteres)")}</label>
                <input
                  id="auth-recover-password"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-base"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm font-medium text-[#991B1B]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[52px] px-5 py-3 rounded-xl bg-[#1B5E4A] text-white text-base font-bold hover:bg-[#144838] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? tr("Validando pedido...", "Validando el pedido…") : tr("Recuperar e entrar", "Recuperar acceso y entrar")}</span>
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[#EFECE6] space-y-3">
            <p className="text-xs text-[#575D59] flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#1B5E4A] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{tr("Ainda não comprou o seu acesso? Faça o pagamento único no checkout oficial e desbloqueie imediatamente.", "¿Todavía no compraste el acceso? Haz un solo pago en la página oficial y actívalo de inmediato.")}</span>
            </p>
            <button
              type="button"
              onClick={onGoToSalesPage}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-[#1B5E4A]/40 bg-[#F0F7F4] text-[#1B5E4A] text-sm font-bold hover:bg-[#E1F0EA] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>{tr("Ir para página de compra", "Ir a la página de compra")}</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

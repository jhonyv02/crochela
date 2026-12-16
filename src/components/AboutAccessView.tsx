import { tr } from '../i18n';
import React, { useState } from 'react';
import {
  Check,
  Cloud,
  Download,
  LogOut,
  Smartphone,
  Upload,
} from 'lucide-react';
import type { AuthEntitlement, AuthUser } from '../hooks/useAuthSession';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AboutAccessViewProps {
  user: AuthUser | null;
  entitlement: AuthEntitlement | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  lastSyncedAt: string | null;
  onExportBackup: () => string;
  onImportBackup: (rawJson: string) => boolean;
  onLogout: () => Promise<void>;
}

export const AboutAccessView: React.FC<AboutAccessViewProps> = ({
  user,
  entitlement,
  syncStatus,
  lastSyncedAt,
  onExportBackup,
  onImportBackup,
  onLogout,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showManualGuide, setShowManualGuide] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleDownloadBackup = () => {
    const json = onExportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `crochela-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setBackupNotice(tr("Arquivo de backup baixado neste aparelho.", "Copia de seguridad descargada en este dispositivo."));
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const ok = onImportBackup(text);
      setBackupNotice(
        ok
          ? tr("Backup restaurado com sucesso! Seus projetos e carreiras foram atualizados.", "¡Copia restaurada! Tus proyectos y vueltas se actualizaron.")
          : tr("Arquivo inválido. Selecione um backup .json gerado pela Crochela.", "Archivo no válido. Selecciona una copia .json creada por Crochela.")
      );
    } catch {
      setBackupNotice(tr("Não foi possível ler o arquivo selecionado.", "No se pudo leer el archivo seleccionado."));
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
      <div className="space-y-2 border-b border-[#E5E2DC] pb-5">
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1F2421]">{tr("Minha Conta e Backup", "Mi cuenta y copia de seguridad")}</h1>
        <p className="text-sm sm:text-base text-[#575D59]">{tr("Acompanhe seu acesso liberado, faça cópia de segurança dos seus dados e instale a Crochela na tela inicial do celular.", "Consulta tu acceso, guarda una copia de seguridad e instala Crochela en la pantalla de inicio del celular.")}</p>
      </div>

      {/* Conta autenticada + Sincronização */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-7 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#1F2421]">{tr("Acesso liberado", "Acceso activado")}</h2>
            <p className="text-sm text-[#575D59]">
              {user ? `${user.name} · ${user.email}` : tr("Conta autenticada", "Sesión iniciada")}
            </p>
            {entitlement && (
              <p className="text-xs font-mono text-[#1B5E4A]">
                Pedido vinculado: {entitlement.externalReference}
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-[#FAFAF8] border border-[#EFECE6] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#575D59]">
            <Cloud className="w-5 h-5 text-[#1B5E4A] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[#1F2421]">
                {syncStatus === 'syncing'
                  ? tr("Salvando alterações na sua conta...", "Guardando cambios en tu cuenta…")
                  : syncStatus === 'synced'
                    ? tr("Sincronizado com sua conta", "Sincronizado con tu cuenta")
                    : syncStatus === 'error'
                      ? tr("Salvo neste aparelho (sincronização pendente)", "Guardado en este dispositivo (sincronización pendiente)")
                      : tr("Salvamento automático ativo neste aparelho", "Guardado automático activo en este dispositivo")}
              </p>
              {lastSyncedAt && (
                <p className="mt-0.5 text-xs">{tr("Última sincronização:", "Última sincronización:")}{' '}
                  {new Date(lastSyncedAt).toLocaleString(tr('pt-BR', 'es-419'), {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  })}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#FECACA] text-sm font-semibold text-[#991B1B] hover:bg-[#FEF2F2] inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>{tr("Sair da conta", "Cerrar sesión")}</span>
          </button>
        </div>

        {/* Backup Manual JSON */}
        <div className="bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-7 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#1F2421]">{tr("Cópia de segurança (Backup)", "Copia de seguridad")}</h2>
            <p className="text-sm text-[#575D59]">{tr("Baixe um arquivo com suas receitas favoritas, peças, encomendas e clientes, ou restaure em outro celular.", "Descarga un archivo con tus patrones favoritos, piezas, pedidos y clientes, o restáuralo en otro celular.")}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#1B5E4A] text-white text-sm font-bold hover:bg-[#144838] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{tr("Baixar backup", "Descargar copia")}</span>
            </button>

            <label
              htmlFor="restore-backup-input"
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-[#1F2421] text-sm font-semibold hover:bg-[#F1EFEA] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>{tr("Restaurar arquivo", "Restaurar archivo")}</span>
            </label>
            <input
              id="restore-backup-input"
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleRestoreFile(e)}
              className="sr-only"
            />
          </div>

          {backupNotice && (
            <p role="status" className="text-xs font-semibold text-[#1B5E4A]">
              {backupNotice}
            </p>
          )}
        </div>
      </div>

      {/* Instalar na tela inicial (PWA) */}
      <div className="bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1F2421]">{tr("Adicionar à tela inicial como um app", "Agregar a la pantalla de inicio como aplicación")}</h2>
            <p className="text-sm sm:text-base text-[#575D59]">{tr("Funciona direto no navegador em Android, iPhone e computador, sem precisar baixar de lojas de aplicativos.", "Funciona directamente en el navegador de Android, iPhone y computadora, sin descargar nada de una tienda de aplicaciones.")}</p>
          </div>

          {!isInstalled && (
            <div className="shrink-0">
              {isInstallable ? (
                <button
                  type="button"
                  onClick={install}
                  className="min-h-[48px] px-5 py-3 rounded-xl bg-[#1B5E4A] text-white text-sm font-semibold hover:bg-[#144838] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>{tr("Instalar na tela inicial", "Instalar en la pantalla de inicio")}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowManualGuide((v) => !v)}
                  className="min-h-[48px] px-5 py-3 rounded-xl bg-[#1B5E4A] text-white text-sm font-semibold hover:bg-[#144838] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" aria-hidden="true" />
                  <span>{showManualGuide ? tr("Ocultar passo a passo", "Ocultar instrucciones") : tr("Como adicionar no celular", "Cómo agregarla en el celular")}</span>
                </button>
              )}
            </div>
          )}

          {isInstalled && (
            <span className="text-sm font-semibold text-[#1B5E4A] inline-flex items-center gap-1.5">
              <Check className="w-4 h-4" aria-hidden="true" />{tr("Aplicativo instalado neste aparelho", "Aplicación instalada en este dispositivo")}</span>
          )}
        </div>

        {(showManualGuide || isIOS) && !isInstalled && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-5 rounded-2xl bg-[#FAFAF8] border border-[#EFECE6] space-y-2">
              <h3 className="text-base font-bold text-[#1F2421]">No iPhone / iPad (Safari)</h3>
              <ol className="space-y-1.5 text-sm text-[#575D59] list-decimal list-inside">
                <li>{tr("Toque no botão de Compartilhar na barra do Safari.", "Toca el botón Compartir en la barra de Safari.")}</li>
                <li>{tr("Role para baixo e toque em “Adicionar à Tela de Início”.", "Desliza hacia abajo y toca «Agregar a la pantalla de inicio».")}</li>
                <li>{tr("Confirme em “Adicionar” para abrir a Crochela como um aplicativo.", "Confirma con «Agregar» para abrir Crochela como una aplicación.")}</li>
              </ol>
            </div>
            <div className="p-5 rounded-2xl bg-[#FAFAF8] border border-[#EFECE6] space-y-2">
              <h3 className="text-base font-bold text-[#1F2421]">No Android (Chrome)</h3>
              <ol className="space-y-1.5 text-sm text-[#575D59] list-decimal list-inside">
                <li>{tr("Toque nos três pontinhos no canto superior direito do navegador.", "Toca los tres puntos en la esquina superior derecha del navegador.")}</li>
                <li>{tr("Selecione “Adicionar à tela inicial” ou “Instalar aplicativo”.", "Selecciona «Agregar a la pantalla de inicio» o «Instalar aplicación».")}</li>
                <li>{tr("Toque em “Instalar” e o ícone aparecerá junto aos seus apps.", "Toca «Instalar» y el ícono aparecerá junto a tus aplicaciones.")}</li>
              </ol>
            </div>
          </div>
        )}
      </div>

      {/* Confirmação de sair da conta */}
      {confirmLogout && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tr("Confirmar saída da conta", "Confirmar cierre de sesión")}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="bg-white w-full max-w-sm rounded-3xl border border-[#E5E2DC] p-6 space-y-4 shadow-xl">
            <h2 className="font-display text-xl font-bold text-[#1F2421]">{tr("Sair da sua conta?", "¿Cerrar sesión?")}</h2>
            <p className="text-sm text-[#575D59]">{tr("Você precisará informar seu e-mail e senha para entrar novamente neste aparelho.", "Necesitarás tu correo y contraseña para volver a entrar en este dispositivo.")}</p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-[#D8D4CC] text-sm font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmLogout(false);
                  void onLogout();
                }}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#B91C1C] text-white text-sm font-bold cursor-pointer"
              >{tr("Sair", "Salir")}</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

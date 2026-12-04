import { StudioUpsellPreview } from './StudioUpsellPreview';
import {checkoutAttribution,trackMeta,trackPurchase} from '../tracking/browser';
import {commerceData,paymentInfoEventId,purchaseEventId} from '../tracking/shared';
import { HERO_IMAGE } from '../data/recipes';
import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Lock,
  QrCode,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';

export interface CheckoutExtra { id:string; title:string; description:string; priceCents:number; image:string }
export interface PublicCheckoutConfig {
  extras?: CheckoutExtra[];
  configured: boolean;
  mode: 'sandbox' | 'production';
  productionBlocked: boolean;
  priceConfigured: boolean;
  priceSource: 'server_env' | 'preview_default' | 'invalid';
  previewAmountCents: number;
  amountCents: number | null;
  displayAmountCents: number | null;
  currency: 'BRL';
  publicKey: string | null;
  webhookActive?: boolean;
  unavailableReason: string | null;
  offer: {
    title: string;
    paymentTypeLabel: string;
  };
}

export type OrderStatus = 'aguardando' | 'aprovado' | 'recusado' | 'expirado' | 'erro';

export interface PublicOrderView {
  extras?: {id:string;title:string;priceCents:number}[];
  orderId: string;
  externalReference: string;
  status: OrderStatus;
  mpStatusDetail: string | null;
  amountCents: number;
  currency: 'BRL';
  paymentMethod: 'pix' | 'card';
  pix: {
    qrCode: string;
    qrCodeBase64: string | null;
    expiresAt: string | null;
  } | null;
  accessGranted: boolean;
  environment: 'sandbox' | 'production';
  updatedAt: string;
}

interface MercadoPagoBrickController {
  unmount: () => void;
}

interface MercadoPagoWindow {
  MercadoPago?: new (
    publicKey: string,
    options?: { locale?: string }
  ) => {
    bricks: () => {
      create: (
        brick: 'payment',
        containerId: string,
        settings: Record<string, unknown>
      ) => Promise<MercadoPagoBrickController>;
    };
  };
}

interface MercadoPagoBrickProps {
  enableExtras?: boolean;
  config: PublicCheckoutConfig | null;
  configLoading: boolean;
  configError: string | null;
  onRetryConfig: () => void;
  onBackToApp: () => void;
  totalRecipesCount?: number;
  isAuthenticated?: boolean;
  hasPaidAccess?: boolean;
  onClaimApprovedOrder?: (orderId: string, orderToken?: string | null) => Promise<void>;
  onRegisterWithOrder?: (payload: {
    name: string;
    email: string;
    password: string;
    orderId: string;
    orderToken?: string;
  }) => Promise<void>;
  onLoginWithOrder?: (payload: {
    email: string;
    password: string;
    orderId: string;
    orderToken?: string;
  }) => Promise<void>;
}

let mpSdkLoadPromise: Promise<void> | null = null;

function loadMercadoPagoSdk(): Promise<void> {
  const win = window as unknown as MercadoPagoWindow;
  if (win.MercadoPago) {
    return Promise.resolve();
  }
  if (mpSdkLoadPromise) {
    return mpSdkLoadPromise;
  }

  mpSdkLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-mp-sdk="v2"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Não foi possível carregar o script oficial do Mercado Pago.')),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://sdk.mercadopago.com/js/v2';
    script.async = true;
    script.dataset.mpSdk = 'v2';
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      mpSdkLoadPromise = null;
      reject(new Error('Não foi possível carregar o Checkout Bricks do Mercado Pago.'));
    };
    document.head.appendChild(script);
  });

  return mpSdkLoadPromise;
}

function generateAttemptKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `att_${crypto.randomUUID().replace(/-/g, '')}`;
  }
  return `att_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

export function formatBRLFromCents(amountCents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amountCents / 100);
}

function formatExpiration(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}

export const MercadoPagoBrick: React.FC<MercadoPagoBrickProps> = ({
  config,
  enableExtras = false,
  configLoading,
  configError,
  onRetryConfig,
  onBackToApp,
  totalRecipesCount = 32,
  isAuthenticated = false,
  hasPaidAccess = false,
  onClaimApprovedOrder,
  onRegisterWithOrder,
  onLoginWithOrder,
}) => {
  const rawId = useId();
  const containerId = `mp_payment_brick_${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const [selectedIds,setSelectedIds]=useState<string[]>([]);
  const selectedExtras=(enableExtras?config?.extras??[]:[]).filter(x=>selectedIds.includes(x.id));
  const selectionKey=selectedExtras.map(x=>x.id).join(',');
  const totalCents=config?.amountCents==null?null:config.amountCents+selectedExtras.reduce((sum,x)=>sum+x.priceCents,0);
  const [attemptKey, setAttemptKey] = useState<string>(() => generateAttemptKey());
  const attemptKeyRef = useRef<string>(attemptKey);
  attemptKeyRef.current = attemptKey;

  const [brickLoading, setBrickLoading] = useState(false);
  const [brickRetry, setBrickRetry] = useState(0);
  const [brickError, setBrickError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [order, setOrder] = useState<PublicOrderView | null>(null);
  const [orderToken, setOrderToken] = useState<string | null>(null);
  const [refreshingOrder, setRefreshingOrder] = useState(false);
  const [copiedPix, setCopiedPix] = useState(false);

  const [claimMode, setClaimMode] = useState<'register' | 'login'>('register');
  const [claimName, setClaimName] = useState('');
  const [claimEmail, setClaimEmail] = useState('');
  const [claimPassword, setClaimPassword] = useState('');
  const [claimBusy, setClaimBusy] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [claimDone, setClaimDone] = useState(false);
  const [studioDismissedOrderId, setStudioDismissedOrderId] = useState<string | null>(null);

  const controllerRef = useRef<MercadoPagoBrickController | null>(null);

  const fetchOrderStatus = useCallback(
    async (targetOrderId: string, token: string | null) => {
      setRefreshingOrder(true);
      try {
        const headers: Record<string, string> = {};
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
        const res = await fetch(`/api/checkout/orders/${encodeURIComponent(targetOrderId)}`, {
          method: 'GET',
          headers,
          credentials: 'same-origin',
        });
        if (!res.ok) return;
        const json = (await res.json()) as { order?: PublicOrderView };
        if (json.order) {
          setOrder(json.order);
        }
      } catch {
        // Falha transitória mantém o estado atual na tela
      } finally {
        setRefreshingOrder(false);
      }
    },
    []
  );

  // Atualiza automaticamente pedidos aguardando (Pix ou análise de cartão)
  useEffect(() => {
    if (!order || order.status !== 'aguardando') {
      return;
    }
    const timer = window.setInterval(() => {
      void fetchOrderStatus(order.orderId, orderToken);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [order, orderToken, fetchOrderStatus]);

  // Monta o Payment Brick apenas quando configuração e publicKey válidas existem
  useEffect(() => {
    if (!config?.configured || !config.publicKey || !totalCents || order) {
      return;
    }

    let cancelled = false;
    setBrickLoading(true);
    setBrickError(null);

    const amountReais = Number((totalCents / 100).toFixed(2));
    const publicKey = config.publicKey;
    const expectedAmountCents = totalCents;
    const extraIds = selectionKey ? selectionKey.split(',') : [];

    void (async () => {
      try {
        await loadMercadoPagoSdk();
        if (cancelled) return;

        const win = window as unknown as MercadoPagoWindow;
        if (!win.MercadoPago) {
          throw new Error('SDK do Mercado Pago indisponível no navegador.');
        }

        const mp = new win.MercadoPago(publicKey, { locale: 'pt-BR' });
        const bricksBuilder = mp.bricks();

        const containerEl = document.getElementById(containerId);
        if (containerEl) {
          containerEl.innerHTML = '';
        }

        const controller = await bricksBuilder.create('payment', containerId, {
          initialization: {
            amount: amountReais,
          },
          customization: {
            paymentMethods: {
              bankTransfer: 'all',
              creditCard: 'all',
              debitCard: 'all',
            },
            visual: {
              defaultPaymentOption: { creditCardForm: true },
              hideFormTitle: true,
              style: {
                theme: 'default',
                customVariables: {
                  baseColor: '#1B5E4A',
                  baseColorFirstVariant: '#144838',
                  textPrimaryColor: '#1F2421',
                  textSecondaryColor: '#575D59',
                  formBackgroundColor: '#FFFFFF',
                  borderRadiusMedium: '12px',
                  borderRadiusLarge: '16px',
                },
              },
            },
          },
          callbacks: {
            onReady: () => {
              if (!cancelled) {
                setBrickLoading(false);
              }
            },
            onError: (err: unknown) => {
              if (!cancelled) {
                setBrickLoading(false);
                const msg =
                  err && typeof err === 'object' && 'message' in err
                    ? String((err as { message?: unknown }).message)
                    : 'Não foi possível iniciar o formulário do Mercado Pago.';
                setBrickError(msg);
              }
            },
            onSubmit: async (submitted: {
              selectedPaymentMethod?: string;
              formData?: Record<string, unknown>;
            }) => {
              setSubmitting(true);
              setSubmitError(null);
              const resolvedFormData =
                submitted && typeof submitted === 'object' && submitted.formData
                  ? submitted.formData
                  : ((submitted ?? {}) as Record<string, unknown>);
              const paymentMethod = resolvedFormData.payment_method_id === 'pix' || submitted?.selectedPaymentMethod === 'bank_transfer' ? 'pix' : 'card';
              const extraItems=(config?.extras??[]).filter(x=>extraIds.includes(x.id));
              if(config?.mode==='production')trackMeta('AddPaymentInfo',{...commerceData(expectedAmountCents,extraItems),payment_method:paymentMethod},paymentInfoEventId(attemptKeyRef.current));
              try {
                const res = await fetch('/api/checkout/orders', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'same-origin',
                  body: JSON.stringify({
                    attemptKey: attemptKeyRef.current,
                    expectedAmountCents,
                    extraIds,
                    marketing: checkoutAttribution(),
                    paymentType: submitted?.selectedPaymentMethod,
                    formData: resolvedFormData,
                  }),
                });
                const json = (await res.json()) as {
                  error?: string;
                  order?: PublicOrderView;
                  orderToken?: string;
                };
                if (json.order) {
                  setOrder(json.order);
                }
                if (json.orderToken) {
                  setOrderToken(json.orderToken);
                }
                if (!res.ok) {
                  const message =
                    json.error || 'Não foi possível concluir a solicitação de pagamento.';
                  setSubmitError(message);
                  if (!json.order) {
                    throw new Error(message);
                  }
                }
              } catch (err) {
                const message =
                  err instanceof Error && err.message
                    ? err.message
                    : 'Falha de conexão ao enviar pagamento ao servidor. Tente novamente.';
                setSubmitError(message);
                throw err;
              } finally {
                setSubmitting(false);
              }
            },
          },
        });

        if (cancelled) {
          controller.unmount();
          return;
        }
        controllerRef.current = controller;
      } catch (err) {
        if (!cancelled) {
          setBrickLoading(false);
          setBrickError(
            err instanceof Error
              ? err.message
              : 'Erro ao preparar o checkout transparente.'
          );
        }
      }
    })();

    return () => {
      cancelled = true;
      if (controllerRef.current) {
        try {
          controllerRef.current.unmount();
        } catch {
          // Ignora falha na desmontagem de iframe externo
        }
        controllerRef.current = null;
      }
    };
  }, [config?.configured, config?.publicKey, config?.mode, totalCents, selectionKey, containerId, order, brickRetry]);

  useEffect(()=>{
    if(!order || order.environment!=='production')return;
    const data={...commerceData(order.amountCents,order.extras??[]),payment_method:order.paymentMethod};
    if(order.status==='aprovado' && order.accessGranted) trackPurchase(data,purchaseEventId(order.orderId));
    if(order.status==='aguardando' && order.paymentMethod==='pix' && order.pix?.qrCode) trackMeta('PixGenerated',data,`pix-${order.orderId}`,true);
    if(order.status==='recusado' || order.status==='erro') trackMeta('PaymentFailed',{payment_method:order.paymentMethod},`failed-${order.orderId}`,true);
  },[order]);

  const handleStartNewAttempt = () => {
    setOrder(null);
    setOrderToken(null);
    setSubmitError(null);
    setBrickError(null);
    setCopiedPix(false);
    setAttemptKey(generateAttemptKey());
  };

  const handleCopyPix = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedPix(true);
      if(order?.environment==='production')trackMeta('PixCopied',{payment_method:'pix'},`pix-copy-${order.orderId}`,true);
      window.setTimeout(() => setCopiedPix(false), 3000);
    } catch {
      setCopiedPix(false);
    }
  };

  if (configLoading) {
    return (
      <div className="bg-white rounded-3xl border border-[#E5E2DC] p-6 sm:p-8 text-center space-y-3 shadow-sm">
        <div className="w-8 h-8 rounded-full border-2 border-[#1B5E4A] border-t-transparent animate-spin mx-auto" />
        <p className="text-sm font-medium text-[#575D59]">
          Carregando checkout seguro e conferindo preço no servidor...
        </p>
      </div>
    );
  }

  if (configError || !config) {
    return (
      <div className="bg-white rounded-3xl border border-[#E5E2DC] p-6 sm:p-8 space-y-4 shadow-sm">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#1F2421]">
              Não foi possível consultar a configuração do checkout
            </h3>
            <p className="text-sm text-[#575D59]">
              {configError || 'Servidor de checkout indisponível no momento.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetryConfig}
          className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E5E2DC] text-sm font-semibold text-[#1F2421] hover:bg-[#F1EFEA] inline-flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Tentar novamente
        </button>
      </div>
    );
  }

  if (!config.configured) {
    const shownAmountCents = config.amountCents ?? config.displayAmountCents;
    return (
      <div
        className="bg-white rounded-3xl border border-[#E5E2DC] p-6 sm:p-8 space-y-5 shadow-sm"
        data-testid="checkout-blocked-panel"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE6] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#F1EFEA] text-[#575D59] flex items-center justify-center">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1F2421]">Checkout bloqueado no momento</h3>
              <p className="text-xs text-[#575D59]">
                Ambiente: {config.mode === 'production' ? 'Produção' : 'Sandbox (teste)'}
              </p>
            </div>
          </div>

          <span
            className="px-3 py-1 rounded-lg bg-[#F1EFEA] text-[#1F2421] text-sm font-semibold tabular-nums"
            data-testid="checkout-panel-price"
          >
            {shownAmountCents !== null
              ? formatBRLFromCents(shownAmountCents)
              : 'Configuração de preço inválida'}
          </span>
        </div>

        <div className="rounded-2xl bg-[#FAFAF8] border border-[#EFECE6] p-4 sm:p-5 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1.5 text-sm text-[#575D59]">
            <p className="font-semibold text-[#1F2421]">
              Nenhuma cobrança está ativa nesta página.
            </p>
            <p>{config.unavailableReason}</p>
          </div>
        </div>

        {enableExtras && !!config.extras?.length && <div className="space-y-2"><p className="font-semibold">Prévia dos extras opcionais (pagamento indisponível)</p>{config.extras.map(x=><div key={x.id} className="flex items-center gap-3 rounded-xl border border-[#ecd6e2] bg-[#fff7fa] p-3"><img src={x.image} alt="" className="w-16 rounded-lg"/><div className="flex-1"><p className="font-bold">{x.title}</p><p className="text-xs">{x.description}</p><p className="font-semibold text-[#1B5E4A]">+ {formatBRLFromCents(x.priceCents)}</p></div></div>)}</div>}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="min-h-[48px] px-5 py-3 rounded-xl bg-[#E5E2DC] text-[#575D59] text-sm font-semibold cursor-not-allowed inline-flex items-center gap-2"
          >
            <CreditCard className="w-4 h-4" aria-hidden="true" />
            Pagamento indisponível
          </button>
          <button
            type="button"
            onClick={onBackToApp}
            className="min-h-[48px] px-5 py-3 rounded-xl border border-[#E5E2DC] text-[#1F2421] text-sm font-semibold hover:bg-[#F1EFEA] cursor-pointer"
          >
            {hasPaidAccess ? 'Abrir aplicativo' : 'Já comprei · Entrar no app'}
          </button>
        </div>
      </div>
    );
  }

  // Pedido criado: exibe estados explícitos vindos do backend
  if (order?.environment === 'sandbox' && order.status === 'aprovado' && order.accessGranted && studioDismissedOrderId !== order.orderId && !claimDone) {
    return <div className="space-y-3">
      <p className="text-xs text-center text-[#575D59]">Pedido de teste: {order.externalReference}</p>
      <StudioUpsellPreview onContinue={() => setStudioDismissedOrderId(order.orderId)} />
    </div>;
  }

  if (order) {
    const formattedAmount = formatBRLFromCents(order.amountCents);
    const expiresLabel = formatExpiration(order.pix?.expiresAt ?? null);

    return (
      <div
        className="bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-7 space-y-5 shadow-sm"
        data-testid="checkout-order-status"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE6] pb-4">
          <div>
            <p className="text-xs font-semibold text-[#575D59]">
              Pedido #{order.externalReference}
            </p>
            <h3 className="font-display text-xl font-bold text-[#1F2421] tabular-nums">
              {formattedAmount} · {order.paymentMethod === 'pix' ? 'Pix' : 'Cartão'}
            </h3>
          </div>
          {order.environment === 'sandbox' && (
            <span className="px-2.5 py-1 rounded-lg bg-[#FEF3C7] text-[#92400E] text-xs font-semibold">
              Ambiente Sandbox
            </span>
          )}
        </div>

        {!!order.extras?.length && <div className="rounded-xl border p-3 text-sm space-y-1"><p className="font-bold">Extras incluídos neste pedido</p>{order.extras.map(x=><div key={x.id} className="flex justify-between gap-2"><span>{x.title}</span><span>{formatBRLFromCents(x.priceCents)}</span></div>)}</div>}
        {order.status === 'aguardando' && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-[#FAFAF8] border border-[#E5E2DC] p-4 flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#1B5E4A] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1 text-sm">
                <p className="font-bold text-[#1F2421]">
                  {order.paymentMethod === 'pix'
                    ? 'Aguardando pagamento do Pix'
                    : 'Aguardando confirmação do pagamento'}
                </p>
                <p className="text-[#575D59]">
                  {order.paymentMethod === 'pix'
                    ? 'Escaneie o QR Code ou copie o código Pix abaixo. Esta tela atualiza automaticamente após a confirmação do servidor.'
                    : 'Seu pagamento está em processamento pelo Mercado Pago e será atualizado automaticamente assim que houver resposta.'}
                </p>
              </div>
            </div>

            {order.paymentMethod === 'pix' && order.pix && (
              <div className="rounded-2xl border border-[#E5E2DC] p-5 space-y-4 bg-white">
                {order.pix.qrCodeBase64 && (
                  <div className="flex justify-center">
                    <img
                      src={`data:image/png;base64,${order.pix.qrCodeBase64}`}
                      alt="QR Code Pix para pagamento"
                      className="w-52 h-52 rounded-xl border border-[#EFECE6] p-2 bg-white"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#575D59]">
                    Pix Copia e Cola
                  </label>
                  <div className="p-3 rounded-xl bg-[#FAFAF8] border border-[#E5E2DC] text-xs font-mono text-[#1F2421] break-all select-all">
                    {order.pix.qrCode}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyPix(order.pix!.qrCode)}
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#1B5E4A] text-white text-sm font-semibold hover:bg-[#144838] inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {copiedPix ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        Código Pix copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        Copiar código Pix
                      </>
                    )}
                  </button>
                </div>

                {expiresLabel && (
                  <p className="text-xs text-[#575D59] flex items-center gap-1.5">
                    <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                    Válido até {expiresLabel}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void fetchOrderStatus(order.orderId, orderToken)}
                disabled={refreshingOrder}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E5E2DC] text-sm font-semibold text-[#1F2421] hover:bg-[#F1EFEA] inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-4 h-4 ${refreshingOrder ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                Atualizar status agora
              </button>
              <button
                type="button"
                onClick={handleStartNewAttempt}
                className="min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold text-[#575D59] hover:text-[#1F2421] cursor-pointer"
              >
                Escolher outra forma de pagamento
              </button>
            </div>
          </div>
        )}

        {order.status === 'aprovado' && order.accessGranted && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] p-5 flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#1B5E4A] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1.5 text-sm">
                <p className="font-bold text-[#144838] text-base">
                  Pagamento aprovado e confirmado pelo servidor
                </p>
                <p className="text-[#1F2421]">
                  O pedido <span className="font-mono font-semibold">{order.externalReference}</span>{' '}
                  foi confirmado no valor de <span className="font-semibold">{formattedAmount}</span>.
                  Guarde esse código caso precise recuperar seu acesso em outro aparelho.
                </p>
              </div>
            </div>

            {claimDone || (hasPaidAccess && !order.extras?.length) ? (
              <button
                type="button"
                onClick={onBackToApp}
                className="w-full min-h-[52px] px-6 py-3 rounded-xl bg-[#1B5E4A] text-white text-base font-bold hover:bg-[#144838] cursor-pointer"
              >
                Entrar na minha Crochela agora
              </button>
            ) : isAuthenticated && onClaimApprovedOrder ? (
              <div className="rounded-2xl border border-[#E5E2DC] bg-[#FAFAF8] p-4 space-y-3">
                <p className="text-sm font-semibold text-[#1F2421]">
                  Toque abaixo para vincular este pagamento à sua conta e liberar o aplicativo:
                </p>
                {claimError && (
                  <p className="text-xs text-[#991B1B] font-medium">{claimError}</p>
                )}
                <button
                  type="button"
                  disabled={claimBusy}
                  onClick={async () => {
                    setClaimBusy(true);
                    setClaimError(null);
                    try {
                      await onClaimApprovedOrder(order.orderId, orderToken);
                      setClaimDone(true);
                      onBackToApp();
                    } catch (err) {
                      setClaimError(
                        err instanceof Error ? err.message : 'Não foi possível liberar sua conta.'
                      );
                    } finally {
                      setClaimBusy(false);
                    }
                  }}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#1B5E4A] text-white text-sm font-bold hover:bg-[#144838] cursor-pointer disabled:opacity-60"
                >
                  {claimBusy ? 'Liberando acesso...' : 'Liberar meu acesso agora'}
                </button>
              </div>
            ) : onRegisterWithOrder && onLoginWithOrder ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setClaimBusy(true);
                  setClaimError(null);
                  try {
                    if (claimMode === 'register') {
                      await onRegisterWithOrder({
                        name: claimName.trim(),
                        email: claimEmail.trim(),
                        password: claimPassword,
                        orderId: order.orderId,
                        orderToken: orderToken ?? undefined,
                      });
                    } else {
                      await onLoginWithOrder({
                        email: claimEmail.trim(),
                        password: claimPassword,
                        orderId: order.orderId,
                        orderToken: orderToken ?? undefined,
                      });
                    }
                    setClaimDone(true);
                    onBackToApp();
                  } catch (err) {
                    setClaimError(
                      err instanceof Error ? err.message : 'Erro ao criar ou acessar sua conta.'
                    );
                  } finally {
                    setClaimBusy(false);
                  }
                }}
                className="rounded-2xl border border-[#E5E2DC] bg-[#FAFAF8] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-bold text-[#1F2421]">
                    Passo final: crie sua senha para acessar de qualquer celular
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setClaimMode((m) => (m === 'register' ? 'login' : 'register'));
                      setClaimError(null);
                    }}
                    className="text-xs font-semibold text-[#1B5E4A] hover:underline cursor-pointer"
                  >
                    {claimMode === 'register' ? 'Já tenho cadastro' : 'Criar nova conta'}
                  </button>
                </div>

                {claimMode === 'register' && (
                  <div>
                    <label
                      htmlFor="claim-name"
                      className="block text-xs font-semibold text-[#1F2421] mb-1"
                    >
                      Seu nome
                    </label>
                    <input
                      id="claim-name"
                      type="text"
                      required
                      minLength={2}
                      value={claimName}
                      onChange={(e) => setClaimName(e.target.value)}
                      placeholder="Ex: Maria Aparecida"
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-white text-sm"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="claim-email"
                    className="block text-xs font-semibold text-[#1F2421] mb-1"
                  >
                    Seu e-mail
                  </label>
                  <input
                    id="claim-email"
                    type="email"
                    required
                    value={claimEmail}
                    onChange={(e) => setClaimEmail(e.target.value)}
                    placeholder="voce@email.com"
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-white text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="claim-password"
                    className="block text-xs font-semibold text-[#1F2421] mb-1"
                  >
                    {claimMode === 'register' ? 'Crie uma senha (mín. 6 letras)' : 'Sua senha'}
                  </label>
                  <input
                    id="claim-password"
                    type="password"
                    required
                    minLength={6}
                    value={claimPassword}
                    onChange={(e) => setClaimPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#D8D4CC] bg-white text-sm"
                  />
                </div>

                {claimError && (
                  <p className="text-xs font-semibold text-[#991B1B]">{claimError}</p>
                )}

                <button
                  type="submit"
                  disabled={claimBusy}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#1B5E4A] text-white text-sm font-bold hover:bg-[#144838] cursor-pointer disabled:opacity-60"
                >
                  {claimBusy
                    ? 'Ativando acesso...'
                    : claimMode === 'register'
                      ? 'Ativar minha conta e entrar no app'
                      : 'Entrar e vincular compra'}
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={onBackToApp}
                className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[#1B5E4A] text-white text-sm font-semibold hover:bg-[#144838] cursor-pointer"
              >
                Abrir aplicativo
              </button>
            )}
          </div>
        )}

        {order.status === 'recusado' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-5 flex items-start gap-3">
              <XCircle className="w-6 h-6 text-[#B91C1C] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1 text-sm">
                <p className="font-bold text-[#991B1B] text-base">Pagamento recusado</p>
                <p className="text-[#1F2421]">
                  Não foi possível concluir com este meio de pagamento. Você pode tentar outro
                  cartão ou pagar com Pix.
                </p>
                {order.mpStatusDetail && (
                  <p className="text-xs text-[#575D59] font-mono">
                    Código: {order.mpStatusDetail}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartNewAttempt}
              className="min-h-[48px] px-5 py-3 rounded-xl bg-[#1B5E4A] text-white text-sm font-semibold hover:bg-[#144838] cursor-pointer"
            >
              Tentar outro pagamento
            </button>
          </div>
        )}

        {order.status === 'expirado' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-5 flex items-start gap-3">
              <Clock className="w-6 h-6 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1 text-sm">
                <p className="font-bold text-[#92400E] text-base">Tempo do Pix expirado</p>
                <p className="text-[#1F2421]">
                  O prazo deste código Pix terminou antes da confirmação. Gere um novo código Pix
                  ou escolha pagamento por cartão.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartNewAttempt}
              className="min-h-[48px] px-5 py-3 rounded-xl bg-[#1B5E4A] text-white text-sm font-semibold hover:bg-[#144838] cursor-pointer"
            >
              Gerar novo Pix ou cartão
            </button>
          </div>
        )}

        {order.status === 'erro' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-5 flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-[#B91C1C] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1 text-sm">
                <p className="font-bold text-[#991B1B] text-base">Erro ao processar pagamento</p>
                <p className="text-[#1F2421]">
                  {submitError ||
                    'Ocorreu uma falha ao iniciar a cobrança. Nenhuma aprovação foi registrada.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartNewAttempt}
              className="min-h-[48px] px-5 py-3 rounded-xl bg-[#1B5E4A] text-white text-sm font-semibold hover:bg-[#144838] cursor-pointer"
            >
              Tentar novamente
            </button>
          </div>
        )}
      </div>
    );
  }

  const formattedTotal = totalCents !== null ? formatBRLFromCents(totalCents) : '';

  // Checkout transparente aberto pronto para preencher e pagar
  return (
    <div
      className="bg-white rounded-2xl border border-[#D8D4CC] shadow-sm overflow-hidden"
      data-testid="checkout-brick-panel"
    >
      {/* Barra superior estimulando preenchimento imediato */}
      <div className="bg-[#1B5E4A] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
          <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Finalizar minha compra</span>
        </div>
        {config.mode === 'sandbox' && (
          <span className="px-2 py-0.5 rounded bg-white/15 text-white text-xs font-medium">
            {config.webhookActive === false ? 'Modo Sandbox (sem webhook)' : 'Modo Sandbox'}
          </span>
        )}
      </div>

      <div className="p-4 sm:p-6 space-y-5">
        <div className="flex items-start gap-4 pb-5 border-b border-[#E5E2DC]">
          <img src={HERO_IMAGE} alt="Imagem ilustrativa de peças de crochê" width={120} height={90} className="w-[92px] sm:w-[120px] aspect-[4/3] object-cover rounded-lg border border-[#E5E2DC]"/>
          <div className="min-w-0 flex-1">
            <h1 className="font-display font-bold text-lg sm:text-xl">Crochela — Acesso completo</h1>
            <p className="mt-1 text-xs sm:text-sm text-[#575D59]">{totalRecipesCount} receitas cadastradas · áudio · contador · calculadoras</p>
            <p className="mt-2 font-bold text-2xl text-[#1B5E4A] tabular-nums" data-testid="checkout-panel-price">{config.amountCents===null?'Preço indisponível':formatBRLFromCents(config.amountCents)}</p>
            <p className="text-xs text-[#575D59]">Pagamento único · Sem mensalidade</p>
          </div>
        </div>
        <div className="space-y-2">
          <h2 className="text-base font-bold">O que está incluído</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-[#575D59]">
            {['Receitas com materiais e instruções','Contador de carreiras e leitura em áudio','Calculadoras de preço e novelos','Assistente de crochê com IA'].map(item=><li key={item} className="flex items-start gap-2"><Check className="w-4 h-4 shrink-0 text-[#1B5E4A]" aria-hidden="true"/>{item}</li>)}
          </ul>
        </div>
        {enableExtras && !!config.extras?.length && <fieldset disabled={submitting || brickLoading} className="space-y-3 disabled:opacity-60">
          <legend className="font-bold text-base text-[#1F2421] mb-2">Aproveite e compre junto <span className="text-xs font-normal text-[#575D59]">(opcional)</span></legend>
          <p className="text-xs text-[#575D59]">Escolha seus complementos antes de preencher o pagamento. O total é atualizado automaticamente.</p>
          {config.extras.map(extra=>{const checked=selectedIds.includes(extra.id);return <label key={extra.id} className={`block rounded-xl overflow-hidden border cursor-pointer transition-colors ${checked?'border-[#1B5E4A] ring-1 ring-[#1B5E4A]':'border-[#A7CCB1]'}`}>
            <span className="flex items-start gap-3 p-3 bg-white">
              <img src={extra.image} alt="" className="w-16 h-16 sm:w-20 sm:h-20 object-contain rounded-lg shrink-0 bg-[#F5F3EE]"/>
              <span className="flex-1 min-w-0"><span className="block font-bold text-sm sm:text-base">{extra.title}</span><span className="block text-xs sm:text-sm leading-relaxed text-[#575D59] mt-1">{extra.description}</span><span className="block font-bold text-[#1B5E4A] mt-1 tabular-nums">+ {formatBRLFromCents(extra.priceCents)}</span></span>
            </span>
            <span className={`flex items-center gap-2 px-3 py-2.5 min-h-11 border-t border-[#CDE6D4] ${checked?'bg-[#D9F1E0]':'bg-[#F0F9F2]'}`}>
              <input type="checkbox" checked={checked} onChange={e=>{if(config?.mode==='production')trackMeta(e.target.checked?'AddToCart':'RemoveOrderBump',{content_ids:[extra.id],content_type:'product',value:extra.priceCents/100,currency:'BRL',placement:'order_bump'},undefined,!e.target.checked);setSelectedIds(ids=>e.target.checked?[...ids,extra.id]:ids.filter(id=>id!==extra.id));setAttemptKey(generateAttemptKey());}} className="w-5 h-5 shrink-0 accent-[#1B5E4A]"/>
              <span className="text-sm font-semibold text-[#1B5E4A]">{checked?'Produto adicionado':'Adicionar produto'}</span>
            </span>
          </label>})}
        </fieldset>}
        <section aria-label="Detalhes da compra" aria-live="polite" className="rounded-xl border border-[#DDE5DD] bg-[#F8FAF8] p-4 space-y-2 text-sm">
          <h2 className="font-bold text-base mb-2">Detalhes da compra</h2>
          <div className="flex justify-between gap-3"><span>Crochela — Acesso completo</span><span className="shrink-0 tabular-nums">{formatBRLFromCents(config.amountCents??0)}</span></div>
          {selectedExtras.map(x=><div key={x.id} className="flex justify-between gap-3"><span>{x.title}</span><span className="shrink-0 tabular-nums">{formatBRLFromCents(x.priceCents)}</span></div>)}
          <div className="border-t border-[#DDE5DD] pt-3 flex justify-between items-center font-bold"><span>Total a pagar</span><span className="text-xl sm:text-2xl text-[#1B5E4A] tabular-nums">{formattedTotal}</span></div>
          <p className="text-xs text-[#575D59]">Pagamento único, em reais. Confira os itens antes de pagar.</p>
        </section>
        <h2 className="text-base font-bold">Dados pessoais e forma de pagamento</h2>
        {/* Formas aceitas explícitas */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#575D59] border-b border-[#EFECE6] pb-3">
          <span className="font-semibold text-[#1F2421]">Preencha os dados no formulário oficial:</span>
          <span>Pix · Cartão de crédito · Débito virtual CAIXA</span>
        </div>

        {submitError && (
          <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-4 flex items-start gap-2.5 text-sm text-[#991B1B]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        {brickError && (
          <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-5 space-y-3">
            <p className="text-sm font-semibold text-[#991B1B]">{brickError}</p>
            <button
              type="button"
              onClick={()=>setBrickRetry(n=>n+1)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#FECACA] bg-white text-sm font-semibold text-[#991B1B] cursor-pointer"
            >
              Recarregar formulário
            </button>
          </div>
        )}
          <div className={brickError ? "hidden" : "relative min-h-[260px]"}>
            {brickLoading && (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-sm text-[#575D59]">
                <div className="w-7 h-7 rounded-full border-2 border-[#1B5E4A] border-t-transparent animate-spin" />
                <span>Carregando o formulário seguro de pagamento...</span>
              </div>
            )}
            <div id={containerId} className={submitting ? 'opacity-60 pointer-events-none' : ''} />
          </div>

        {/* Rodapé de transparência e proteção de dados */}
        <div className="pt-3 border-t border-[#EFECE6] grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#575D59]">
          <p className="flex items-start gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#1B5E4A] shrink-0 mt-0.5" aria-hidden="true" />
            <span>Cartão tokenizado pelo Mercado Pago oficial; nunca gravamos seus dados aqui.</span>
          </p>
          <p className="flex items-start gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#1B5E4A] shrink-0 mt-0.5" aria-hidden="true" />
            <span>Valor validado no servidor em reais (BRL), sem assinatura oculta.</span>
          </p>
        </div>
      </div>
    </div>
  );
};


export type MercadoPagoMode = 'sandbox' | 'production';
export type PriceSource = 'server_env' | 'preview_default' | 'invalid';

export const INITIAL_PREVIEW_PRICE_CENTS = 1490;

export interface CheckoutConfig {
  mode: MercadoPagoMode;
  modeValid: boolean;
  priceCents: number | null;
  previewPriceCents: number;
  displayAmountCents: number | null;
  priceSource: PriceSource;
  priceConfigured: boolean;
  publicKey: string | null;
  accessToken: string | null;
  webhookSecret: string | null;
  webhookBaseUrl: string | null;
  webhookNotificationEnabled: boolean;
  productionAllowed: boolean;
  buyerAuthReady: boolean;
  productionBlocked: boolean;
  checkoutEnabled: boolean;
  unavailableReason: string | null;
}

export interface PublicCheckoutConfig {
  configured: boolean;
  mode: MercadoPagoMode;
  productionBlocked: boolean;
  priceConfigured: boolean;
  priceSource: PriceSource;
  previewAmountCents: number;
  amountCents: number | null;
  displayAmountCents: number | null;
  currency: 'BRL';
  publicKey: string | null;
  webhookActive: boolean;
  unavailableReason: string | null;
  offer: {
    title: string;
    paymentTypeLabel: string;
  };
}

export function parsePriceCents(raw: string | undefined): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value < 100 || value > 10_000_000) {
    return null;
  }
  return value;
}

function normalizeWebhookBaseUrl(env: NodeJS.ProcessEnv): string | null {
  const candidate = (env.CROCHETECA_WEBHOOK_BASE_URL || env.APP_URL || '').trim();
  if (!candidate || candidate === 'MY_APP_URL') {
    return null;
  }
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

function nonEmpty(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function parseCheckoutConfig(env: NodeJS.ProcessEnv = process.env): CheckoutConfig {
  const rawMode = (env.MERCADO_PAGO_ENV || 'sandbox').trim().toLowerCase();
  const modeValid = rawMode === 'sandbox' || rawMode === 'production';
  const mode: MercadoPagoMode = rawMode === 'production' ? 'production' : 'sandbox';

  const rawPrice = env.CROCHETECA_PRICE_CENTS?.trim() ?? '';
  const hasRawPrice = rawPrice.length > 0;
  const priceCents = parsePriceCents(rawPrice);
  const priceConfigured = priceCents !== null;
  const priceSource: PriceSource = priceConfigured
    ? 'server_env'
    : hasRawPrice
    ? 'invalid'
    : 'preview_default';
  const displayAmountCents = priceConfigured
    ? priceCents
    : hasRawPrice
    ? null
    : INITIAL_PREVIEW_PRICE_CENTS;

  const productionAllowed = env.MERCADO_PAGO_ALLOW_PRODUCTION?.trim().toLowerCase() === 'true';
  const buyerAuthReady = env.CROCHETECA_BUYER_AUTH_READY?.trim().toLowerCase() === 'true';

  const canonicalPublicKey = nonEmpty(env.MERCADO_PAGO_PRODUCTION_PUBLIC_KEY);
  const canonicalAccessToken = nonEmpty(env.MERCADO_PAGO_PRODUCTION_ACCESS_TOKEN);
  // Compatibility with installations that used generic Mercado Pago names.
  // Only accept a complete live pair from one namespace, never sandbox keys
  // or conflicting partial credentials. Explicit production values take priority.
  const aliases = [
    { publicKey: nonEmpty(env.MERCADO_PAGO_PUBLIC_KEY), accessToken: nonEmpty(env.MERCADO_PAGO_ACCESS_TOKEN), webhookSecret: nonEmpty(env.MERCADO_PAGO_WEBHOOK_SECRET) },
    { publicKey: nonEmpty(env.MP_PUBLIC_KEY), accessToken: nonEmpty(env.MP_ACCESS_TOKEN), webhookSecret: nonEmpty(env.MP_WEBHOOK_SECRET) },
    { publicKey: nonEmpty(env.MERCADOPAGO_PUBLIC_KEY), accessToken: nonEmpty(env.MERCADOPAGO_ACCESS_TOKEN), webhookSecret: nonEmpty(env.MERCADOPAGO_WEBHOOK_SECRET) },
  ].filter(pair => pair.publicKey?.startsWith('APP_USR-') && pair.accessToken?.startsWith('APP_USR-') &&
    (!canonicalPublicKey || canonicalPublicKey === pair.publicKey) &&
    (!canonicalAccessToken || canonicalAccessToken === pair.accessToken));
  const distinctPairs = new Set(aliases.map(pair => JSON.stringify([pair.publicKey, pair.accessToken])));
  const alias = distinctPairs.size === 1 ? aliases[0] : undefined;
  const publicKey = mode === 'production'
    ? canonicalPublicKey ?? alias?.publicKey ?? null
    : nonEmpty(env.MERCADO_PAGO_SANDBOX_PUBLIC_KEY);
  const accessToken = mode === 'production'
    ? canonicalAccessToken ?? alias?.accessToken ?? null
    : nonEmpty(env.MERCADO_PAGO_SANDBOX_ACCESS_TOKEN);
  const matchingWebhookSecrets = new Set(aliases.map(pair => pair.webhookSecret).filter(Boolean));
  const aliasWebhook = matchingWebhookSecrets.size === 1 ? [...matchingWebhookSecrets][0] : null;
  const webhookSecret = mode === 'production'
    ? nonEmpty(env.MERCADO_PAGO_PRODUCTION_WEBHOOK_SECRET) ?? (alias ? aliasWebhook : null)
    : nonEmpty(env.MERCADO_PAGO_SANDBOX_WEBHOOK_SECRET);

  const webhookBaseUrl = normalizeWebhookBaseUrl(env);
  const hasHttpsWebhookUrl = Boolean(webhookBaseUrl && webhookBaseUrl.startsWith('https://'));
  const webhookNotificationEnabled = Boolean(webhookSecret && hasHttpsWebhookUrl);

  const productionBlocked =
    mode === 'production' && (!productionAllowed || !buyerAuthReady);

  let unavailableReason: string | null = null;
  if (!modeValid) {
    unavailableReason = 'Ambiente de pagamento inválido na configuração do servidor.';
  } else if (priceSource === 'invalid') {
    unavailableReason =
      'O valor configurado para a oferta no servidor é inválido.';
  } else if (!priceConfigured) {
    unavailableReason =
      'Valor inicial de referência exibido para pré-visualização. O checkout permanece bloqueado até a confirmação do preço oficial e das credenciais de teste no servidor.';
  } else if (productionBlocked) {
    unavailableReason =
      'O checkout em produção está bloqueado até a habilitação explícita e a vinculação de autenticação de comprador.';
  } else if (!publicKey || !accessToken) {
    unavailableReason =
      mode === 'production'
        ? 'Credenciais de produção do Mercado Pago ausentes ou incompatíveis: ' + [!publicKey ? 'Public Key' : '', !accessToken ? 'Access Token' : ''].filter(Boolean).join(' e ') + '. Confira os nomes das variáveis no servidor.'
        : 'As credenciais de teste (Sandbox) do Mercado Pago ainda não estão aplicadas no servidor.';
  } else if (mode === 'production' && (!publicKey.startsWith('APP_USR-') || !accessToken.startsWith('APP_USR-'))) {
    unavailableReason = 'As credenciais configuradas não são chaves de produção APP_USR do Mercado Pago.';
  } else if (mode === 'production' && (!webhookSecret || !hasHttpsWebhookUrl)) {
    unavailableReason =
      'A produção exige assinatura secreta e URL pública HTTPS estável configuradas para o webhook do Mercado Pago.';
  }

  return {
    mode,
    modeValid,
    priceCents,
    previewPriceCents: INITIAL_PREVIEW_PRICE_CENTS,
    displayAmountCents,
    priceSource,
    priceConfigured,
    publicKey,
    accessToken,
    webhookSecret,
    webhookBaseUrl,
    webhookNotificationEnabled,
    productionAllowed,
    buyerAuthReady,
    productionBlocked,
    checkoutEnabled: unavailableReason === null,
    unavailableReason,
  };
}

export type CredentialClassification =
  | 'present(TEST)'
  | 'present(APP_USR)'
  | 'present(OTHER)'
  | 'missing';

export interface OperatorCheckoutDiagnostic {
  mode: MercadoPagoMode;
  checkoutEnabled: boolean;
  productionBlocked: boolean;
  priceStatus: 'present' | 'invalid' | 'missing';
  publicKey: CredentialClassification;
  accessToken: CredentialClassification;
  webhookSecret: 'present' | 'missing';
  webhookActive: boolean;
  allowProduction: boolean;
  buyerAuthReady: boolean;
}

function classifyMercadoPagoKey(value: string | null): CredentialClassification {
  if (!value) return 'missing';
  if (value.startsWith('TEST-')) return 'present(TEST)';
  if (value.startsWith('APP_USR-')) return 'present(APP_USR)';
  return 'present(OTHER)';
}

/**
 * Gera diagnóstico estritamente booleano e de classificação (TEST/APP_USR/OTHER)
 * apenas para log privado do operador no servidor. Nunca inclui valores ou trechos de segredos.
 */
export function getOperatorCheckoutDiagnostic(
  env: NodeJS.ProcessEnv = process.env
): OperatorCheckoutDiagnostic {
  const cfg = parseCheckoutConfig(env);
  return {
    mode: cfg.mode,
    checkoutEnabled: cfg.checkoutEnabled,
    productionBlocked: cfg.productionBlocked,
    priceStatus:
      cfg.priceSource === 'server_env'
        ? 'present'
        : cfg.priceSource === 'invalid'
        ? 'invalid'
        : 'missing',
    publicKey: classifyMercadoPagoKey(cfg.publicKey),
    accessToken: classifyMercadoPagoKey(cfg.accessToken),
    webhookSecret: cfg.webhookSecret ? 'present' : 'missing',
    webhookActive: cfg.webhookNotificationEnabled,
    allowProduction: cfg.productionAllowed,
    buyerAuthReady: cfg.buyerAuthReady,
  };
}

export function formatOperatorCheckoutDiagnosticLine(
  diag: OperatorCheckoutDiagnostic
): string {
  return (
    `[Crochela Checkout] mode=${diag.mode} enabled=${diag.checkoutEnabled} ` +
    `productionBlocked=${diag.productionBlocked} price=${diag.priceStatus} ` +
    `publicKey=${diag.publicKey} accessToken=${diag.accessToken} ` +
    `webhookSecret=${diag.webhookSecret} webhookActive=${diag.webhookActive} ` +
    `allowProd=${diag.allowProduction} buyerAuthReady=${diag.buyerAuthReady}`
  );
}

export function getPublicCheckoutConfig(config: CheckoutConfig): PublicCheckoutConfig {
  return {
    configured: config.checkoutEnabled,
    mode: config.mode,
    productionBlocked: config.productionBlocked,
    priceConfigured: config.priceConfigured,
    priceSource: config.priceSource,
    previewAmountCents: config.previewPriceCents,
    // Quando configurado no servidor, o preço real (amountCents) prevalece em displayAmountCents.
    amountCents: config.priceCents,
    displayAmountCents: config.displayAmountCents,
    currency: 'BRL',
    publicKey: config.checkoutEnabled ? config.publicKey : null,
    webhookActive: config.webhookNotificationEnabled,
    unavailableReason: config.unavailableReason,
    offer: {
      title: 'Acesso completo à Crochela',
      paymentTypeLabel: 'Pagamento único em BRL (sem assinatura)',
    },
  };
}

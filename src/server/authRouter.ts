import {isFeedbackReason} from '../wellbeing.ts';
import { EXTRAS, isPdfExtra, pdfExtraReady, pdfExtraDirectory } from './extras.ts';
import { extraContent } from './extraContent.ts';
import crypto from 'node:crypto';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response, type Router } from 'express';
import { normalizeEmail, verifyPassword, type SessionLookupResult, type SqliteAppStore } from './appStore.ts';
import type { OrderStore } from './orderStore.ts';

export const USER_SESSION_COOKIE_NAME = 'crocheteca_user_sid';
const BUYER_COOKIE_NAME = 'crocheteca_buyer_sid';
const BONUS_PDFS = [
  { title: 'Paletas para sua próxima peça', file: 'bonus-paletas-de-cores.pdf', cover: '/quiz-presentes/paletas.webp' },
  { title: 'Guia rápido de fios e agulhas', file: 'bonus-guia-fios-e-agulhas.pdf', cover: '/quiz-presentes/fios-e-agulhas.webp' },
  { title: 'SOS Crochê', file: 'bonus-sos-croche.pdf', cover: '/quiz-presentes/sos-croche.webp' },
];
const bonusDirectory = path.resolve(process.cwd(), 'private/bonus-pdfs');

export interface AuthenticatedRequest extends Request {
  authSession?: SessionLookupResult;
}

export interface AuthRouterOptions {
  appStore: SqliteAppStore;
  orderStore: OrderStore;
  checkoutSessionSecret: string;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) continue;
    const name = part.slice(0, eqIndex).trim();
    const val = part.slice(eqIndex + 1).trim();
    if (name) {
      try {
        result[name] = decodeURIComponent(val);
      } catch {
        result[name] = val;
      }
    }
  }
  return result;
}

function isHttpsRequest(req: Request): boolean {
  if (req.secure) return true;
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string') {
    return proto.split(',')[0].trim().toLowerCase() === 'https';
  }
  return false;
}

function setUserSessionCookie(req: Request, res: Response, token: string): void {
  const maxAge = 30 * 24 * 60 * 60;
  const base = `${USER_SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Max-Age=${maxAge}`;
  if (isHttpsRequest(req)) {
    res.setHeader('Set-Cookie', `${base}; SameSite=None; Secure; Partitioned`);
  } else {
    res.setHeader('Set-Cookie', `${base}; SameSite=Lax`);
  }
}

function clearUserSessionCookie(req: Request, res: Response): void {
  const base = `${USER_SESSION_COOKIE_NAME}=; Path=/; HttpOnly; Max-Age=0`;
  if (isHttpsRequest(req)) {
    res.setHeader('Set-Cookie', `${base}; SameSite=None; Secure; Partitioned`);
  } else {
    res.setHeader('Set-Cookie', `${base}; SameSite=Lax`);
  }
}

function constantTimeHexMatch(aHex: string, bHex: string): boolean {
  if (aHex.length !== bHex.length || !/^[a-f0-9]+$/i.test(aHex) || !/^[a-f0-9]+$/i.test(bHex)) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(aHex, 'hex'), Buffer.from(bHex, 'hex'));
}

function verifySignedBuyerCookie(
  cookieHeader: string | undefined,
  secret: string
): string | null {
  const cookies = parseCookies(cookieHeader);
  const raw = cookies[BUYER_COOKIE_NAME];
  if (!raw) return null;
  const dotIndex = raw.lastIndexOf('.');
  if (dotIndex <= 0) return null;
  const sessionId = raw.slice(0, dotIndex);
  const sig = raw.slice(dotIndex + 1);
  if (!/^[a-f0-9-]{16,64}$/i.test(sessionId)) return null;
  const expected = crypto.createHmac('sha256', secret).update(`sid:${sessionId}`).digest('hex');
  return constantTimeHexMatch(sig, expected) ? sessionId : null;
}

function verifyOrderTokenForOrder(
  token: string,
  orderId: string,
  buyerSessionHash: string,
  secret: string
): boolean {
  const dotIndex = token.lastIndexOf('.');
  if (dotIndex <= 0) return false;
  const tokenOrderId = token.slice(0, dotIndex);
  const sig = token.slice(dotIndex + 1);
  if (tokenOrderId !== orderId) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`order:${orderId}:${buyerSessionHash}`)
    .digest('hex');
  return constantTimeHexMatch(sig, expected);
}

function isValidEmail(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return trimmed.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

function extractSessionToken(req: Request): string | null {
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[USER_SESSION_COOKIE_NAME];
  if (cookieToken && cookieToken.trim()) {
    return cookieToken.trim();
  }
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
    const bearer = auth.slice('Bearer '.length).trim();
    if (bearer) return bearer;
  }
  return null;
}

export function isSameOriginMutationAllowed(req: Request): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (!host || typeof host !== 'string') return false;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host.toLowerCase() === host.split(',')[0].trim().toLowerCase();
  } catch {
    return false;
  }
}

export function createRequirePaidUserMiddleware(appStore: SqliteAppStore) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' && req.method !== 'HEAD' && !isSameOriginMutationAllowed(req)) {
      res.status(403).json({ error: 'Origem da requisição não autorizada.' });
      return;
    }

    const token = extractSessionToken(req);
    if (!token) {
      res.status(401).json({ error: 'Faça login para acessar sua Crochela.' });
      return;
    }

    const lookup = appStore.lookupSession(token);
    if (!lookup) {
      res.status(401).json({ error: 'Sua sessão expirou. Entre novamente.' });
      return;
    }

    if (!lookup.hasPaidAccess) {
      res.status(403).json({
        error:
          'Sua conta ainda não possui acesso pago liberado. Conclua a compra ou recupere seu acesso pelo código do pedido.',
      });
      return;
    }

    req.authSession = lookup;
    next();
  };
}

export function createAuthAndSyncRouter(options: AuthRouterOptions): Router {
  const router = express.Router();
  const { appStore, orderStore, checkoutSessionSecret } = options;
  const requirePaidUser = createRequirePaidUserMiddleware(appStore);

  router.use(express.json({ limit: '5mb' }));

  const tryClaimVerifiedOrder = (
    userId: string,
    orderIdRaw: unknown,
    orderTokenRaw: unknown,
    req: Request
  ): { claimed: boolean; reason?: string } => {
    const orderId = typeof orderIdRaw === 'string' ? orderIdRaw.trim() : '';
    if (!orderId) return { claimed: false };

    const order = orderStore.getById(orderId);
    if (!order || !order.accessGranted) {
      return { claimed: false, reason: 'Pedido não encontrado ou ainda não aprovado.' };
    }

    const buyerSessionId = verifySignedBuyerCookie(req.headers.cookie, checkoutSessionSecret);
    const cookieMatches =
      buyerSessionId !== null &&
      crypto.createHash('sha256').update(buyerSessionId).digest('hex') === order.buyerSessionHash;

    const orderToken = typeof orderTokenRaw === 'string' ? orderTokenRaw.trim() : '';
    const tokenMatches =
      orderToken !== '' &&
      verifyOrderTokenForOrder(orderToken, order.id, order.buyerSessionHash, checkoutSessionSecret);

    if (!cookieMatches && !tokenMatches) {
      return {
        claimed: false,
        reason: 'Sessão do pagamento não confere com este navegador.',
      };
    }

    appStore.recordApprovedEntitlement({
      orderId: order.id,
      externalReference: order.externalReference,
      mpPaymentId: order.mpPaymentId,
      environment: order.environment,
    });
    const claimed = appStore.claimOrderForUser(order.id, userId);
    return claimed
      ? { claimed: true }
      : { claimed: false, reason: 'Este pedido já está vinculado a outra conta.' };
  };

  router.get('/api/extras', requirePaidUser, (req: AuthenticatedRequest, res: Response) => {
    res.setHeader('Cache-Control', 'private, no-store');
    const ids = new Set(appStore.getActiveOrderIdsForUser(req.authSession!.user.id).flatMap(id => {
      const order = orderStore.getById(id);
      return order?.accessGranted ? order.extras.map(x=>x.id) : [];
    }));
    res.json({
      bonuses: BONUS_PDFS.map(({ title, file, cover }) => ({ title, cover, downloadUrl: `/api/extras/bonus/${file}` })),
      extras: EXTRAS.filter(x=>req.authSession!.isAdmin || ids.has(x.id)).map(x=>({...x, entries: extraContent(x.id), ...(pdfExtraReady(x.id) ? { downloadUrl: `/api/extras/paid/${x.id}` } : {})})),
    });
  });

  // Only the explicitly allowlisted cover is public; paid files remain private.
  router.get('/api/extras/cover/:id', (req, res) => {
    const id = String(req.params.id);
    if (!isPdfExtra(id) || !pdfExtraReady(id)) { res.sendStatus(404); return; }
    res.setHeader('Cache-Control','public, max-age=3600');
    res.sendFile(path.join(pdfExtraDirectory(id),'cover.webp'));
  });

  router.get('/api/extras/paid/:id', requirePaidUser, (req: AuthenticatedRequest, res: Response) => {
    const id = String(req.params.id);
    if (!isPdfExtra(id) || !pdfExtraReady(id)) { res.sendStatus(404); return; }
    const authorized = req.authSession!.isAdmin || appStore.getActiveOrderIdsForUser(req.authSession!.user.id).some(orderId => {
      const order = orderStore.getById(orderId);
      return Boolean(order?.accessGranted && order.extras.some(x => x.id === id));
    });
    if (!authorized) { res.sendStatus(403); return; }
    res.setHeader('Cache-Control', 'private, no-store');
    res.download(path.join(pdfExtraDirectory(id),'material.pdf'), `${id}.pdf`);
  });

  router.get('/api/extras/bonus/:file', requirePaidUser, (req, res) => {
    const bonus = BONUS_PDFS.find(item => item.file === req.params.file);
    if (!bonus) {
      res.sendStatus(404);
      return;
    }
    res.setHeader('Cache-Control', 'private, no-store');
    res.download(path.join(bonusDirectory, bonus.file), bonus.file);
  });

  router.get('/api/auth/session', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractSessionToken(req);
    if (!token) {
      res.json({
        authenticated: false,
        hasPaidAccess: false,
        user: null,
        entitlement: null,
      });
      return;
    }

    const lookup = appStore.lookupSession(token);
    if (!lookup) {
      res.json({
        authenticated: false,
        hasPaidAccess: false,
        user: null,
        entitlement: null,
      });
      return;
    }

    res.json({
      authenticated: true,
      hasPaidAccess: lookup.hasPaidAccess,
      isAdmin: lookup.isAdmin,
      user: lookup.user,
      entitlement: lookup.entitlement
        ? {
            externalReference: lookup.entitlement.externalReference,
            environment: lookup.entitlement.environment,
            grantedAt: lookup.entitlement.grantedAt,
          }
        : null,
    });
  });

  router.post('/api/auth/register', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isSameOriginMutationAllowed(req)) {
      res.status(403).json({ error: 'Origem da requisição não autorizada.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Informe seu nome (mínimo 2 letras).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Informe um e-mail válido.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'A senha precisa ter pelo menos 6 caracteres.' });
      return;
    }

    if (appStore.isReservedAdminEmail(email)) {
      res.status(403).json({ error: 'Use o acesso configurado pelo administrador.' });
      return;
    }
    const existing = appStore.getUserByEmail(email);
    if (existing) {
      res.status(409).json({
        error: 'Este e-mail já possui cadastro. Faça login ou recupere sua senha.',
      });
      return;
    }

    const user = appStore.createUser({ email, name, password });

    if (body.orderId) {
      tryClaimVerifiedOrder(user.id, body.orderId, body.orderToken, req);
    }

    const sessionToken = appStore.createSession(user.id);
    setUserSessionCookie(req, res, sessionToken);
    const entitlement = appStore.getActiveEntitlementForUser(user.id);

    res.status(201).json({
      authenticated: true,
      hasPaidAccess: entitlement !== null,
      user,
      entitlement: entitlement
        ? {
            externalReference: entitlement.externalReference,
            environment: entitlement.environment,
            grantedAt: entitlement.grantedAt,
          }
        : null,
    });
  });

  router.post('/api/auth/login', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isSameOriginMutationAllowed(req)) {
      res.status(403).json({ error: 'Origem da requisição não autorizada.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Informe seu e-mail e sua senha.' });
      return;
    }

    const existing = appStore.getUserByEmail(email);
    if (!existing) {
      res.status(401).json({ error: 'E-mail ou senha incorretos.' });
      return;
    }

    // Verifica senha com scrypt + timingSafeEqual
    const parts = existing.passwordHash.split(':');
    let passwordMatches = false;
    if (parts.length === 2) {
      const [salt, expectedHex] = parts;
      const derived = crypto.scryptSync(password, salt, 64);
      const expectedBuf = Buffer.from(expectedHex, 'hex');
      if (derived.length === expectedBuf.length) {
        passwordMatches = crypto.timingSafeEqual(derived, expectedBuf);
      }
    }

    if (!passwordMatches) {
      res.status(401).json({ error: 'E-mail ou senha incorretos.' });
      return;
    }

    if (body.orderId) {
      tryClaimVerifiedOrder(existing.id, body.orderId, body.orderToken, req);
    }

    const sessionToken = appStore.createSession(existing.id);
    setUserSessionCookie(req, res, sessionToken);
    const entitlement = appStore.getActiveEntitlementForUser(existing.id);

    res.json({
      authenticated: true,
      hasPaidAccess: appStore.isAdminUser(existing.id) || entitlement !== null,
      isAdmin: appStore.isAdminUser(existing.id),
      user: {
        id: existing.id,
        email: existing.email,
        name: existing.name,
        createdAt: existing.createdAt,
      },
      entitlement: entitlement
        ? {
            externalReference: entitlement.externalReference,
            environment: entitlement.environment,
            grantedAt: entitlement.grantedAt,
          }
        : null,
    });
  });

  router.post('/api/auth/logout', (req: Request, res: Response) => {
    if (!isSameOriginMutationAllowed(req)) {
      res.status(403).json({ error: 'Origem da requisição não autorizada.' });
      return;
    }
    const token = extractSessionToken(req);
    if (token) {
      appStore.deleteSession(token);
    }
    clearUserSessionCookie(req, res);
    res.json({ ok: true });
  });

  router.post('/api/auth/claim-order', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isSameOriginMutationAllowed(req)) {
      res.status(403).json({ error: 'Origem da requisição não autorizada.' });
      return;
    }

    const token = extractSessionToken(req);
    const lookup = token ? appStore.lookupSession(token) : null;
    if (!lookup) {
      res.status(401).json({ error: 'Entre ou crie sua conta para vincular o pedido.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const result = tryClaimVerifiedOrder(lookup.user.id, body.orderId, body.orderToken, req);
    if (!result.claimed) {
      res.status(403).json({
        error: result.reason || 'Não foi possível validar este pedido para a sua conta.',
      });
      return;
    }

    const entitlement = appStore.getActiveEntitlementForUser(lookup.user.id);
    res.json({
      hasPaidAccess: lookup.isAdmin || entitlement !== null,
      entitlement: entitlement
        ? {
            externalReference: entitlement.externalReference,
            environment: entitlement.environment,
            grantedAt: entitlement.grantedAt,
          }
        : null,
    });
  });

  // Bound recovery attempts, including external checkout receipt codes.
  const recoveryAttempts = new Map<string, { count: number; until: number }>();
  const allowRecovery = (key: string, limit: number): boolean => {
    const now=Date.now();
    let entry=recoveryAttempts.get(key);
    if (!entry || entry.until <= now) {
      if (recoveryAttempts.size >= 10000) {
        for (const [k,v] of recoveryAttempts) if (v.until <= now) recoveryAttempts.delete(k);
        if (recoveryAttempts.size >= 10000) return false;
      }
      entry={count:0,until:now+15*60*1000};
      recoveryAttempts.set(key,entry);
    }
    return ++entry.count <= limit;
  };
  router.post('/api/auth/recover', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isSameOriginMutationAllowed(req)) {
      res.status(403).json({ error: 'Origem da requisição não autorizada.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email : '';
    const referenceOrPaymentId =
      typeof body.referenceOrPaymentId === 'string' ? body.referenceOrPaymentId.trim() : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    const name = typeof body.name === 'string' && body.name.trim().length >= 2
      ? body.name.trim()
      : 'Artesã Crochela';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Informe o e-mail usado na compra.' });
      return;
    }
    if (referenceOrPaymentId.length < 4) {
      res.status(400).json({
        error: 'Informe o código do pedido ou ID do pagamento Mercado Pago.',
      });
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: 'A nova senha precisa ter pelo menos 6 caracteres.' });
      return;
    }

    if (appStore.isReservedAdminEmail(email)) {
      res.status(403).json({ error: 'O acesso do administrador é configurado na hospedagem.' });
      return;
    }
    const ip=req.ip || 'unknown';
    if (!allowRecovery('ip:'+ip,30) || !allowRecovery('email:'+normalizeEmail(email),8)) {
      res.status(429).json({error:'Muitas tentativas. Tente novamente em 15 minutos.'});
      return;
    }
    const ent = appStore.findApprovedEntitlementForRecovery(email, referenceOrPaymentId);
    if (!ent) {
      res.status(403).json({
        error:
          'Não encontramos um pagamento aprovado combinando esse e-mail e esse código do pedido.',
      });
      return;
    }

    const emailNorm = normalizeEmail(email);
    let user = appStore.getUserByEmail(emailNorm);
    if (user) {
      if (ent.orderId.startsWith('cakto:') || ent.orderId.startsWith('hotmart:')) {
        // A receipt must not reset an existing account password. Require its credential.
        if (!verifyPassword(newPassword,user.passwordHash)) {
          const provider = ent.orderId.startsWith('hotmart:') ? 'Hotmart' : 'Cakto';
          res.status(403).json({error:`Para vincular uma compra ${provider} a uma conta existente, informe a senha atual. / Para vincular una compra de ${provider} a una cuenta existente, introduce tu contraseña actual.`});
          return;
        }
      } else {
        appStore.updateUserPassword(user.id, newPassword);
      }
    } else {
      const created = appStore.createUser({ email: emailNorm, name, password: newPassword });
      user = { ...created, passwordHash: '' };
    }

    const claimed = appStore.claimOrderForUser(ent.orderId, user.id);
    if (!claimed) {res.status(403).json({error:'Não foi possível vincular este pedido.'});return;}

    const sessionToken = appStore.createSession(user.id);
    setUserSessionCookie(req, res, sessionToken);

    res.json({
      authenticated: true,
      hasPaidAccess: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      },
      entitlement: {
        externalReference: ent.externalReference,
        environment: ent.environment,
        grantedAt: ent.grantedAt,
      },
    });
  });

  router.get('/api/app/feedback',requirePaidUser,(req:AuthenticatedRequest,res:Response)=>{
    res.setHeader('Cache-Control','no-store');res.json({feedback:appStore.getFeedback(req.authSession!.user.id)});
  });
  router.post('/api/app/feedback',requirePaidUser,(req:AuthenticatedRequest,res:Response)=>{
    const {reason,note=''}=req.body??{};
    if(!isFeedbackReason(reason)||typeof note!=='string'||note.length>500){res.status(400).json({error:'Resposta inválida.'});return;}
    appStore.saveFeedback(req.authSession!.user.id,reason,note.trim());res.json({ok:true});
  });
  router.get('/api/admin/feedback',requirePaidUser,(req:AuthenticatedRequest,res:Response)=>{
    res.setHeader('Cache-Control','no-store');if(!req.authSession!.isAdmin){res.status(403).json({error:'Acesso restrito.'});return;}res.json({feedback:appStore.listFeedback()});
  });
  router.get('/api/app/sync', requirePaidUser, (req: AuthenticatedRequest, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const userId = req.authSession!.user.id;
    const synced = appStore.getSyncData(userId);
    res.json({
      data: synced?.payload ?? null,
      updatedAt: synced?.updatedAt ?? null,
    });
  });

  router.put('/api/app/sync', requirePaidUser, (req: AuthenticatedRequest, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const userId = req.authSession!.user.id;
    const body = (req.body ?? {}) as { data?: unknown };
    if (!body || typeof body.data !== 'object' || body.data === null || Array.isArray(body.data)) {
      res.status(400).json({ error: 'Formato de dados de sincronização inválido.' });
      return;
    }

    const serializedSize = Buffer.byteLength(JSON.stringify(body.data), 'utf8');
    if (serializedSize > 3_500_000) {
      res.status(413).json({
        error: 'O tamanho total dos dados com fotos ultrapassou o limite de sincronização (3,5 MB).',
      });
      return;
    }

    const updatedAt = appStore.saveSyncData(userId, body.data);
    res.json({ ok: true, updatedAt });
  });

  return router;
}

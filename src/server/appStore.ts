import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { HotmartOrder } from './hotmartPurchase.ts';
import type { MercadoPagoMode } from './config.ts';

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface EntitlementRecord {
  id: string;
  userId: string | null;
  orderId: string;
  externalReference: string;
  mpPaymentId: string | null;
  payerEmailNorm: string | null;
  environment: MercadoPagoMode;
  status: 'active' | 'revoked';
  grantedAt: string;
}

export interface SessionLookupResult {
  user: UserRecord;
  hasPaidAccess: boolean;
  entitlement: EntitlementRecord | null;
  isAdmin: boolean;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex || !/^[a-f0-9]+$/i.test(expectedHex)) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

interface SqlUserRow {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: string;
  updated_at: string;
}

interface SqlEntitlementRow {
  id: string;
  user_id: string | null;
  order_id: string;
  external_reference: string;
  mp_payment_id: string | null;
  payer_email_norm: string | null;
  environment: MercadoPagoMode;
  status: 'active' | 'revoked';
  granted_at: string;
}

function mapUser(row: SqlUserRow): UserRecord {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    createdAt: row.created_at,
  };
}

function mapEntitlement(row: SqlEntitlementRow): EntitlementRecord {
  return {
    id: row.id,
    userId: row.user_id,
    orderId: row.order_id,
    externalReference: row.external_reference,
    mpPaymentId: row.mp_payment_id,
    payerEmailNorm: row.payer_email_norm,
    environment: row.environment,
    status: row.status,
    grantedAt: row.granted_at,
  };
}

export class SqliteAppStore {
  private readonly db: DatabaseSync;
  private adminUserId: string | null = null;
  private adminEmail: string | null = null;

  constructor(dbPath: string) {
    if (dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    if (dbPath !== ':memory:') {
      this.db.exec('PRAGMA journal_mode = WAL;');
    }
    this.db.exec('PRAGMA busy_timeout = 5000;');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions (user_id);

      CREATE TABLE IF NOT EXISTS pending_order_emails (
        order_id TEXT PRIMARY KEY,
        payer_email_norm TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS entitlements (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        order_id TEXT NOT NULL UNIQUE,
        external_reference TEXT NOT NULL,
        mp_payment_id TEXT,
        payer_email_norm TEXT,
        environment TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        granted_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_entitlements_user ON entitlements (user_id);
      CREATE INDEX IF NOT EXISTS idx_entitlements_email ON entitlements (payer_email_norm);
      CREATE INDEX IF NOT EXISTS idx_entitlements_ref ON entitlements (external_reference);
      CREATE INDEX IF NOT EXISTS idx_entitlements_mp_id ON entitlements (mp_payment_id);

      CREATE TABLE IF NOT EXISTS user_sync_data (
        user_id TEXT PRIMARY KEY,
        payload_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_feedback (
        user_id TEXT PRIMARY KEY,
        reason TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS hotmart_orders (
        id TEXT PRIMARY KEY, status TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS cakto_orders (
        id TEXT PRIMARY KEY, reference TEXT NOT NULL, status TEXT NOT NULL,
        currency TEXT NOT NULL, gross_cents INTEGER, fee_cents INTEGER, producer_cents INTEGER,
        payment_method TEXT, country TEXT, updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS ai_usage (
        user_id TEXT NOT NULL,
        usage_date TEXT NOT NULL,
        count INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (user_id, usage_date)
      );
    `);
    // The order store is initialized first in the server. Repair interrupted
    // payment callbacks without touching existing grants, users or progress.
    this.reconcileApprovedOrders();
  }

  private reconcileApprovedOrders(): void {
    const ordersTable = this.db.prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'orders'"
    ).get();
    if (!ordersTable) return;

    const missing = this.db.prepare(`
      SELECT o.id, o.external_reference, o.mp_payment_id
      FROM orders o
      LEFT JOIN entitlements e ON e.order_id = o.id
      WHERE o.environment = 'production'
        AND o.access_granted = 1
        AND o.mp_payment_id IS NOT NULL
        AND e.order_id IS NULL
    `).all() as { id: string; external_reference: string; mp_payment_id: string }[];

    for (const order of missing) {
      this.recordApprovedEntitlement({
        orderId: order.id,
        externalReference: order.external_reference,
        mpPaymentId: order.mp_payment_id,
        environment: 'production',
      });
    }

    // An already-created account may predate a recovered payment. Never
    // overwrite an existing ownership link or reactivate a revoked grant.
    this.db.exec(`
      UPDATE entitlements
      SET user_id = (SELECT u.id FROM users u WHERE u.email = entitlements.payer_email_norm)
      WHERE user_id IS NULL AND status = 'active' AND environment = 'production' AND order_id NOT LIKE 'cakto:%' AND order_id NOT LIKE 'hotmart:%'
        AND EXISTS (SELECT 1 FROM users u WHERE u.email = entitlements.payer_email_norm)
    `);
    if (missing.length) console.info('[Access] Reconciled approved production orders:', missing.length);
  }

  // Only a deployment operator with access to server secrets can provision the administrator.
  configureAdmin(emailRaw: string | undefined, password: string | undefined): boolean {
    const email = normalizeEmail(emailRaw ?? '');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length < 16 || password.length > 128) {
      return false;
    }
    this.db.exec('BEGIN IMMEDIATE;');
    try {
      const existing = this.getUserByEmail(email);
      const user = existing ?? this.createUser({ email, name: 'Administrador', password });
      // Never grant admin rights to a previously registered, unverified password or session.
      if (existing && !verifyPassword(password, existing.passwordHash)) this.updateUserPassword(user.id, password);
      this.db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
      this.db.exec('COMMIT;');
      this.adminUserId = user.id;
      this.adminEmail = email;
      return true;
    } catch (error) {
      this.db.exec('ROLLBACK;');
      throw error;
    }
  }

  isAdminUser(userId: string): boolean {
    return this.adminUserId !== null && this.adminUserId === userId;
  }

  isReservedAdminEmail(email: string): boolean {
    return this.adminEmail !== null && normalizeEmail(email) === this.adminEmail;
  }

  recordPendingOrderEmail(orderId: string, payerEmail: string | undefined): void {
    const emailNorm = payerEmail ? normalizeEmail(payerEmail) : '';
    if (!emailNorm) return;
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO pending_order_emails (order_id, payer_email_norm, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(order_id) DO UPDATE SET payer_email_norm = excluded.payer_email_norm, updated_at = excluded.updated_at`
      )
      .run(orderId, emailNorm, now);
  }

  // Keep provider-specific financial data separate from BRL Mercado Pago orders.
  applyCaktoOrder(input: {
    id: string; reference: string; email: string; status: 'paid' | 'refunded' | 'chargedback' | 'refused' | 'waiting_payment';
    grossCents: number | null; feeCents: number | null; producerCents: number | null;
    currency: string; method: string | null; country: string | null;
  }): void {
    const key = 'cakto:' + input.id;
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const existing = this.db.prepare('SELECT status FROM cakto_orders WHERE id = ?').get(key) as {status:string} | undefined;
      // Late or duplicate approval must not reinstate a refunded/disputed order.
      if (existing && (['refunded','chargedback'].includes(existing.status) ||
          (existing.status === 'paid' && ['refused','waiting_payment'].includes(input.status)))) {
        this.db.exec('COMMIT');
        return;
      }
      this.db.prepare(`
        INSERT INTO cakto_orders (id,reference,status,currency,gross_cents,fee_cents,producer_cents,payment_method,country,updated_at)
        VALUES (?,?,?,?,?,?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET status=excluded.status,
          gross_cents=COALESCE(excluded.gross_cents,cakto_orders.gross_cents),
          fee_cents=COALESCE(excluded.fee_cents,cakto_orders.fee_cents),
          producer_cents=COALESCE(excluded.producer_cents,cakto_orders.producer_cents),
          payment_method=COALESCE(excluded.payment_method,cakto_orders.payment_method),
          country=COALESCE(excluded.country,cakto_orders.country),updated_at=excluded.updated_at
      `).run(key,input.reference,input.status,input.currency,input.grossCents,input.feeCents,input.producerCents,input.method,input.country,new Date().toISOString());
      if (input.status === 'paid') {
        // Existing app entitlement workflow; no browser redirect can grant access.
        this.recordApprovedEntitlement({orderId:key,externalReference:'cakto:'+input.reference,
          mpPaymentId:null,payerEmail:input.email,environment:'production'});
      } else if (input.status === 'refunded' || input.status === 'chargedback') {
        this.db.prepare("UPDATE entitlements SET status='revoked' WHERE order_id=?").run(key);
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  applyHotmartOrder(input: HotmartOrder): void {
    const key = 'hotmart:' + input.id;
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const existing = this.db.prepare('SELECT status FROM hotmart_orders WHERE id = ?')
        .get(key) as {status:string} | undefined;
      // Revocations are terminal even if a stale approval is retried later.
      // Repeated approvals may not overwrite the original buyer or binding.
      if (!existing || (existing.status === 'paid' && input.status !== 'paid')) {
        this.db.prepare(`
          INSERT INTO hotmart_orders (id,status,updated_at) VALUES (?,?,?)
          ON CONFLICT(id) DO UPDATE SET status=excluded.status, updated_at=excluded.updated_at
        `).run(key,input.status,new Date().toISOString());
        if (input.status === 'paid') {
          this.recordApprovedEntitlement({orderId:key,externalReference:key,
            mpPaymentId:null,payerEmail:input.email,environment:'production'});
        } else {
          this.db.prepare("UPDATE entitlements SET status='revoked' WHERE order_id=?").run(key);
        }
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  recordApprovedEntitlement(input: {
    orderId: string;
    externalReference: string;
    mpPaymentId: string | null;
    payerEmail?: string;
    environment: MercadoPagoMode;
  }): EntitlementRecord {
    const now = new Date().toISOString();
    let emailNorm = input.payerEmail ? normalizeEmail(input.payerEmail) : null;
    if (!emailNorm) {
      const pending = this.db
        .prepare('SELECT payer_email_norm FROM pending_order_emails WHERE order_id = ?')
        .get(input.orderId) as { payer_email_norm: string } | undefined;
      emailNorm = pending?.payer_email_norm ?? null;
    }

    let matchedUserId: string | null = null;
    if (emailNorm && !input.orderId.startsWith('cakto:') && !input.orderId.startsWith('hotmart:')) {
      const existingUser = this.db
        .prepare('SELECT id FROM users WHERE email = ?')
        .get(emailNorm) as { id: string } | undefined;
      matchedUserId = existingUser?.id ?? null;
    }

    const existingEnt = this.db
      .prepare('SELECT * FROM entitlements WHERE order_id = ?')
      .get(input.orderId) as SqlEntitlementRow | undefined;

    if (existingEnt) {
      this.db
        .prepare(
          `UPDATE entitlements SET
            mp_payment_id = COALESCE(?, mp_payment_id),
            payer_email_norm = COALESCE(?, payer_email_norm),
            user_id = COALESCE(user_id, ?)
           WHERE order_id = ?`
        )
        .run(input.mpPaymentId, emailNorm, matchedUserId, input.orderId);
      const updated = this.db
        .prepare('SELECT * FROM entitlements WHERE order_id = ?')
        .get(input.orderId) as unknown as SqlEntitlementRow;
      return mapEntitlement(updated);
    }

    const id = crypto.randomUUID();
    this.db
      .prepare(
        `INSERT INTO entitlements (
          id, user_id, order_id, external_reference, mp_payment_id,
          payer_email_norm, environment, status, granted_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?)`
      )
      .run(
        id,
        matchedUserId,
        input.orderId,
        input.externalReference,
        input.mpPaymentId,
        emailNorm,
        input.environment,
        now
      );

    const created = this.db
      .prepare('SELECT * FROM entitlements WHERE id = ?')
      .get(id) as unknown as SqlEntitlementRow;
    return mapEntitlement(created);
  }

  getUserByEmail(email: string): (UserRecord & { passwordHash: string }) | null {
    const row = this.db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(normalizeEmail(email)) as SqlUserRow | undefined;
    if (!row) return null;
    return {
      ...mapUser(row),
      passwordHash: row.password_hash,
    };
  }

  getUserById(userId: string): UserRecord | null {
    const row = this.db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(userId) as SqlUserRow | undefined;
    return row ? mapUser(row) : null;
  }

  createUser(input: { email: string; name: string; password: string }): UserRecord {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const emailNorm = normalizeEmail(input.email);
    const passwordHash = hashPassword(input.password);

    this.db
      .prepare(
        `INSERT INTO users (id, email, name, password_hash, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(id, emailNorm, input.name.trim(), passwordHash, now, now);

    // Vincula automaticamente compras aprovadas anteriores feitas com este mesmo e-mail
    this.db
      .prepare(
        `UPDATE entitlements SET user_id = ? WHERE user_id IS NULL AND payer_email_norm = ? AND status = 'active' AND order_id NOT LIKE 'cakto:%' AND order_id NOT LIKE 'hotmart:%'`
      )
      .run(id, emailNorm);

    return {
      id,
      email: emailNorm,
      name: input.name.trim(),
      createdAt: now,
    };
  }

  updateUserPassword(userId: string, newPassword: string): void {
    const now = new Date().toISOString();
    const passwordHash = hashPassword(newPassword);
    this.db
      .prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?')
      .run(passwordHash, now, userId);
  }

  claimOrderForUser(orderId: string, userId: string): EntitlementRecord | null {
    const ent = this.db
      .prepare('SELECT * FROM entitlements WHERE order_id = ? AND status = ?')
      .get(orderId, 'active') as SqlEntitlementRow | undefined;
    if (!ent) return null;
    if (ent.user_id && ent.user_id !== userId) {
      return null;
    }
    this.db
      .prepare('UPDATE entitlements SET user_id = ? WHERE id = ?')
      .run(userId, ent.id);
    const updated = this.db
      .prepare('SELECT * FROM entitlements WHERE id = ?')
      .get(ent.id) as unknown as SqlEntitlementRow;
    return mapEntitlement(updated);
  }

  findApprovedEntitlementForRecovery(
    email: string,
    referenceOrPaymentId: string
  ): EntitlementRecord | null {
    const emailNorm = normalizeEmail(email);
    const refTrim = referenceOrPaymentId.trim();
    if (!emailNorm || !refTrim) return null;

    const ent = this.db
      .prepare(
        `SELECT * FROM entitlements
         WHERE status = 'active'
           AND (
             (order_id NOT LIKE 'hotmart:%' AND (external_reference = ? OR mp_payment_id = ?))
             OR (order_id LIKE 'cakto:%' AND payer_email_norm = ? AND (order_id = ? OR external_reference = ?))
             OR (order_id LIKE 'hotmart:%' AND payer_email_norm = ? AND order_id = ?)
           )
         LIMIT 1`
      )
      .get(refTrim, refTrim, emailNorm, 'cakto:' + refTrim, 'cakto:' + refTrim, emailNorm, 'hotmart:' + refTrim.toUpperCase()) as SqlEntitlementRow | undefined;

    if (!ent) return null;

    // Exige que o e-mail informado confira com o e-mail do pagamento ou da conta já vinculada
    if (ent.payer_email_norm && ent.payer_email_norm === emailNorm) {
      return mapEntitlement(ent);
    }

    if (ent.user_id) {
      const owner = this.getUserById(ent.user_id);
      if (owner && normalizeEmail(owner.email) === emailNorm) {
        return mapEntitlement(ent);
      }
    }

    return null;
  }

  getActiveOrderIdsForUser(userId: string): string[] {
    return (this.db.prepare("SELECT order_id FROM entitlements WHERE user_id = ? AND status = 'active'").all(userId) as {order_id: string}[]).map(x=>x.order_id);
  }

  getActiveEntitlementForUser(userId: string): EntitlementRecord | null {
    const row = this.db
      .prepare(
        `SELECT * FROM entitlements
         WHERE user_id = ? AND status = 'active'
         ORDER BY CASE WHEN instr(external_reference, 'crocheteca_basic_') = 1 THEN 1 ELSE 0 END, granted_at DESC
         LIMIT 1`
      )
      .get(userId) as SqlEntitlementRow | undefined;
    return row ? mapEntitlement(row) : null;
  }

  createSession(userId: string, ttlDays = 30): string {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashSessionToken(rawToken);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + ttlDays * 24 * 60 * 60 * 1000).toISOString();

    this.db
      .prepare(
        `INSERT INTO sessions (token_hash, user_id, expires_at, created_at)
         VALUES (?, ?, ?, ?)`
      )
      .run(tokenHash, userId, expiresAt, now.toISOString());

    return rawToken;
  }

  lookupSession(rawToken: string): SessionLookupResult | null {
    if (!rawToken) return null;
    const tokenHash = hashSessionToken(rawToken);
    const sessionRow = this.db
      .prepare('SELECT user_id, expires_at FROM sessions WHERE token_hash = ?')
      .get(tokenHash) as { user_id: string; expires_at: string } | undefined;

    if (!sessionRow) return null;
    if (new Date(sessionRow.expires_at).getTime() <= Date.now()) {
      this.db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
      return null;
    }

    const user = this.getUserById(sessionRow.user_id);
    if (!user) return null;

    const entitlement = this.getActiveEntitlementForUser(user.id);
    return {
      user,
      hasPaidAccess: this.isAdminUser(user.id) || entitlement !== null,
      isAdmin: this.isAdminUser(user.id),
      entitlement,
    };
  }

  deleteSession(rawToken: string): void {
    if (!rawToken) return;
    const tokenHash = hashSessionToken(rawToken);
    this.db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
  }

  getSyncData(userId: string): { payload: unknown; updatedAt: string } | null {
    const row = this.db
      .prepare('SELECT payload_json, updated_at FROM user_sync_data WHERE user_id = ?')
      .get(userId) as { payload_json: string; updated_at: string } | undefined;
    if (!row) return null;
    try {
      return {
        payload: JSON.parse(row.payload_json) as unknown,
        updatedAt: row.updated_at,
      };
    } catch {
      return null;
    }
  }

  saveSyncData(userId: string, payload: unknown): string {
    const now = new Date().toISOString();
    const json = JSON.stringify(payload);
    this.db
      .prepare(
        `INSERT INTO user_sync_data (user_id, payload_json, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET payload_json = excluded.payload_json, updated_at = excluded.updated_at`
      )
      .run(userId, json, now);
    return now;
  }

  getFeedback(userId:string):{reason:string;note:string;updatedAt:string}|null {
    return (this.db.prepare('SELECT reason,note,updated_at AS updatedAt FROM user_feedback WHERE user_id=?').get(userId) as {reason:string;note:string;updatedAt:string}|undefined)??null;
  }
  saveFeedback(userId:string,reason:string,note:string):void {
    this.db.prepare('INSERT INTO user_feedback(user_id,reason,note,updated_at) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET reason=excluded.reason,note=excluded.note,updated_at=excluded.updated_at').run(userId,reason,note,new Date().toISOString());
  }
  listFeedback():{reason:string;note:string;updatedAt:string}[] {
    return this.db.prepare('SELECT reason,note,updated_at AS updatedAt FROM user_feedback ORDER BY updated_at DESC LIMIT 500').all() as {reason:string;note:string;updatedAt:string}[];
  }
  getAiUsageToday(userId: string, dateKey: string): number {
    const row = this.db
      .prepare('SELECT count FROM ai_usage WHERE user_id = ? AND usage_date = ?')
      .get(userId, dateKey) as { count: number } | undefined;
    return row?.count ?? 0;
  }

  consumeAiUsage(userId: string, dateKey: string, dailyLimit: number): {
    allowed: boolean;
    used: number;
    remaining: number;
  } {
    this.db.exec('BEGIN IMMEDIATE;');
    try {
      const current = this.getAiUsageToday(userId, dateKey);
      if (current >= dailyLimit) {
        this.db.exec('COMMIT;');
        return { allowed: false, used: current, remaining: 0 };
      }
      const next = current + 1;
      this.db
        .prepare(
          `INSERT INTO ai_usage (user_id, usage_date, count)
           VALUES (?, ?, 1)
           ON CONFLICT(user_id, usage_date) DO UPDATE SET count = count + 1`
        )
        .run(userId, dateKey);
      this.db.exec('COMMIT;');
      return {
        allowed: true,
        used: next,
        remaining: Math.max(0, dailyLimit - next),
      };
    } catch (error) {
      this.db.exec('ROLLBACK;');
      throw error;
    }
  }

  close(): void {
    this.db.close();
  }
}

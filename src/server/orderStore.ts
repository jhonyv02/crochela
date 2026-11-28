import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { OrderExtra } from './extras.ts';
import type { MercadoPagoMode } from './config.ts';

export type OrderStatus = 'aguardando' | 'aprovado' | 'recusado' | 'expirado' | 'erro';
export type PaymentMethodCategory = 'pix' | 'card';

export interface OrderRecord {
  id: string;
  externalReference: string;
  attemptKey: string;
  buyerSessionHash: string;
  environment: MercadoPagoMode;
  amountCents: number;
  extras: OrderExtra[];
  currency: 'BRL';
  paymentMethod: PaymentMethodCategory;
  mpPaymentId: string | null;
  status: OrderStatus;
  mpStatus: string | null;
  mpStatusDetail: string | null;
  pixQrCode: string | null;
  pixQrCodeBase64: string | null;
  pixExpiresAt: string | null;
  accessGranted: boolean;
  accessGrantedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  id: string;
  externalReference: string;
  attemptKey: string;
  buyerSessionHash: string;
  environment: MercadoPagoMode;
  amountCents: number;
  paymentMethod: PaymentMethodCategory;
  extras?: OrderExtra[];
}

export interface UpdateOrderPaymentInput {
  mpPaymentId: string | null;
  status: OrderStatus;
  mpStatus: string | null;
  mpStatusDetail: string | null;
  pixQrCode: string | null;
  pixQrCodeBase64: string | null;
  pixExpiresAt: string | null;
  accessGranted: boolean;
}

export interface ApplyWebhookPaymentInput {
  eventKey: string;
  mpPaymentId: string;
  orderId: string;
  status: OrderStatus;
  mpStatus: string;
  mpStatusDetail: string | null;
  accessGranted: boolean;
}

/**
 * Adaptador durável de pedidos e idempotência.
 * Em implantação com múltiplas instâncias em produção, substitua `SqliteOrderStore`
 * por uma implementação compatível conectada a banco relacional gerenciado (ex: PostgreSQL/Cloud SQL).
 */
export interface OrderStore {
  getById(id: string): OrderRecord | null;
  getByAttemptKey(attemptKey: string): OrderRecord | null;
  getByExternalReference(externalReference: string): OrderRecord | null;
  getByMpPaymentId(mpPaymentId: string): OrderRecord | null;
  createPendingAttempt(input: CreateOrderInput): OrderRecord;
  updateFromPaymentResult(orderId: string, update: UpdateOrderPaymentInput): OrderRecord;
  recordWebhookEventAndApplyPayment(input: ApplyWebhookPaymentInput): {
    duplicate: boolean;
    order: OrderRecord;
  };
  close(): void;
}

interface SqlOrderRow {
  id: string;
  external_reference: string;
  attempt_key: string;
  buyer_session_hash: string;
  environment: MercadoPagoMode;
  amount_cents: number;
  extras_json: string;
  currency: 'BRL';
  payment_method: PaymentMethodCategory;
  mp_payment_id: string | null;
  status: OrderStatus;
  mp_status: string | null;
  mp_status_detail: string | null;
  pix_qr_code: string | null;
  pix_qr_code_base64: string | null;
  pix_expires_at: string | null;
  access_granted: number;
  access_granted_at: string | null;
  created_at: string;
  updated_at: string;
}

function mapRow(row: SqlOrderRow): OrderRecord {
  return {
    id: row.id,
    externalReference: row.external_reference,
    attemptKey: row.attempt_key,
    buyerSessionHash: row.buyer_session_hash,
    environment: row.environment,
    amountCents: row.amount_cents,
    extras: JSON.parse(row.extras_json || '[]'),
    currency: row.currency,
    paymentMethod: row.payment_method,
    mpPaymentId: row.mp_payment_id,
    status: row.status,
    mpStatus: row.mp_status,
    mpStatusDetail: row.mp_status_detail,
    pixQrCode: row.pix_qr_code,
    pixQrCodeBase64: row.pix_qr_code_base64,
    pixExpiresAt: row.pix_expires_at,
    accessGranted: row.access_granted === 1,
    accessGrantedAt: row.access_granted_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SqliteOrderStore implements OrderStore {
  private readonly db: DatabaseSync;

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
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        external_reference TEXT NOT NULL UNIQUE,
        attempt_key TEXT NOT NULL UNIQUE,
        buyer_session_hash TEXT NOT NULL,
        environment TEXT NOT NULL,
        amount_cents INTEGER NOT NULL,
        currency TEXT NOT NULL,
        payment_method TEXT NOT NULL,
        mp_payment_id TEXT UNIQUE,
        status TEXT NOT NULL,
        mp_status TEXT,
        mp_status_detail TEXT,
        pix_qr_code TEXT,
        pix_qr_code_base64 TEXT,
        pix_expires_at TEXT,
        access_granted INTEGER NOT NULL DEFAULT 0,
        access_granted_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_orders_buyer_session ON orders (buyer_session_hash);

      CREATE TABLE IF NOT EXISTS webhook_events (
        event_key TEXT PRIMARY KEY,
        mp_payment_id TEXT NOT NULL,
        processed_at TEXT NOT NULL
      );
    `);
    const columns = this.db.prepare("PRAGMA table_info(orders)").all() as {name: string}[];
    if (!columns.some(c=>c.name === "extras_json")) this.db.exec("ALTER TABLE orders ADD COLUMN extras_json TEXT NOT NULL DEFAULT '[]'");
  }

  getById(id: string): OrderRecord | null {
    const row = this.db
      .prepare('SELECT * FROM orders WHERE id = ?')
      .get(id) as SqlOrderRow | undefined;
    return row ? mapRow(row) : null;
  }

  getByAttemptKey(attemptKey: string): OrderRecord | null {
    const row = this.db
      .prepare('SELECT * FROM orders WHERE attempt_key = ?')
      .get(attemptKey) as SqlOrderRow | undefined;
    return row ? mapRow(row) : null;
  }

  getByExternalReference(externalReference: string): OrderRecord | null {
    const row = this.db
      .prepare('SELECT * FROM orders WHERE external_reference = ?')
      .get(externalReference) as SqlOrderRow | undefined;
    return row ? mapRow(row) : null;
  }

  getByMpPaymentId(mpPaymentId: string): OrderRecord | null {
    const row = this.db
      .prepare('SELECT * FROM orders WHERE mp_payment_id = ?')
      .get(mpPaymentId) as SqlOrderRow | undefined;
    return row ? mapRow(row) : null;
  }

  createPendingAttempt(input: CreateOrderInput): OrderRecord {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO orders (
          id, external_reference, attempt_key, buyer_session_hash, environment,
          amount_cents, currency, payment_method, status, access_granted,
          created_at, updated_at, extras_json
        ) VALUES (?, ?, ?, ?, ?, ?, 'BRL', ?, 'aguardando', 0, ?, ?, ?)`
      )
      .run(
        input.id,
        input.externalReference,
        input.attemptKey,
        input.buyerSessionHash,
        input.environment,
        input.amountCents,
        input.paymentMethod,
        now,
        now,
        JSON.stringify(input.extras ?? [])
      );

    const created = this.getById(input.id);
    if (!created) {
      throw new Error('Falha ao persistir pedido.');
    }
    return created;
  }

  updateFromPaymentResult(orderId: string, update: UpdateOrderPaymentInput): OrderRecord {
    const now = new Date().toISOString();
    const existing = this.getById(orderId);
    if (!existing) {
      throw new Error('Pedido não encontrado para atualização.');
    }

    const nextGranted = existing.accessGranted || update.accessGranted;
    const nextGrantedAt =
      existing.accessGrantedAt ?? (nextGranted ? now : null);

    // Não regride um pedido já aprovado em notificações tardias fora de ordem
    const nextStatus: OrderStatus =
      existing.status === 'aprovado' && update.status !== 'aprovado'
        ? existing.status
        : update.status;

    this.db
      .prepare(
        `UPDATE orders SET
          mp_payment_id = COALESCE(?, mp_payment_id),
          status = ?,
          mp_status = ?,
          mp_status_detail = ?,
          pix_qr_code = COALESCE(?, pix_qr_code),
          pix_qr_code_base64 = COALESCE(?, pix_qr_code_base64),
          pix_expires_at = COALESCE(?, pix_expires_at),
          access_granted = ?,
          access_granted_at = ?,
          updated_at = ?
        WHERE id = ?`
      )
      .run(
        update.mpPaymentId,
        nextStatus,
        update.mpStatus,
        update.mpStatusDetail,
        update.pixQrCode,
        update.pixQrCodeBase64,
        update.pixExpiresAt,
        nextGranted ? 1 : 0,
        nextGrantedAt,
        now,
        orderId
      );

    const updated = this.getById(orderId);
    if (!updated) {
      throw new Error('Falha ao reler pedido atualizado.');
    }
    return updated;
  }

  recordWebhookEventAndApplyPayment(input: ApplyWebhookPaymentInput): {
    duplicate: boolean;
    order: OrderRecord;
  } {
    this.db.exec('BEGIN IMMEDIATE;');
    try {
      const seen = this.db
        .prepare('SELECT event_key FROM webhook_events WHERE event_key = ?')
        .get(input.eventKey) as { event_key: string } | undefined;

      if (seen) {
        const current = this.getById(input.orderId);
        if (!current) {
          throw new Error('Pedido não encontrado.');
        }
        this.db.exec('COMMIT;');
        return { duplicate: true, order: current };
      }

      const now = new Date().toISOString();
      this.db
        .prepare(
          'INSERT INTO webhook_events (event_key, mp_payment_id, processed_at) VALUES (?, ?, ?)'
        )
        .run(input.eventKey, input.mpPaymentId, now);

      const updated = this.updateFromPaymentResult(input.orderId, {
        mpPaymentId: input.mpPaymentId,
        status: input.status,
        mpStatus: input.mpStatus,
        mpStatusDetail: input.mpStatusDetail,
        pixQrCode: null,
        pixQrCodeBase64: null,
        pixExpiresAt: null,
        accessGranted: input.accessGranted,
      });

      this.db.exec('COMMIT;');
      return { duplicate: false, order: updated };
    } catch (error) {
      this.db.exec('ROLLBACK;');
      throw error;
    }
  }

  close(): void {
    this.db.close();
  }
}

export function getDefaultOrderDbPath(env: NodeJS.ProcessEnv = process.env): string {
  const configured = env.CROCHETECA_DB_PATH?.trim();
  if (configured) {
    return configured;
  }
  return path.join(process.cwd(), 'data', 'crocheteca-orders.db');
}

import assert from 'node:assert/strict';
import test from 'node:test';
import { SqliteAppStore, verifyPassword } from './appStore.ts';

test('admin configurado por segredo, sem pedido fictício e sem reaproveitar sessão antiga', () => {
  const store = new SqliteAppStore(':memory:');
  try {
    const email = 'admin@example.com';
    const previous = store.createUser({ email, name: 'Conta antiga', password: 'SenhaAntiga123' });
    const oldToken = store.createSession(previous.id);
    assert.equal(store.lookupSession(oldToken)?.hasPaidAccess, false);
    assert.equal(store.configureAdmin(email, 'curta'), false);
    const secret = 'Senha-de-teste-longa-123456';
    assert.equal(store.configureAdmin(email, secret), true);
    assert.equal(store.lookupSession(oldToken), null);
    const admin = store.getUserByEmail(email)!;
    assert.equal(verifyPassword(secret, admin.passwordHash), true);
    assert.equal(verifyPassword('SenhaAntiga123', admin.passwordHash), false);
    assert.equal(store.isReservedAdminEmail('ADMIN@example.com'), true);
    const session = store.lookupSession(store.createSession(admin.id))!;
    assert.equal(session.isAdmin, true);
    assert.equal(session.hasPaidAccess, true);
    assert.equal(session.entitlement, null);
    const ordinary = store.createUser({email:'cliente@example.com',name:'Cliente',password:'SenhaCliente123'});
    const ordinarySession = store.lookupSession(store.createSession(ordinary.id))!;
    assert.equal(ordinarySession.isAdmin, false);
    assert.equal(ordinarySession.hasPaidAccess, false);
  } finally { store.close(); }
});

import { useCallback, useEffect, useState } from 'react';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface AuthEntitlement {
  externalReference: string;
  environment: 'sandbox' | 'production';
  grantedAt: string;
}

export interface AuthSessionState {
  authenticated: boolean;
  hasPaidAccess: boolean;
  isAdmin?: boolean;
  user: AuthUser | null;
  entitlement: AuthEntitlement | null;
}

const EMPTY_SESSION: AuthSessionState = {
  authenticated: false,
  hasPaidAccess: false,
  user: null,
  entitlement: null,
};

export function useAuthSession() {
  const [session, setSession] = useState<AuthSessionState>(EMPTY_SESSION);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/session', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!res.ok) {
        setSession(EMPTY_SESSION);
        return EMPTY_SESSION;
      }
      const data = (await res.json()) as AuthSessionState;
      const next: AuthSessionState = {
        authenticated: Boolean(data.authenticated),
        hasPaidAccess: Boolean(data.hasPaidAccess),
        isAdmin: Boolean(data.isAdmin),
        user: data.user ?? null,
        entitlement: data.entitlement ?? null,
      };
      setSession(next);
      return next;
    } catch {
      setSession(EMPTY_SESSION);
      return EMPTY_SESSION;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (payload: { email: string; password: string; orderId?: string; orderToken?: string }) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    });
    const json = (await res.json().catch(() => ({}))) as AuthSessionState & { error?: string };
    if (!res.ok) {
      throw new Error(json.error || 'Não foi possível entrar na conta.');
    }
    const next: AuthSessionState = {
      authenticated: Boolean(json.authenticated),
      hasPaidAccess: Boolean(json.hasPaidAccess),
      isAdmin: Boolean(json.isAdmin),
      user: json.user ?? null,
      entitlement: json.entitlement ?? null,
    };
    setSession(next);
    return next;
  }, []);

  const register = useCallback(async (payload: { name: string; email: string; password: string; orderId?: string; orderToken?: string }) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    });
    const json = (await res.json().catch(() => ({}))) as AuthSessionState & { error?: string };
    if (!res.ok) {
      throw new Error(json.error || 'Não foi possível criar a conta.');
    }
    const next: AuthSessionState = {
      authenticated: Boolean(json.authenticated),
      hasPaidAccess: Boolean(json.hasPaidAccess),
      isAdmin: Boolean(json.isAdmin),
      user: json.user ?? null,
      entitlement: json.entitlement ?? null,
    };
    setSession(next);
    return next;
  }, []);

  const recoverAccess = useCallback(
    async (payload: { email: string; referenceOrPaymentId: string; newPassword: string; name?: string }) => {
      const res = await fetch('/api/auth/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as AuthSessionState & { error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'Não foi possível recuperar o acesso.');
      }
      const next: AuthSessionState = {
        authenticated: Boolean(json.authenticated),
        hasPaidAccess: Boolean(json.hasPaidAccess),
        user: json.user ?? null,
        entitlement: json.entitlement ?? null,
      };
      setSession(next);
      return next;
    },
    []
  );

  const claimOrder = useCallback(async (payload: { orderId: string; orderToken?: string | null }) => {
    const res = await fetch('/api/auth/claim-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    });
    const json = (await res.json().catch(() => ({}))) as {
      hasPaidAccess?: boolean;
      entitlement?: AuthEntitlement | null;
      error?: string;
    };
    if (!res.ok) {
      throw new Error(json.error || 'Não foi possível vincular a compra.');
    }
    setSession((prev) => ({
      ...prev,
      hasPaidAccess: Boolean(json.hasPaidAccess),
      entitlement: json.entitlement ?? prev.entitlement,
    }));
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
    } finally {
      setSession(EMPTY_SESSION);
    }
  }, []);

  return {
    session,
    loading,
    refreshSession,
    login,
    register,
    recoverAccess,
    claimOrder,
    logout,
  };
}

import { useEffect, useState } from 'react';
import { retrieveLaunchParams } from '@telegram-apps/sdk-react';
import type { AuthResponse, User } from '@ecommerce-tg-bot/shared';
import { api, getToken, setToken } from './api';

const USER_KEY = 'ecommerce-tg-bot_user';

export function getStoredUser(): User | null {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? (JSON.parse(raw) as User) : null;
}

export function setStoredUser(user: User): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/**
 * Exchange the Telegram Mini App initData for a customer JWT.
 * The backend verifies the initData HMAC against the bot token.
 */
export async function loginWithTelegram(): Promise<AuthResponse<User>> {
  const lp = retrieveLaunchParams() as { initDataRaw?: string };
  const initData = lp.initDataRaw ?? '';
  const res = await api<AuthResponse<User>>('/auth/telegram', {
    method: 'POST',
    body: JSON.stringify({ initData }),
  });
  setToken(res.token);
  localStorage.setItem(USER_KEY, JSON.stringify(res.user));
  return res;
}

/**
 * Background auth bootstrap. Catalog is public, so we never block the UI —
 * we log in silently so authed actions (checkout, orders) have a token ready.
 */
export function useAuthBootstrap(): { ready: boolean; error: string | null } {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (getToken()) {
      setReady(true);
      return;
    }
    loginWithTelegram()
      .then(() => setReady(true))
      .catch((e) => {
        setError(e instanceof Error ? e.message : 'Login failed');
        setReady(true); // still let the user browse as guest
      });
  }, []);

  return { ready, error };
}

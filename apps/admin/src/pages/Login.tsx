import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AdminUser, AuthResponse } from '@ecommerce-tg-bot/shared';
import { api, setToken } from '@/lib/api';
import { Button, Card, Input } from '@/components/ui';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@ecommerce-tg-bot.local');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api<AuthResponse<AdminUser>>('/auth/admin/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(res.token);
      navigate('/', { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Card className="w-full max-w-sm">
        <h1 className="mb-1 text-xl font-bold">🛒 Zonaet Admin</h1>
        <p className="mb-5 text-sm text-slate-500">Sign in to manage your shop.</p>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Password</label>
            <Input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </Card>
    </div>
  );
}

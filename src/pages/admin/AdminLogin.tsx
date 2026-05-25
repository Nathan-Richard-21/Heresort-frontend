import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi, setAdminToken } from '../../services/api';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@heresorts.local');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { token } = await adminApi.login(email, password);
      setAdminToken(token);
      navigate('/admin', { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Could not sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-verdant-gradient p-6">
      <div className="w-full max-w-md rounded-3xl bg-cream-50 p-8 shadow-xl ring-1 ring-forest-100">
        <p className="text-[11px] uppercase tracking-wider text-forest-600">HoneyHills Estate</p>
        <h1 className="mt-2 font-serif text-3xl text-forest-900">Administrator sign-in</h1>
        <p className="mt-2 text-sm text-forest-700/80">
          Manage rooms, pricing, bookings and guest enquiries. Default seed credentials are filled in for first-time use — change them before launch.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-forest-600">Email</span>
            <input
              type="email"
              required
              className="input mt-1"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-forest-600">Password</span>
            <input
              type="password"
              required
              className="input mt-1"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </label>

          {error && <p className="rounded-lg bg-clay-500/10 px-4 py-2 text-sm text-clay-600">{error}</p>}

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-[11px] text-forest-600">
          Tip: seed credentials are <code className="rounded bg-forest-50 px-1.5 py-0.5">admin@heresorts.local</code> /{' '}
          <code className="rounded bg-forest-50 px-1.5 py-0.5">admin123</code>.
        </p>
      </div>
    </div>
  );
}

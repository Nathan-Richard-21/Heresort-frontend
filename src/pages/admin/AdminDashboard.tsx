import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../services/api';
import type { DashboardStats } from '../../types';

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card p-5">
      <p className="text-[11px] uppercase tracking-wider text-forest-600">{label}</p>
      <p className="mt-2 font-serif text-3xl text-forest-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-forest-700/70">{hint}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi.dashboard().then(setStats).catch(err => {
      setError(err?.response?.data?.error || 'Could not load dashboard.');
    });
  }, []);

  if (error) {
    return <p className="rounded-lg bg-clay-500/10 px-4 py-2 text-sm text-clay-600">{error}</p>;
  }

  if (!stats) {
    return <p className="text-sm text-forest-700">Loading dashboard…</p>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-forest-900">Estate dashboard</h1>
          <p className="text-sm text-forest-700/80">A daily snapshot of bookings, revenue and inventory.</p>
        </div>
        <Link to="/admin/rooms" className="btn-primary">+ Manage rooms</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total bookings" value={String(stats.total_bookings)} hint="All time" />
        <StatCard label="Confirmed" value={String(stats.confirmed_bookings)} hint="Paid & locked in" />
        <StatCard label="Pending" value={String(stats.pending_bookings)} hint="Awaiting payment" />
        <StatCard label="Cancelled" value={String(stats.cancelled_bookings)} />
        <StatCard label="Active rooms" value={`${stats.active_rooms} / ${stats.total_rooms}`} hint="Live on the website" />
        <StatCard label="New enquiries" value={String(stats.new_enquiries)} hint="Awaiting reply" />
        <StatCard label="Revenue" value={`R${stats.revenue_total.toLocaleString()}`} hint="Confirmed bookings" />
        <StatCard
          label="Avg. booking"
          value={
            stats.confirmed_bookings > 0
              ? `R${Math.round(stats.revenue_total / stats.confirmed_bookings).toLocaleString()}`
              : '—'
          }
        />
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl text-forest-900">Recent bookings</h2>
          <Link to="/admin/bookings" className="text-xs uppercase tracking-wider text-forest-700 hover:underline">
            View all →
          </Link>
        </div>

        {stats.recent_bookings && stats.recent_bookings.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-forest-600">
                  <th className="py-2">Reference</th>
                  <th className="py-2">Guest</th>
                  <th className="py-2">Room</th>
                  <th className="py-2">Dates</th>
                  <th className="py-2 text-right">Total</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-100">
                {stats.recent_bookings.map(b => (
                  <tr key={b.id}>
                    <td className="py-3 font-mono text-xs text-forest-700">{b.reference}</td>
                    <td className="py-3 text-forest-900">
                      {b.guest_info.first_name} {b.guest_info.last_name}
                    </td>
                    <td className="py-3 text-forest-800">{b.room_name}</td>
                    <td className="py-3 text-forest-700">
                      {new Date(b.check_in).toLocaleDateString()} → {new Date(b.check_out).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-right text-forest-900">R{b.total_amount.toLocaleString()}</td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          b.status === 'confirmed'
                            ? 'bg-forest-100 text-forest-800'
                            : b.status === 'cancelled'
                              ? 'bg-clay-500/10 text-clay-600'
                              : 'bg-cream-200 text-forest-700'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-sm text-forest-700/70">No bookings yet. Once guests reserve, they'll appear here.</p>
        )}
      </div>
    </div>
  );
}

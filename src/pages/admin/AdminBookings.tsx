import { useEffect, useMemo, useState } from 'react';
import { adminApi } from '../../services/api';
import type { Booking } from '../../types';

export default function AdminBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'cancelled'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.listBookings()
      .then(setBookings)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () => (filter === 'all' ? bookings : bookings.filter(b => b.status === filter)),
    [bookings, filter],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-forest-900">Bookings</h1>
        <p className="text-sm text-forest-700/80">Every reservation across the estate, newest last.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'pending', 'confirmed', 'cancelled'] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              filter === s ? 'bg-forest-700 text-cream-50' : 'bg-forest-100 text-forest-800 hover:bg-forest-200'
            }`}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-forest-700">Loading bookings…</p>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-sm text-forest-700">No bookings to show.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-cream-100">
              <tr className="text-left text-[11px] uppercase tracking-wider text-forest-600">
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Guest</th>
                <th className="px-4 py-3">Room</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3 text-center">Nights</th>
                <th className="px-4 py-3 text-center">Guests</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-100">
              {filtered.map(b => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-mono text-xs text-forest-700">{b.reference}</td>
                  <td className="px-4 py-3">
                    <p className="text-forest-900">{b.guest_info.first_name} {b.guest_info.last_name}</p>
                    <p className="text-xs text-forest-600">{b.guest_info.email}</p>
                  </td>
                  <td className="px-4 py-3 text-forest-800">{b.room_name}</td>
                  <td className="px-4 py-3 text-forest-700">
                    {new Date(b.check_in).toLocaleDateString()} → {new Date(b.check_out).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-center text-forest-800">{b.nights}</td>
                  <td className="px-4 py-3 text-center text-forest-800">{b.num_guests}</td>
                  <td className="px-4 py-3 text-right text-forest-900">R{b.total_amount.toLocaleString()}</td>
                  <td className="px-4 py-3">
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
        )}
      </div>
    </div>
  );
}

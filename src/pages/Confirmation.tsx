import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bookingsApi } from '../services/api';
import type { Booking } from '../types';

export default function Confirmation() {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (!id) return;
    bookingsApi.get(id).then(setBooking).catch(() => setBooking(null));
  }, [id]);

  if (!booking) {
    return <div className="container-x py-20"><p className="text-sm text-forest-700">Loading…</p></div>;
  }

  return (
    <div className="container-x py-16">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-forest-100 text-forest-700">
          <svg viewBox="0 0 24 24" className="h-8 w-8 fill-current"><path d="M9 16.2l-3.5-3.5L4 14.2 9 19.2 20 8.2 18.5 6.7z"/></svg>
        </div>
        <h1 className="mt-5 font-serif text-4xl text-forest-900">Your stay is reserved</h1>
        <p className="mt-3 text-sm text-forest-700/80">
          We've sent a confirmation email to <strong>{booking.guest_info.email}</strong>. Reference: <span className="font-mono">{booking.reference}</span>
        </p>
      </div>

      <div className="card mx-auto mt-10 max-w-2xl p-6">
        <h2 className="font-serif text-xl text-forest-900">{booking.room_name}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wider text-forest-600">Check-in</p>
            <p className="mt-1 text-forest-900">{new Date(booking.check_in).toDateString()}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-forest-600">Check-out</p>
            <p className="mt-1 text-forest-900">{new Date(booking.check_out).toDateString()}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-forest-600">Guests</p>
            <p className="mt-1 text-forest-900">{booking.num_guests}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-forest-600">Status</p>
            <p className="mt-1 capitalize text-forest-900">{booking.status}</p>
          </div>
        </div>
        <div className="mt-6 border-t border-forest-100 pt-4">
          <div className="flex justify-between font-serif text-lg">
            <span>Total paid</span>
            <span>R{booking.total_amount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center">
        <Link to="/" className="btn-outline">Return home</Link>
      </div>
    </div>
  );
}

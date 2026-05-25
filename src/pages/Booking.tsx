import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { bookingsApi, paymentsApi, roomsApi } from '../services/api';
import type { Room } from '../types';

function diffNights(a: string, b: string) {
  if (!a || !b) return 0;
  const ms = new Date(b).getTime() - new Date(a).getTime();
  return Math.max(0, Math.round(ms / (1000 * 60 * 60 * 24)));
}

export default function Booking() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const preselected = params.get('room') || '';

  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomId, setRoomId] = useState(preselected);
  const [checkIn, setCheckIn] = useState(params.get('check_in') || '');
  const [checkOut, setCheckOut] = useState(params.get('check_out') || '');
  const [numGuests, setNumGuests] = useState(Number(params.get('guests')) || 2);
  const [guest, setGuest] = useState({ first_name: '', last_name: '', email: '', phone: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    roomsApi.list().then(rs => {
      setRooms(rs);
      if (!roomId && rs.length) setRoomId(rs[0].id);
    });
  }, []);

  const selectedRoom = useMemo(() => rooms.find(r => r.id === roomId), [rooms, roomId]);
  const nights = diffNights(checkIn, checkOut);
  const total = (selectedRoom?.price_per_night || 0) * nights;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!selectedRoom || !nights) {
      setError('Please pick a room and valid dates.');
      return;
    }
    setSubmitting(true);
    try {
      const booking = await bookingsApi.create({
        room_id: selectedRoom.id,
        guest_info: guest,
        check_in: checkIn,
        check_out: checkOut,
        num_guests: numGuests,
      });
      const checkout = await paymentsApi.checkout(booking.id);
      if (checkout.dev) {
        navigate(`/confirmation/${booking.id}`);
      } else {
        window.location.href = checkout.redirect_url;
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Could not create booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-x py-12">
      <h1 className="font-serif text-4xl text-forest-900">Reserve your stay</h1>
      <p className="mt-2 text-sm text-forest-700/80">A few details and you'll be steps away from the forest floor.</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={submit} className="card space-y-6 p-6">
          <fieldset>
            <legend className="font-serif text-xl text-forest-900">Your stay</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs uppercase tracking-wider text-forest-600">Room</span>
                <select className="input mt-1" value={roomId} onChange={e => setRoomId(e.target.value)}>
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.name} — R{r.price_per_night.toLocaleString()}/night
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs uppercase tracking-wider text-forest-600">Guests</span>
                <select className="input mt-1" value={numGuests} onChange={e => setNumGuests(Number(e.target.value))}>
                  {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-xs uppercase tracking-wider text-forest-600">Check-in</span>
                <input type="date" required value={checkIn} onChange={e => setCheckIn(e.target.value)} className="input mt-1" />
              </label>
              <label className="block">
                <span className="text-xs uppercase tracking-wider text-forest-600">Check-out</span>
                <input type="date" required value={checkOut} onChange={e => setCheckOut(e.target.value)} className="input mt-1" />
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-serif text-xl text-forest-900">Guest information</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <input required placeholder="First name" className="input"
                value={guest.first_name} onChange={e => setGuest({ ...guest, first_name: e.target.value })} />
              <input required placeholder="Last name" className="input"
                value={guest.last_name} onChange={e => setGuest({ ...guest, last_name: e.target.value })} />
              <input required type="email" placeholder="Email" className="input"
                value={guest.email} onChange={e => setGuest({ ...guest, email: e.target.value })} />
              <input required placeholder="Phone" className="input"
                value={guest.phone} onChange={e => setGuest({ ...guest, phone: e.target.value })} />
            </div>
            <textarea
              rows={4}
              placeholder="Dietary requirements, late check-in, or pillow preferences…"
              className="input mt-4 resize-none"
              value={guest.notes}
              onChange={e => setGuest({ ...guest, notes: e.target.value })}
            />
          </fieldset>

          {error && <p className="rounded-lg bg-clay-500/10 px-4 py-2 text-sm text-clay-600">{error}</p>}

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Reserving…' : 'Continue to payment →'}
          </button>
          <p className="text-center text-xs text-forest-600">
            Secure transaction with 256-bit SSL encryption. Powered by Yoco.
          </p>
        </form>

        <aside className="card sticky top-28 h-fit p-6">
          <h2 className="font-serif text-xl text-forest-900">Your stay</h2>
          {selectedRoom && (
            <div className="mt-3 overflow-hidden rounded-xl">
              <img src={selectedRoom.images?.[0]} alt={selectedRoom.name} className="aspect-[16/10] w-full object-cover" />
            </div>
          )}
          <p className="mt-3 font-serif text-lg text-forest-900">{selectedRoom?.name}</p>
          <p className="text-xs text-forest-600">
            {numGuests} {numGuests === 1 ? 'guest' : 'guests'} · {nights} {nights === 1 ? 'night' : 'nights'}
          </p>

          <div className="mt-5 space-y-2 text-sm text-forest-800">
            <div className="flex justify-between">
              <span>{nights} × R{(selectedRoom?.price_per_night || 0).toLocaleString()}</span>
              <span>R{total.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-forest-600">
              <span>Conservation fee</span><span>Included</span>
            </div>
            <div className="flex justify-between text-forest-600">
              <span>Service tax</span><span>Included</span>
            </div>
            <div className="my-3 border-t border-forest-100" />
            <div className="flex justify-between font-serif text-lg text-forest-900">
              <span>Total</span><span>R{total.toLocaleString()}</span>
            </div>
          </div>

          <div className="mt-6 rounded-lg bg-forest-50 p-3 text-xs text-forest-700">
            <p className="font-semibold uppercase tracking-wider text-forest-800">Cancellation policy</p>
            <p className="mt-1">Free cancellation until 48 hours before check-in. Cancellations within 48 hours are non-refundable.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { roomsApi } from '../services/api';
import type { Room } from '../types';

const houseRules = [
  'Check-in from 15:00. Late arrival? Let us know — the gate stays open.',
  'Check-out by 11:00. Linger over a final coffee on the deck if you can.',
  'Smoke-free indoors. Two designated firepits on the estate.',
  'Pets welcome by prior arrangement (R250/night).',
  'Quiet hours from 22:00 to 06:00 — for guests and the wildlife.',
];

const nearby = [
  { title: 'Cedar Lake', detail: '5-minute walk' },
  { title: 'Meditation pavilion', detail: '7-minute walk' },
  { title: 'Estate spa & sauna', detail: '10-minute walk' },
  { title: 'Forager\'s trail head', detail: '12-minute walk' },
];

export default function RoomDetail() {
  const { id } = useParams<{ id: string }>();
  const [room, setRoom] = useState<Room | null>(null);
  const [active, setActive] = useState(0);
  const [otherRooms, setOtherRooms] = useState<Room[]>([]);

  useEffect(() => {
    if (!id) return;
    setActive(0);
    roomsApi.get(id).then(setRoom).catch(() => setRoom(null));
    roomsApi.list().then(setOtherRooms).catch(() => {});
  }, [id]);

  if (!room) {
    return (
      <div className="container-x py-20">
        <p className="text-sm text-forest-700">Loading…</p>
      </div>
    );
  }

  const similar = otherRooms.filter(r => r.id !== room.id).slice(0, 3);

  return (
    <div className="container-x pt-10 pb-20">
      <p className="text-[11px] uppercase tracking-wider text-forest-600">
        <Link to="/rooms" className="hover:underline">Rooms</Link> / {room.category}
      </p>
      <h1 className="mt-2 font-serif text-5xl text-forest-900">{room.name}</h1>
      <p className="mt-2 text-sm text-forest-700/80">Sleeps {room.max_guests} · From R{room.price_per_night.toLocaleString()} per night</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-2xl shadow-sm ring-1 ring-forest-100">
            <img src={room.images?.[active]} alt={room.name} className="aspect-[16/10] w-full object-cover" />
          </div>
          {room.images?.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-3">
              {room.images.map((src, i) => (
                <button
                  key={src}
                  onClick={() => setActive(i)}
                  className={`overflow-hidden rounded-lg ring-2 transition ${i === active ? 'ring-forest-700' : 'ring-transparent hover:ring-forest-300'}`}
                >
                  <img src={src} alt="" className="h-20 w-28 object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-10">
            <h2 className="font-serif text-2xl text-forest-900">The Atmosphere</h2>
            <p className="mt-3 text-sm leading-7 text-forest-800/80">{room.description}</p>
          </div>

          <div className="mt-10">
            <h3 className="font-serif text-xl text-forest-900">Room Amenities</h3>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {room.amenities?.map(a => (
                <li key={a} className="flex items-center gap-2 rounded-lg bg-forest-50 px-3 py-2 text-sm text-forest-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-forest-600" />
                  {a}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="card p-5">
              <h3 className="font-serif text-lg text-forest-900">What's nearby</h3>
              <ul className="mt-3 space-y-2 text-sm text-forest-800">
                {nearby.map(n => (
                  <li key={n.title} className="flex items-baseline justify-between">
                    <span>{n.title}</span>
                    <span className="text-xs text-forest-600">{n.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <h3 className="font-serif text-lg text-forest-900">House rules</h3>
              <ul className="mt-3 space-y-2 text-sm text-forest-800">
                {houseRules.map(r => (
                  <li key={r} className="flex gap-2"><span className="text-forest-500">·</span>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <aside className="card sticky top-28 h-fit p-6">
          <p className="text-xs uppercase tracking-wider text-forest-600">Nightly rate</p>
          <p className="mt-1 font-serif text-3xl text-forest-900">R{room.price_per_night.toLocaleString()}</p>
          <p className="text-xs text-forest-600">Sleeps up to {room.max_guests} guests</p>

          <div className="mt-6 space-y-3 text-sm text-forest-700">
            <p>✓ No hidden service fees</p>
            <p>✓ Flexible cancellation up to 48 hours</p>
            <p>✓ Daily breakfast included</p>
            <p>✓ Welcome herb basket on arrival</p>
            <p>✓ Carbon-neutral stay</p>
          </div>

          <Link
            to={`/booking?room=${room.id}`}
            className="btn-primary mt-6 w-full"
          >
            Book This Room →
          </Link>
          <Link to="/contact" className="btn-ghost mt-2 w-full border border-forest-200">
            Ask a question
          </Link>
        </aside>
      </div>

      {similar.length > 0 && (
        <div className="mt-20">
          <h2 className="font-serif text-3xl text-forest-900">You might also like</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {similar.map(s => (
              <Link
                key={s.id}
                to={`/rooms/${s.slug || s.id}`}
                className="group block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-forest-100 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <img src={s.images?.[0]} alt={s.name} className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105" />
                <div className="p-4">
                  <p className="font-serif text-lg text-forest-900">{s.name}</p>
                  <p className="text-xs text-forest-600">{s.category} · R{s.price_per_night.toLocaleString()}/night</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

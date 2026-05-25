import { Link } from 'react-router-dom';
import type { Room } from '../types';

export default function RoomCard({ room }: { room: Room }) {
  return (
    <Link
      to={`/rooms/${room.slug || room.id}`}
      className="group block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-forest-100 transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={room.images?.[0]}
          alt={room.name}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-cream-50/90 px-3 py-1 text-xs font-medium text-forest-800 backdrop-blur">
          From R{room.price_per_night.toLocaleString()}/night
        </span>
      </div>
      <div className="p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-xl text-forest-900">{room.name}</h3>
          <span className="text-xs uppercase tracking-wider text-forest-600">{room.category}</span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-forest-700/80">{room.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {room.amenities?.slice(0, 3).map(a => (
            <span key={a} className="rounded-full bg-forest-50 px-3 py-1 text-[11px] text-forest-700">{a}</span>
          ))}
        </div>
      </div>
    </Link>
  );
}

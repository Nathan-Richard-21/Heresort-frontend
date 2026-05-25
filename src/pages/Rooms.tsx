import { useEffect, useMemo, useState } from 'react';
import RoomCard from '../components/RoomCard';
import CTABanner from '../components/CTABanner';
import { roomsApi } from '../services/api';
import type { Room } from '../types';

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'guests';

export default function Rooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>('All');
  const [sort, setSort] = useState<Sort>('featured');

  useEffect(() => {
    roomsApi.list()
      .then(setRooms)
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(rooms.map(r => r.category)))],
    [rooms],
  );

  const filtered = useMemo(() => {
    let list = category === 'All' ? rooms : rooms.filter(r => r.category === category);
    list = [...list];
    switch (sort) {
      case 'price-asc': list.sort((a, b) => a.price_per_night - b.price_per_night); break;
      case 'price-desc': list.sort((a, b) => b.price_per_night - a.price_per_night); break;
      case 'guests': list.sort((a, b) => b.max_guests - a.max_guests); break;
    }
    return list;
  }, [rooms, category, sort]);

  const cheapest = rooms.length ? Math.min(...rooms.map(r => r.price_per_night)) : 0;
  const largest = rooms.length ? Math.max(...rooms.map(r => r.max_guests)) : 0;

  return (
    <div>
      <section className="container-x pt-12 pb-8">
        <span className="pill bg-forest-700 text-cream-50">Our Retreats</span>
        <h1 className="mt-4 font-serif text-5xl text-forest-900">
          Sanctuary Spaces for <span className="italic-accent">the Soul</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm text-forest-700/80">
          Ten handcrafted dwellings designed for slow living. Each room is a bridge between modern comfort and the untamed
          forest floor — from a single-guest pod by the lake to a five-guest cottage in the wildflower meadow.
        </p>

        {rooms.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-6 text-xs text-forest-700">
            <span className="rounded-full bg-forest-50 px-3 py-1.5 ring-1 ring-forest-100">
              {rooms.length} rooms
            </span>
            <span className="rounded-full bg-forest-50 px-3 py-1.5 ring-1 ring-forest-100">
              From R{cheapest.toLocaleString()} / night
            </span>
            <span className="rounded-full bg-forest-50 px-3 py-1.5 ring-1 ring-forest-100">
              Sleeps up to {largest}
            </span>
          </div>
        )}
      </section>

      <section className="container-x flex flex-wrap items-center justify-between gap-4 pb-6">
        <div className="flex flex-wrap gap-2">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                category === c
                  ? 'bg-forest-700 text-cream-50'
                  : 'bg-forest-100 text-forest-800 hover:bg-forest-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs text-forest-700">
          <span className="uppercase tracking-wider">Sort</span>
          <select className="input !py-1.5 !text-xs" value={sort} onChange={e => setSort(e.target.value as Sort)}>
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="guests">Most guests</option>
          </select>
        </label>
      </section>

      <section className="container-x pb-16">
        {loading ? (
          <p className="text-sm text-forest-700">Loading rooms…</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-forest-700">No rooms match this filter.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map(r => <RoomCard key={r.id} room={r} />)}
          </div>
        )}
      </section>

      <CTABanner />
    </div>
  );
}

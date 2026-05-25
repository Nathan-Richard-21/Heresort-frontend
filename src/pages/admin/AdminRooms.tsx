import { useEffect, useMemo, useState } from 'react';
import { adminApi } from '../../services/api';
import type { Room, RoomInput } from '../../types';

const emptyRoom: RoomInput = {
  name: '',
  slug: '',
  description: '',
  category: 'Suite',
  price_per_night: 1500,
  max_guests: 2,
  amenities: [],
  images: [],
  is_active: true,
};

function RoomForm({
  initial,
  onCancel,
  onSubmit,
  submitting,
}: {
  initial: RoomInput;
  onCancel: () => void;
  onSubmit: (payload: RoomInput) => void;
  submitting: boolean;
}) {
  const [room, setRoom] = useState<RoomInput>(initial);
  const [amenitiesText, setAmenitiesText] = useState(initial.amenities.join('\n'));
  const [imagesText, setImagesText] = useState(initial.images.join('\n'));

  const update = <K extends keyof RoomInput>(key: K, value: RoomInput[K]) =>
    setRoom(prev => ({ ...prev, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...room,
      amenities: amenitiesText.split('\n').map(s => s.trim()).filter(Boolean),
      images: imagesText.split('\n').map(s => s.trim()).filter(Boolean),
    });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs uppercase tracking-wider text-forest-600">Name</span>
          <input className="input mt-1" required value={room.name} onChange={e => update('name', e.target.value)} />
        </label>
        <label className="block">
          <span className="text-xs uppercase tracking-wider text-forest-600">Slug (optional)</span>
          <input className="input mt-1" value={room.slug} onChange={e => update('slug', e.target.value)} placeholder="auto-generated from name" />
        </label>
        <label className="block">
          <span className="text-xs uppercase tracking-wider text-forest-600">Category</span>
          <input className="input mt-1" required value={room.category} onChange={e => update('category', e.target.value)} />
        </label>
        <label className="block">
          <span className="text-xs uppercase tracking-wider text-forest-600">Max guests</span>
          <input type="number" min={1} className="input mt-1" required value={room.max_guests} onChange={e => update('max_guests', Number(e.target.value))} />
        </label>
        <label className="block">
          <span className="text-xs uppercase tracking-wider text-forest-600">Price per night (R)</span>
          <input type="number" min={0} step={50} className="input mt-1" required value={room.price_per_night} onChange={e => update('price_per_night', Number(e.target.value))} />
        </label>
        <label className="flex items-center gap-3 pt-6">
          <input type="checkbox" checked={room.is_active} onChange={e => update('is_active', e.target.checked)} className="h-4 w-4" />
          <span className="text-sm text-forest-800">Active (visible on website)</span>
        </label>
      </div>

      <label className="block">
        <span className="text-xs uppercase tracking-wider text-forest-600">Description</span>
        <textarea
          rows={5}
          className="input mt-1 resize-y"
          required
          value={room.description}
          onChange={e => update('description', e.target.value)}
        />
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-xs uppercase tracking-wider text-forest-600">Amenities (one per line)</span>
          <textarea
            rows={6}
            className="input mt-1 resize-y font-mono text-xs"
            value={amenitiesText}
            onChange={e => setAmenitiesText(e.target.value)}
            placeholder="King bed&#10;Wi-Fi&#10;Outdoor shower"
          />
        </label>
        <label className="block">
          <span className="text-xs uppercase tracking-wider text-forest-600">Image URLs (one per line)</span>
          <textarea
            rows={6}
            className="input mt-1 resize-y font-mono text-xs"
            value={imagesText}
            onChange={e => setImagesText(e.target.value)}
            placeholder="/img/IMG_0006.jpeg&#10;/img/IMG_0010.jpeg"
          />
        </label>
      </div>

      {imagesText.trim() && (
        <div className="flex flex-wrap gap-3">
          {imagesText.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 6).map(src => (
            <img key={src} src={src} alt="" className="h-20 w-28 rounded-lg object-cover ring-1 ring-forest-100" />
          ))}
        </div>
      )}

      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="btn-ghost">Cancel</button>
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? 'Saving…' : 'Save room'}
        </button>
      </div>
    </form>
  );
}

export default function AdminRooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState<Room | null>(null);
  const [creating, setCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const refresh = () => {
    setLoading(true);
    adminApi
      .listRooms()
      .then(setRooms)
      .catch(err => setError(err?.response?.data?.error || 'Could not load rooms.'))
      .finally(() => setLoading(false));
  };

  useEffect(refresh, []);

  const filtered = useMemo(() => {
    const q = filter.toLowerCase().trim();
    if (!q) return rooms;
    return rooms.filter(r => r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q));
  }, [rooms, filter]);

  const onCreate = async (payload: RoomInput) => {
    setSubmitting(true);
    setError('');
    try {
      await adminApi.createRoom(payload);
      setCreating(false);
      refresh();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Could not create room.');
    } finally {
      setSubmitting(false);
    }
  };

  const onUpdate = async (payload: RoomInput) => {
    if (!editing) return;
    setSubmitting(true);
    setError('');
    try {
      await adminApi.updateRoom(editing.id, payload);
      setEditing(null);
      refresh();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Could not update room.');
    } finally {
      setSubmitting(false);
    }
  };

  const onDelete = async (room: Room) => {
    if (!confirm(`Delete "${room.name}"? This cannot be undone.`)) return;
    try {
      await adminApi.deleteRoom(room.id);
      refresh();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Could not delete room.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-forest-900">Rooms</h1>
          <p className="text-sm text-forest-700/80">Edit pricing, features and visibility for every stay on the estate.</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            className="input w-56"
            placeholder="Search by name or category…"
            value={filter}
            onChange={e => setFilter(e.target.value)}
          />
          <button onClick={() => { setEditing(null); setCreating(true); }} className="btn-primary">
            + New room
          </button>
        </div>
      </div>

      {error && <p className="rounded-lg bg-clay-500/10 px-4 py-2 text-sm text-clay-600">{error}</p>}

      {(creating || editing) && (
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl text-forest-900">{creating ? 'Add a new room' : `Edit · ${editing?.name}`}</h2>
          </div>
          <RoomForm
            initial={creating ? emptyRoom : (editing as Room)}
            onCancel={() => { setCreating(false); setEditing(null); }}
            onSubmit={creating ? onCreate : onUpdate}
            submitting={submitting}
          />
        </div>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-forest-700">Loading rooms…</p>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-sm text-forest-700">No rooms match.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-cream-100">
              <tr className="text-left text-[11px] uppercase tracking-wider text-forest-600">
                <th className="px-4 py-3">Room</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Price / night</th>
                <th className="px-4 py-3 text-center">Sleeps</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-100">
              {filtered.map(r => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {r.images?.[0] && (
                        <img src={r.images[0]} alt="" className="h-12 w-16 rounded-md object-cover ring-1 ring-forest-100" />
                      )}
                      <div>
                        <p className="font-medium text-forest-900">{r.name}</p>
                        <p className="text-xs text-forest-600">{r.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-forest-800">{r.category}</td>
                  <td className="px-4 py-3 text-right text-forest-900">R{r.price_per_night.toLocaleString()}</td>
                  <td className="px-4 py-3 text-center text-forest-800">{r.max_guests}</td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        r.is_active ? 'bg-forest-100 text-forest-800' : 'bg-clay-500/10 text-clay-600'
                      }`}
                    >
                      {r.is_active ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => { setCreating(false); setEditing(r); }} className="btn-ghost border border-forest-200 !px-3 !py-1 text-xs">
                        Edit
                      </button>
                      <button onClick={() => onDelete(r)} className="rounded-full border border-clay-500/40 px-3 py-1 text-xs text-clay-600 hover:bg-clay-500/10">
                        Delete
                      </button>
                    </div>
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

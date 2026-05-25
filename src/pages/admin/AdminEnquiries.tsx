import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import type { Enquiry } from '../../types';

export default function AdminEnquiries() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.listEnquiries()
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-forest-900">Enquiries</h1>
        <p className="text-sm text-forest-700/80">Messages from the contact form. Promise: reply within 24 hours.</p>
      </div>

      <div className="space-y-3">
        {loading ? (
          <p className="text-sm text-forest-700">Loading enquiries…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-forest-700">No enquiries yet.</p>
        ) : (
          items.map(e => (
            <article key={e.id} className="card p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-medium text-forest-900">{e.name}</p>
                  <p className="text-xs text-forest-600">
                    {e.email}{e.phone ? ` · ${e.phone}` : ''}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    e.status === 'new'
                      ? 'bg-clay-500/10 text-clay-600'
                      : e.status === 'read'
                        ? 'bg-cream-200 text-forest-700'
                        : 'bg-forest-100 text-forest-800'
                  }`}
                >
                  {e.status}
                </span>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-forest-800">{e.message}</p>
              <p className="mt-3 text-[11px] uppercase tracking-wider text-forest-600">
                {new Date(e.created_at).toLocaleString()}
              </p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}

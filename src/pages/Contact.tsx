import { useState } from 'react';
import { contactApi } from '../services/api';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await contactApi.send(form);
      setStatus('sent');
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="container-x py-12">
      <div className="text-center">
        <h1 className="font-serif text-5xl text-forest-900">Where to Find Us</h1>
        <p className="mt-3 text-sm text-forest-700/80">
          Nestled in the heart of Roodepoort, our retreat offers convenient access to local dining, shopping, and nature reserves while providing a peaceful escape from the city's bustle.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="overflow-hidden rounded-2xl bg-cream-100 p-3 ring-1 ring-forest-100">
          <iframe
            title="HoneyHills location"
            className="h-[420px] w-full rounded-xl"
            src="https://www.openstreetmap.org/export/embed.html?bbox=27.886667%2C-26.144583%2C27.888667%2C-26.142583&layer=mapnik&marker=-26.143583%2C27.887667"
            loading="lazy"
          />
        </div>

        <div className="space-y-5">
          <div className="card p-5">
            <h3 className="font-serif text-lg text-forest-900">Address</h3>
            <p className="mt-1 text-sm text-forest-700">5 Robyn Place, Honey Hill<br />Roodepoort, 1724, Gauteng</p>
          </div>
          <div className="card p-5">
            <h3 className="font-serif text-lg text-forest-900">Getting Here</h3>
            <p className="mt-1 text-sm text-forest-700">
              Tucked away on Conradie Street in Roodepoort, our retreat offers a peaceful escape just minutes from Ontdekkers Road.
            </p>
          </div>
          <div className="card p-5">
            <h3 className="font-serif text-lg text-forest-900">Surroundings</h3>
            <p className="mt-1 text-sm text-forest-700">
               This property is situated in a residential area, surrounded by neighbouring homes.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1fr]">
        <div>
          <h2 className="font-serif text-3xl text-forest-900">Send us a note</h2>
          <p className="mt-2 text-sm text-forest-700/80">
            Whether you have questions about your stay, special requests, or are planning a private retreat, we will respond within 24 hours.
          </p>
        </div>

        <form onSubmit={onSubmit} className="card space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              required placeholder="Your name" className="input"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
            />
            <input
              type="email" required placeholder="Email" className="input"
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <input
            placeholder="Phone (optional)" className="input"
            value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
          />
          <textarea
            required placeholder="How can we help?" rows={5} className="input resize-none"
            value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
          />
          <button type="submit" disabled={status === 'sending'} className="btn-primary w-full">
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </button>
          {status === 'sent' && <p className="text-sm text-forest-700">Thank you — we'll be in touch soon.</p>}
          {status === 'error' && <p className="text-sm text-clay-500">Something went wrong. Please try again.</p>}
        </form>
      </div>
    </div>
  );
}

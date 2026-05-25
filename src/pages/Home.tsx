import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import RoomCard from '../components/RoomCard';
import ExperienceGrid from '../components/ExperienceGrid';
import TestimonialBlock from '../components/TestimonialBlock';
import PhilosophyBlock from '../components/PhilosophyBlock';
import CTABanner from '../components/CTABanner';
import { roomsApi, testimonialsApi } from '../services/api';
import type { Room, Testimonial } from '../types';

const accolades = [
  { title: 'Travel + Leisure', sub: 'Top 10 Eco Stays · 2024' },
  { title: 'Condé Nast', sub: 'Hot List · 2023' },
  { title: 'B Corp Certified', sub: 'Since 2021' },
  { title: 'Slow Food Alliance', sub: 'Founding Member' },
];

const includedFeatures = [
  { label: 'Locally-sourced breakfast', icon: 'M12 2C6 8 6 14 12 22 18 14 18 8 12 2z' },
  { label: 'Daily forest guidance', icon: 'M3 21l6-6 4 4 8-8v6h-2v-2.5l-6 6-4-4-4 4z' },
  { label: 'Sunset wine ritual', icon: 'M12 3a9 9 0 100 18 9 9 0 000-18zm0 4v5l3 3' },
  { label: 'Welcome herb basket', icon: 'M12 2L4 22h16L12 2z' },
];

export default function Home() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  useEffect(() => {
    roomsApi.list().then(setRooms).catch(() => {});
    testimonialsApi.list().then(setTestimonials).catch(() => {});
  }, []);

  const featured = rooms.slice(0, 3);

  return (
    <div>
      <Hero />

      <section className="border-y border-forest-100 bg-cream-50">
        <div className="container-x flex flex-wrap items-center justify-between gap-6 py-6 text-[11px] uppercase tracking-wider text-forest-600">
          {accolades.map(a => (
            <div key={a.title} className="text-center">
              <p className="font-serif text-base normal-case tracking-normal text-forest-800">{a.title}</p>
              <p>{a.sub}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="pill bg-forest-700 text-cream-50">Featured Stays</span>
            <h2 className="mt-3 font-serif text-4xl text-forest-900">Our most-loved retreats</h2>
            <p className="mt-3 max-w-md text-sm text-forest-700/80">
              Ten distinct sanctuaries across the estate. These three are where guests return to again and again.
            </p>
          </div>
          <Link to="/rooms" className="btn-ghost border border-forest-200">
            View all 10 accommodations →
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map(r => <RoomCard key={r.id} room={r} />)}
        </div>
      </section>

      <section className="bg-forest-50 py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_2fr] lg:items-center">
          <div>
            <h2 className="font-serif text-4xl text-forest-900">Every stay includes</h2>
            <p className="mt-3 text-sm text-forest-700/80">
              No tiered pricing, no add-on packages. The full sanctuary experience is part of every reservation, regardless of room.
            </p>
            <Link to="/booking" className="btn-primary mt-6 inline-flex">Reserve a stay</Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {includedFeatures.map(f => (
              <div key={f.label} className="flex items-start gap-3 rounded-2xl bg-cream-50 p-5 ring-1 ring-forest-100">
                <span className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-forest-100 text-forest-700">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current"><path d={f.icon} /></svg>
                </span>
                <p className="text-sm font-medium text-forest-900">{f.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ExperienceGrid />
      <TestimonialBlock items={testimonials} />
      <PhilosophyBlock />
      <CTABanner />
    </div>
  );
}

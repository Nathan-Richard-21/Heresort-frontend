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
  { label: 'Locally-sourced breakfast', icon: 'M8 2v2H5a2 2 0 00-2 2v4a4 4 0 004 4v8h2V2H8zm8 0v12a4 4 0 01-4 4v4h2v-4a4 4 0 004-4V2h-2z' },
  { label: 'Free Secure Parking', icon: 'M6 4h7a4 4 0 010 8H8v8H6V4zm2 2v4h5a2 2 0 100-4H8z' },
  { label: 'Laundry Service', icon: 'M4 3h16v18H4V3zm2 2v2h12V5H6zm6 4a4 4 0 100 8 4 4 0 000-8z' },
  { label: 'Swimming Pool', icon: 'M2 16c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1v2c-2 0-2 1-4 1s-2-1-4-1-2 1-4 1-2-1-4-1-2 1-4 1v-2z' },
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
              Discover 10 unique retreats across our estate. These signature stays are beloved for their comfort, privacy, and connection to nature.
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

import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function Hero() {
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ check_in: checkIn, check_out: checkOut, guests: String(guests) });
    navigate(`/rooms?${params.toString()}`);
  };

  return (
    <section className="relative overflow-hidden bg-verdant-gradient pb-20 pt-10">
      <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="pill bg-forest-700 text-cream-50">The Slow Living Escape</span>
          <h1 className="mt-5 font-serif text-5xl font-bold leading-[1.05] text-forest-900 md:text-6xl lg:text-7xl">
            Escape to <br /> Nature <span className="italic-accent">on a Budget</span>
          </h1>
          <p className="mt-6 max-w-md text-base text-forest-800/80">
            Experience the raw beauty of the forest floor without compromising on modern comforts. A boutique retreat
            designed for clarity, rest, and reconnection.
          </p>

          <form
            onSubmit={onSearch}
            className="mt-8 grid gap-3 rounded-2xl bg-cream-50/90 p-4 shadow-lg ring-1 ring-forest-100 backdrop-blur md:grid-cols-[1fr_1fr_auto_auto]"
          >
            <label className="block text-left">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-forest-700">Check-in</span>
              <input type="date" required value={checkIn} onChange={e => setCheckIn(e.target.value)} className="input mt-1" />
            </label>
            <label className="block text-left">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-forest-700">Check-out</span>
              <input type="date" required value={checkOut} onChange={e => setCheckOut(e.target.value)} className="input mt-1" />
            </label>
            <label className="block text-left">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-forest-700">Guests</span>
              <select value={guests} onChange={e => setGuests(Number(e.target.value))} className="input mt-1">
                {[1, 2, 3, 4, 5, 6].map(n => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Guest' : 'Guests'}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn-primary self-end">
              Find Stay
            </button>
          </form>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative"
        >
          <div className="relative overflow-hidden rounded-[2rem] shadow-xl ring-1 ring-forest-200">
            <img
              src="/img/IMG_0006.jpeg"
              alt="HoneyHills signature suite at dusk"
              className="h-[460px] w-full object-cover md:h-[520px]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-950/30 via-transparent to-transparent" />
          </div>

          <div className="absolute -bottom-6 left-6 right-6 rounded-2xl bg-cream-50 p-4 shadow-xl ring-1 ring-forest-100 md:left-auto md:-right-4 md:max-w-[260px]">
            <p className="font-serif text-sm italic text-forest-800">
              "The most intentional sleep I've had in years."
            </p>
            <p className="mt-2 text-[11px] uppercase tracking-wider text-forest-600">— Sarah J., Wellness Writer</p>
          </div>
        </motion.div>
      </div>
      <Link to="/rooms" className="sr-only">Rooms</Link>
    </section>
  );
}

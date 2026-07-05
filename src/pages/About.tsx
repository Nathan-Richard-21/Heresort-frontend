import { SyntheticEvent } from 'react';
const PhilosophyBlock = () => null;
const CTABanner = () => null;

const milestones = [
  { 
    year: '2010', 
    title: 'Doors open on the hill', 
    body: 'Honeyhills Excellence Resort welcomes its first guests at 5 Robyn Place, Honey Hill — a mountaintop guest house with uninterrupted views over Sandton and Randburg.' 
  },
  { 
    year: '2013', 
    title: 'The pool takes shape', 
    body: 'The pool terrace and jacuzzi are completed, giving guests a place to unwind above the city skyline — the signature feature guests still talk about most.' 
  },
  { 
    year: '2016', 
    title: 'Growing to meet the demand', 
    body: 'New rooms and units are added across the property, each designed to maximise the mountain light, city panorama, and guest privacy.' 
  },
  { 
    year: '2019', 
    title: 'A home for business travellers', 
    body: 'A well-appointed study lounge and high-speed Wi-Fi position Honeyhills as a preferred corporate retreat across Gauteng — where productivity meets altitude.' 
  },
  { 
    year: '2024', 
    title: 'Sleeping over 20, still feeling personal', 
    body: 'Now accommodating 20+ guests across multiple units with en-suite rooms, a gym, braai area, and full English breakfast — without losing the intimacy of a private lodge.' 
  },
];

const sustainability = [
  { stat: '20+', label: 'Guests accommodated' },
  { stat: '360°', label: 'Views over Sandton & Randburg' },
  { stat: '38 min', label: 'From Lanseria International Airport' },
  { stat: '14:00', label: 'Check-in · 10:00 Check-out' },
];

// Repurposed as amenity showcase cards — structure stays identical to original team layout
const team = [
  { name: 'Pool & Jacuzzi', role: 'Overlooking the Highveld skyline', img: '/img/IMG_0247.jpg' },
  { name: 'Gym & Braai Area', role: 'Sweat it out, then fire it up', img: '/img/IMG_0251.jpg' },
  { name: 'Lounge & Study', role: 'Work-ready communal spaces', img: '/img/IMG_0248.jpg' },
  { name: 'En-suite Rooms', role: 'DStv · Air-con · Bar fridge · Wi-Fi', img: '/img/IMG_0245.jpg' },
];

export default function About() {
  
  const handleImageError = (e: SyntheticEvent<HTMLImageElement, Event>) => {
    const img = e.currentTarget;
    if (img.src.endsWith('.jpg')) {
      img.src = img.src.replace('.jpg', '.jpeg');
    } else if (img.src.endsWith('.jpeg')) {
      img.src = img.src.replace('.jpeg', '.JPG');
    } else if (img.src.endsWith('.JPG')) {
      img.src = img.src.replace('.JPG', '.JPEG');
    }
  };

  return (
    <div>

      {/* ── Hero section ── */}
      <section className="container-x pt-12 pb-16">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <span className="pill bg-forest-700 text-cream-50">Honey Hill · Roodepoort · Gauteng</span>
            <h1 className="mt-4 font-serif text-5xl text-forest-900">
              Above the City, <br /> <span className="italic-accent">Close to Everything</span>
            </h1>
            <p className="mt-5 text-sm leading-7 text-forest-800/80">
              Honeyhills Excellence Resort is a private mountaintop lodge in Honey Hill, Roodepoort — 
              elevated above the city with sweeping panoramic views across Sandton and Randburg. 
              Whether you are visiting for a weekend escape or an extended corporate stay, 
              the resort offers a calm, well-appointed retreat without sacrificing convenience.
            </p>
            <p className="mt-4 text-sm leading-7 text-forest-800/80">
              Guests have access to a swimming pool and jacuzzi with a view, a fully equipped gym, 
              an outdoor braai area, communal lounge, study space, and secure gated parking — 
              all set against one of Johannesburg's most distinctive skyline backdrops.
            </p>
            <div className="mt-6 rounded-xl bg-forest-50 p-5 ring-1 ring-forest-100">
              <p className="font-serif italic text-forest-800">
                "Relax by the pool, unwind in the jacuzzi, or enjoy a glass of wine on your private 
                terrace as you take in breathtaking views over the city."
              </p>
              <p className="mt-2 text-[11px] uppercase tracking-wider text-forest-600">
                — Honeyhills Excellence Resort
              </p>
            </div>
          </div>
          
          {/* Framed Hero Image */}
          <div className="relative group px-4 py-4">
            <div className="absolute inset-0 rounded-3xl border-2 border-forest-200/70 translate-x-3 translate-y-3 transition-transform duration-700 group-hover:translate-x-5 group-hover:translate-y-5 -z-10"></div>
            <div className="relative overflow-hidden rounded-3xl shadow-2xl ring-1 ring-forest-100 bg-white">
              <img
                src="/img/IMG_0026.jpg"
                alt="Terrace and pool view at Honeyhills Excellence Resort, overlooking Sandton and Randburg"
                onError={handleImageError}
                className="aspect-[4/5] w-full object-cover transition duration-1000 group-hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Highlight stats ── */}
      <section className="bg-cream-100 py-20">
        <div className="container-x">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {sustainability.map(s => (
              <div key={s.label} className="rounded-2xl bg-cream-50 p-6 text-center ring-1 ring-forest-100">
                <p className="font-serif text-4xl text-forest-800">{s.stat}</p>
                <p className="mt-2 text-xs uppercase tracking-wider text-forest-600">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Location section ── */}
      <section className="container-x py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-center">
          {/* Framed Secondary Image */}
          <div className="relative group order-2 lg:order-1 px-4 py-4">
            <div className="absolute inset-0 rounded-3xl bg-forest-50/80 -translate-x-3 translate-y-3 transition-transform duration-700 group-hover:-translate-x-5 group-hover:translate-y-5 -z-10"></div>
            <div className="relative overflow-hidden rounded-3xl shadow-xl ring-1 ring-forest-100">
              <img
                src="/img/IMG_4.jpg"
                alt="Exterior of Honeyhills Excellence Resort, Honey Hill, Roodepoort"
                onError={handleImageError}
                className="aspect-[5/4] w-full object-cover transition duration-1000 group-hover:scale-105"
              />
            </div>
          </div>
          
          <div className="order-1 lg:order-2">
            <span className="pill">Getting Here</span>
            <h2 className="mt-4 font-serif text-4xl text-forest-900">Roodepoort's Best-Kept Secret</h2>
            <p className="mt-4 text-sm leading-7 text-forest-800/80">
              Situated at 5 Robyn Place in the elevated suburb of Honey Hill, Honeyhills sits 
              above the activity of Johannesburg while remaining close to everything. Lanseria 
              International Airport is 38 minutes away, Westgate Shopping Centre is a short 
              drive, and Kloofendal Municipal Nature Reserve is under 20 minutes on foot. 
              A full English breakfast is served each morning. Check-in from 14:00; check-out by 10:00.
            </p>
            <div className="mt-6 rounded-xl bg-forest-800 p-5 text-cream-50 shadow-md">
              <p className="font-serif italic">
                Ideal for leisure travellers and corporate guests alike — with secure gated parking, 
                free Wi-Fi, and a room that feels like yours from the moment you arrive.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Timeline ── */}
      <section className="container-x pb-16">
        <h2 className="font-serif text-4xl text-forest-900">How Honeyhills grew</h2>
        <p className="mt-3 max-w-xl text-sm text-forest-700/80">
          From a single guest house on the hill to a full resort experience — built one stay at a time.
        </p>
        <ol className="mt-10 relative space-y-8 border-l-2 border-forest-200 pl-8">
          {milestones.map(m => (
            <li key={m.year} className="relative">
              <span className="absolute -left-[42px] flex h-6 w-6 items-center justify-center rounded-full bg-forest-700 text-[10px] font-bold text-cream-50">
                {m.year.slice(2)}
              </span>
              <p className="text-[11px] uppercase tracking-wider text-forest-600">{m.year}</p>
              <p className="mt-1 font-serif text-xl text-forest-900">{m.title}</p>
              <p className="mt-1 text-sm text-forest-700/80">{m.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Good to Know — new section, no new imports, plain JSX + Tailwind ── */}
      <section className="bg-forest-800 py-16">
        <div className="container-x">
          <h2 className="font-serif text-3xl text-cream-50 mb-2">Good to know</h2>
          <p className="text-sm text-forest-300 mb-8 max-w-md">
            Policies and practical details so your stay starts without surprises.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Check-in', value: 'From 14:00' },
              { label: 'Check-out', value: 'By 10:00' },
              { label: 'Breakfast', value: 'Full English, daily' },
              { label: 'Parking', value: 'Free, gated & secure' },
            ].map(item => (
              <div key={item.label} className="rounded-xl bg-forest-700/40 p-5 ring-1 ring-forest-600/40">
                <p className="text-[11px] uppercase tracking-wider text-forest-300 mb-1">{item.label}</p>
                <p className="text-cream-50 font-medium text-sm">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-forest-400">
            <span>✕ No pets allowed</span>
            <span>✕ No smoking on premises</span>
            <span>✕ No bachelor or bachelorette parties</span>
            <span>✓ Children of all ages welcome</span>
          </div>
        </div>
      </section>

      {/* ── Amenities showcase — same card structure as original team section ── */}
      <section className="container-x pb-20 pt-20">
        <h2 className="font-serif text-4xl text-forest-900">What awaits you</h2>
        <p className="mt-3 max-w-xl text-sm text-forest-700/80">
          Every guest has full access to these facilities — included in every stay, no extras.
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map(t => (
            <div key={t.name} className="card overflow-hidden group">
              <div className="overflow-hidden">
                <img 
                  src={t.img} 
                  alt={t.name}
                  onError={handleImageError}
                  className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-110" 
                />
              </div>
              <div className="p-4">
                <p className="font-serif text-lg text-forest-900">{t.name}</p>
                <p className="text-xs uppercase tracking-wider text-forest-600">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <PhilosophyBlock />
      <CTABanner />
    </div>
  );
}
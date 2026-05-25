import PhilosophyBlock from '../components/PhilosophyBlock';
import CTABanner from '../components/CTABanner';

const milestones = [
  { year: '1994', title: 'A seed is planted', body: 'Elena and Marcus Aris purchase 40 hectares of degraded farmland and begin a private reforestation project.' },
  { year: '2003', title: 'First two cabins open', body: 'Built from fallen yellowwood, the Pinewood Hut hosts its first paying guests.' },
  { year: '2011', title: 'Lake restored', body: 'The valley spring is uncapped; the lake returns. Cedar Lake Pod is built on the new shoreline.' },
  { year: '2018', title: 'Carbon-neutral status', body: 'Solar arrays, biogas, and a reedbed treatment plant bring the estate to net-zero operational carbon.' },
  { year: '2024', title: 'Ten signature stays', body: 'The Honeybee Retreat completes our ten-room collection, each one tied to a specific micro-habitat on the estate.' },
];

const sustainability = [
  { stat: '92%', label: 'on-site renewable energy' },
  { stat: '70%', label: 'of kitchen produce grown here' },
  { stat: '0 kg', label: 'landfill waste per guest night' },
  { stat: '15+', label: 'indigenous species reintroduced' },
];

const team = [
  { name: 'Elena Aris', role: 'Founder & Custodian', img: '/img/IMG_0247.jpeg' },
  { name: 'Marcus Aris', role: 'Head of Reforestation', img: '/img/IMG_0251.jpeg' },
  { name: 'Naledi Khumalo', role: 'Estate Manager', img: '/img/IMG_0248.jpeg' },
  { name: 'Tomás Reyes', role: 'Head Chef', img: '/img/IMG_0245.jpeg' },
];

export default function About() {
  return (
    <div>
      <section className="container-x pt-12 pb-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <span className="pill bg-forest-700 text-cream-50">Our Origins</span>
            <h1 className="mt-4 font-serif text-5xl text-forest-900">
              Rooted in <br /> <span className="italic-accent">Conscious Luxury</span>
            </h1>
            <p className="mt-5 text-sm leading-7 text-forest-800/80">
              Founded in 1994, HoneyHills began as a modest reforestation project on degraded farmland in the Emerald Valley.
              Three decades later, the estate is a thriving 40-hectare sanctuary — and the trees we planted as saplings now form
              the canopy you sleep under.
            </p>
            <p className="mt-4 text-sm leading-7 text-forest-800/80">
              Every stay funds the ongoing restoration: a percentage of each reservation flows directly into the Valley
              Wildlife Corridor, the seed bank, and the bursary that puts two local students through hospitality school every year.
            </p>
            <div className="mt-6 rounded-xl bg-forest-50 p-5 ring-1 ring-forest-100">
              <p className="font-serif italic text-forest-800">
                "The forest is not just where we are, it is who we are."
              </p>
              <p className="mt-2 text-[11px] uppercase tracking-wider text-forest-600">— Founder, Elena Aris</p>
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl shadow-lg ring-1 ring-forest-100">
            <img
              src="/img/IMG_0014.jpeg"
              alt="Verdant valley canopy"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
        </div>
      </section>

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

      <section className="container-x py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div className="overflow-hidden rounded-3xl shadow-lg ring-1 ring-forest-100">
            <img
              src="/img/IMG_0249.jpeg"
              alt="Cabin in morning light"
              className="aspect-[5/4] w-full object-cover"
            />
          </div>
          <div>
            <span className="pill">Our Origins</span>
            <h2 className="mt-4 font-serif text-4xl text-forest-900">The Seed of an Idea</h2>
            <p className="mt-4 text-sm leading-7 text-forest-800/80">
              What started as a family escape into the wilderness evolved into a lifelong mission. We saw the delicate beauty of
              the valley being encroached upon and decided to create a barrier of beauty. HoneyHills was built using fallen timber
              and stone quarried from our own hills, ensuring every beam tells a story of the land.
            </p>
            <div className="mt-6 rounded-xl bg-forest-800 p-5 text-cream-50">
              <p className="font-serif italic">
                We believe luxury shouldn't cost the earth. Every guest stay contributes directly to our local wildlife corridor initiative.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x pb-16">
        <h2 className="font-serif text-4xl text-forest-900">A timeline of slow growth</h2>
        <p className="mt-3 max-w-xl text-sm text-forest-700/80">
          Three decades of one valley, told in the milestones that shaped it.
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

      <section className="container-x pb-20">
        <h2 className="font-serif text-4xl text-forest-900">The people of the valley</h2>
        <p className="mt-3 max-w-xl text-sm text-forest-700/80">
          A small, long-tenured team. Many have been on the estate longer than the trees they planted.
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map(t => (
            <div key={t.name} className="card overflow-hidden">
              <img src={t.img} alt={t.name} className="aspect-[4/5] w-full object-cover" />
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

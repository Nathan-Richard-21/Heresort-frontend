const items = [
  { title: 'Sustainable Living', body: 'Powered by renewable energy and zero-waste initiatives. Every element of your stay is designed with the planet in mind.', icon: 'M12 2L4 22h16L12 2z' },
  { title: 'Organic Garden', body: 'Wander through our permaculture garden where we grow 70% of the produce served in our sanctuary kitchen.', icon: 'M12 2C8 8 8 14 12 22 16 14 16 8 12 2z' },
  { title: 'Nature Trails', body: 'Over 15 miles of private, curated trails that lead to hidden waterfalls and panoramic forest vistas.', icon: 'M3 21l6-6 4 4 8-8v6h-2v-2.5l-6 6-4-4-4 4z' },
  { title: 'Slow Rituals', body: 'Daily guided meditation, sensory tea ceremonies, and sound baths at the heart of the forest.', icon: 'M12 3a9 9 0 100 18 9 9 0 000-18zm0 4v5l3 3' },
];

export default function PhilosophyBlock() {
  return (
    <section className="container-x py-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <h2 className="font-serif text-4xl text-forest-900">
            Living in <br /> Harmony
          </h2>
          <p className="mt-4 text-sm text-forest-700/80">
            Our resort is more than a stay — it's a philosophy. We have curated amenities that connect you back to the rhythm of the earth.
          </p>
          <a href="#" className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest-700">
            Discover our philosophy <span aria-hidden>→</span>
          </a>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {items.map(it => (
            <div key={it.title} className="card p-6">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-forest-100 text-forest-700">
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current"><path d={it.icon} /></svg>
              </div>
              <h3 className="font-serif text-lg text-forest-900">{it.title}</h3>
              <p className="mt-2 text-sm text-forest-700/80">{it.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

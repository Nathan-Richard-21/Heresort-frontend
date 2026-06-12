const items = [
  { title: 'Comfortable Accommodation', body: 'Relax in well-designed suites offering privacy and easy access to surrounding amenities and attractions.', icon: 'M3 10h18v8h-2v-2H5v2H3v-8zm2 0V8a2 2 0 012-2h4a2 2 0 012 2v2h6' },
  { title: 'Dining Nearby', body: 'Enjoy a variety of restaurants and cafés within close reach, from casual fast food to popular local dining spots like Mugg & Bean and Doppio Zero.', icon: 'M12 4a8 8 0 100 16 8 8 0 000-16zm0 4a4 4 0 110 8 4 4 0 010-8z' },
  { title: 'Explore Nature & Parks', body: 'Discover nearby green spaces and nature spots including Kloofendal Nature Reserve, Walter Sisulu Botanical Gardens, and several local parks.', icon: 'M3 20l6-8 4 5 5-9 5 12H3z' },
  { title: 'Relax & Explore at Your Own Pace', body: 'A convenient base to unwind, with shopping, dining, nature reserves, and attractions all within a short drive.', icon: 'M12 2C8 8 8 14 12 22 16 14 16 8 12 2z' },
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
            Escape into refined comfort where scenic beauty, luxury hospitality, and unforgettable experiences meet.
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

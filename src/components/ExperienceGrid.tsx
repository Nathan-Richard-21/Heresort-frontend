export default function ExperienceGrid() {
  return (
    <section className="container-x py-20">
      <div className="mb-10 text-center">
        <h2 className="font-serif text-4xl text-forest-900">Nature Retreats</h2>
        <p className="mt-3 text-sm text-forest-700/80">Curated experiences designed to help you relax, unwind, and reconnect with nature.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <div className="card overflow-hidden p-6">
          <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-forest-100 text-forest-700">
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current"><path d="M12 2L4 22h16L12 2z"/></svg>
          </div>
          <h3 className="font-serif text-2xl text-forest-900">A Retreat Above Ordinary</h3>
          <p className="mt-2 text-sm text-forest-700/80">
            Unwind in elegant spaces crafted for rest, renewal, and scenic escape.
          </p>
          <a href="#" className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest-700">
            Explore <span aria-hidden>→</span>
          </a>
        </div>

        <div className="relative overflow-hidden rounded-2xl md:col-span-2">
          <img
            src="/img/IMG_0028.jpeg"
            alt="Hilltop Serenity"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-900/70 via-forest-900/30 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-cream-50">
            <h3 className="font-serif text-2xl">Hilltop Serenity</h3>
            <p className="mt-1 text-sm text-cream-100/90 max-w-md">Experience peaceful luxury surrounded by breathtaking panoramic views.</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl md:col-span-2">
          <img
            src="/img/IMG_0010.jpeg"
            alt="Acacia treehouse canopy"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="rounded-2xl bg-forest-800 p-6 text-cream-50">
          <h3 className="font-serif text-2xl">Sustainably Crafted</h3>
          <p className="mt-2 text-sm text-cream-100/80">
            Every space is designed with care, combining modern comfort with the tranquility of nature for a truly restorative escape.
          </p>
          <div className="mt-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-cream-100/30">
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-cream-50"><path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" /></svg>
          </div>
        </div>
      </div>
    </section>
  );
}

import { Link } from 'react-router-dom';

export default function CTABanner() {
  return (
    <section className="container-x py-10">
      <div className="rounded-3xl bg-forest-800 px-8 py-14 text-center text-cream-50 shadow-lg">
        <h2 className="font-serif text-3xl md:text-4xl">Ready to find your peace?</h2>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to="/booking" className="rounded-full bg-cream-50 px-6 py-3 text-sm font-medium text-forest-900 hover:bg-white">
            Check Availability
          </Link>
          <Link to="/rooms" className="rounded-full border border-cream-100/40 px-6 py-3 text-sm font-medium text-cream-50 hover:bg-forest-700">
            View Rates
          </Link>
        </div>
      </div>
    </section>
  );
}

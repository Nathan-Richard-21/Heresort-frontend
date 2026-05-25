import type { Testimonial } from '../types';

export default function TestimonialBlock({ items }: { items: Testimonial[] }) {
  if (!items?.length) return null;
  const featured = items[0];
  return (
    <section className="container-x py-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-serif text-3xl text-clay-500">99</p>
        <blockquote className="mt-4 font-serif text-2xl italic leading-relaxed text-forest-900 md:text-3xl">
          "{featured.quote}"
        </blockquote>
        <div className="mt-6 flex items-center justify-center gap-3">
          <div className="h-10 w-10 rounded-full bg-forest-200" />
          <div className="text-left">
            <p className="text-sm font-semibold text-forest-900">{featured.guest_name}</p>
            <p className="text-[11px] uppercase tracking-wider text-forest-600">{featured.title}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

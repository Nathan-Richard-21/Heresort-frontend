import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-24 bg-forest-900 text-cream-100">
      <div className="container-x py-16">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <h3 className="font-serif text-xl text-cream-50">HoneyHills</h3>
            <p className="mt-3 text-sm text-cream-200/80">
              A nature-inspired sanctuary. Designed for slow living, deep rest, and conscious luxury.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-cream-50/80">Explore</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/rooms" className="hover:text-white">Rooms</Link></li>
              <li><Link to="/gallery" className="hover:text-white">Gallery</Link></li>
              <li><Link to="/about" className="hover:text-white">About</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-cream-50/80">Visit</h4>
            <ul className="mt-3 space-y-2 text-sm text-cream-200/90">
              <li>5 Robyn Place, Honey Hill</li>
              <li>Roodepoort, 1724, Gauteng</li>
              <li>+27 61 538 2183 / +27 11 568 6155</li>
              <li>stay@heresorts.co.za</li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-cream-50/80">Newsletter</h4>
            <p className="mt-3 text-sm text-cream-200/80">Slow stories, seasonal offers — once a month.</p>
            <form className="mt-3 flex gap-2">
              <input className="flex-1 rounded-full border border-forest-700 bg-forest-800 px-4 py-2 text-sm text-cream-50 placeholder-cream-200/50 focus:outline-none" placeholder="Your email" />
              <button className="rounded-full bg-cream-50 px-4 py-2 text-sm font-medium text-forest-900 hover:bg-white">Join</button>
            </form>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-forest-700 pt-6 text-xs text-cream-200/70 md:flex-row md:items-center md:justify-between">
          <p>© { new Date().getFullYear()} HoneyHills Excellence Resorts. Designed for slow living.</p>
          <p>
            Sustainability · Privacy Policy · Terms of Service ·{' '}
            <Link to="/admin/login" className="hover:text-white">Staff sign-in</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

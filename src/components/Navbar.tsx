import { Link, NavLink, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';

const links = [
  { to: '/rooms', label: 'Rooms' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`sticky top-0 z-50 transition-all ${
        scrolled ? 'bg-cream-50/90 backdrop-blur shadow-sm' : 'bg-transparent'
      }`}
    >
      <div className="container-x flex items-center justify-between py-5">
        <Link to="/" className="flex items-center gap-2 font-serif text-xl font-semibold text-forest-800">
          <svg viewBox="0 0 24 24" className="h-7 w-7 fill-forest-700">
            <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
          </svg>
          HoneyHills
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `text-sm font-medium transition ${
                  isActive ? 'text-forest-800 underline underline-offset-8 decoration-forest-600 decoration-2' : 'text-forest-700 hover:text-forest-900'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:block">
          <Link to="/booking" className="btn-primary">
            Book Now
          </Link>
        </div>

        <button
          onClick={() => setOpen(o => !o)}
          aria-label="Toggle menu"
          className="md:hidden rounded-md p-2 text-forest-800 hover:bg-forest-100"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current">
            {open ? (
              <path d="M18.3 5.71L12 12l6.3 6.29-1.42 1.42L10.59 13.4 4.29 19.7l-1.41-1.41L9.17 12 2.88 5.71l1.41-1.41 6.3 6.29 6.29-6.29z" />
            ) : (
              <path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z" />
            )}
          </svg>
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-forest-100 bg-cream-50">
          <div className="container-x flex flex-col gap-3 py-4">
            {links.map(l => (
              <NavLink key={l.to} to={l.to} className="py-2 text-forest-800">
                {l.label}
              </NavLink>
            ))}
            <Link to="/booking" className="btn-primary mt-2 w-full">
              Book Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

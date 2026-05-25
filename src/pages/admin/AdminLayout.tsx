import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { getAdminToken, setAdminToken } from '../../services/api';

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/rooms', label: 'Rooms' },
  { to: '/admin/bookings', label: 'Bookings' },
  { to: '/admin/enquiries', label: 'Enquiries' },
];

export default function AdminLayout() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!getAdminToken()) navigate('/admin/login', { replace: true });
  }, [navigate]);

  const logout = () => {
    setAdminToken(null);
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-cream-100">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-forest-100 bg-forest-900 text-cream-100 lg:flex">
        <div className="px-6 py-6">
          <p className="font-serif text-xl text-cream-50">HoneyHills</p>
          <p className="text-[11px] uppercase tracking-wider text-forest-300">Estate Admin</p>
        </div>
        <nav className="flex-1 px-3">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `block rounded-lg px-4 py-2.5 text-sm transition ${
                  isActive ? 'bg-forest-700 text-cream-50' : 'text-cream-100/80 hover:bg-forest-800 hover:text-cream-50'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <button onClick={logout} className="m-3 rounded-lg border border-forest-700 px-4 py-2 text-sm text-cream-100 hover:bg-forest-800">
          Sign out
        </button>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-forest-100 bg-cream-50/90 backdrop-blur">
          <div className="flex items-center justify-between px-6 py-4">
            <nav className="flex gap-2 lg:hidden">
              {links.map(l => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    `rounded-full px-3 py-1 text-xs font-medium ${
                      isActive ? 'bg-forest-700 text-cream-50' : 'bg-forest-100 text-forest-800'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
            <p className="hidden text-sm text-forest-700 lg:block">Welcome back, Estate Manager</p>
            <button onClick={logout} className="rounded-full bg-forest-700 px-4 py-1.5 text-xs text-cream-50 lg:hidden">
              Sign out
            </button>
          </div>
        </header>

        <main className="p-6 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

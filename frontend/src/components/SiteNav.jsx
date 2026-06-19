import { Link, useLocation } from 'react-router-dom';
import Brand from './brand';

const LINKS = [
  { to: '/#vehicles', label: 'Kampery', exact: false, hash: true },
  { to: '/about', label: 'O nas', exact: true },
  { to: '/contact', label: 'Kontakt', exact: true },
];

export default function SiteNav() {
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-stone-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">

        <Link to="/" className="hover:opacity-80 transition-opacity">
          <Brand />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {LINKS.map(({ to, label, exact, hash }) => {
            const isActive = exact
              ? pathname === to
              : hash
                ? pathname === '/'
                : pathname.startsWith(to);
            return hash ? (
              <a
                key={label}
                href={to}
                className={[
                  'transition-colors',
                  isActive
                    ? 'text-emerald-700 font-semibold'
                    : 'text-gray-500 hover:text-emerald-700',
                ].join(' ')}
              >
                {label}
              </a>
            ) : (
              <Link
                key={label}
                to={to}
                className={[
                  'transition-colors',
                  isActive
                    ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600 pb-0.5'
                    : 'text-gray-500 hover:text-emerald-700',
                ].join(' ')}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="text-sm font-medium text-gray-600 hover:text-emerald-700 transition-colors px-3 py-2"
          >
            Zaloguj się
          </Link>
          <Link
            to="/register"
            className="text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            Zarejestruj
          </Link>
        </div>

      </div>
    </header>
  );
}

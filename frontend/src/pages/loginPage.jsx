import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { auth } from "../services/api";

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await auth.login(email, password);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify({ id: data.user.id, email: data.user.email }));
      navigate(redirectTo || '/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex h-screen">
      <section className="hidden md:flex flex-1 flex-col items-center justify-center gap-10 p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, rgb(6,95,70) 0%, rgb(5,150,105) 100%)' }}>
        <div className="absolute top-16 -left-8 w-72 h-72 bg-emerald-300/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-12 -right-8 w-56 h-56 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-800/30 rounded-full blur-3xl pointer-events-none" />

        <div className="relative text-center">
          <h2 className="text-3xl font-bold text-white mb-3 tracking-tight">BookCamper</h2>
          <p className="text-white/60 text-sm max-w-xs leading-relaxed">
            Aplikacja do rezerwacji kamperów - planuj wyjazdy szybko i bezpiecznie.
          </p>
        </div>
        <div className="relative flex flex-col gap-3 w-full max-w-xs">
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/10">
            <div className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
            <span className="text-sm text-white/85">Rezerwacja online w kilka minut</span>
          </div>
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/10">
            <div className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
            <span className="text-sm text-white/85">Sprawdzone kampery i przejrzyste ceny</span>
          </div>
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/10">
            <div className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
            <span className="text-sm text-white/85">Bezpieczne zarządzanie rezerwacjami</span>
          </div>
        </div>

      </section>

      <section className="flex-1 flex items-center justify-center p-10 bg-white">
        <div className="w-full max-w-md">

          <Link to="/" className="inline-block text-sm text-emerald-700 hover:text-emerald-800 transition-colors mb-6">
            ◀ Wróć na stronę główną
          </Link>

          <h1 className="text-3xl font-bold text-dark mb-2">Zaloguj się</h1>
          <p className="text-sm text-muted mb-8">Zarządzaj swoimi rezerwacjami i planuj kolejne wyjazdy.</p>

          {error && (
            <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 text-sm mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-semibold text-dark">Email</label>
              <input
                id="email"
                type="email"
                placeholder="Adres email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="px-3 py-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-sm font-semibold text-dark">Hasło</label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="px-3 py-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="py-3 bg-amber-400 hover:bg-amber-500 disabled:bg-gray-300 disabled:cursor-not-allowed text-gray-900 font-semibold rounded-lg transition-colors mt-1"
            >
              {loading ? 'Logowanie...' : 'Zaloguj'}
            </button>
          </form>

          <p className="text-center text-sm text-muted mt-6">
            Nie masz konta?{' '}
            <Link to="/register" className="text-emerald-700 hover:underline font-medium">Zarejestruj się</Link>
          </p>

        </div>
      </section>

    </main>
  );
}

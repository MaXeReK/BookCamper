import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../services/api';

const inputClass = "px-3 py-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition-colors";

export default function RegisterPage() {
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '', firstName: '', lastName: '', phoneNumber: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      return setError('Hasła nie są identyczne');
    }
    if (form.password.length < 8) {
      return setError('Hasło musi mieć co najmniej 8 znaków');
    }

    setLoading(true);
    try {
      const data = await auth.register(form.email, form.password, form.firstName, form.lastName, form.phoneNumber);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify({ id: data.user.id, email: data.user.email }));
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex h-screen">
      <section className="flex-1 flex items-center justify-center p-10 bg-white overflow-y-auto">
        <div className="w-full max-w-md py-4">

          <Link to="/" className="inline-block text-sm text-emerald-700 hover:text-emerald-800 transition-colors mb-6">
            ◀ Wróć na stronę główną
          </Link>

          <h1 className="text-3xl font-bold text-dark mb-2">Utwórz konto</h1>
          <p className="text-sm text-muted mb-8">Zarejestruj się, aby rezerwować kampery.</p>

          {error && (
            <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 text-sm mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="firstName" className="text-sm font-semibold text-dark">Imię</label>
                <input id="firstName" name="firstName" type="text" placeholder="Jan"
                  value={form.firstName} onChange={handleChange} className={inputClass} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="lastName" className="text-sm font-semibold text-dark">Nazwisko</label>
                <input id="lastName" name="lastName" type="text" placeholder="Kowalski"
                  value={form.lastName} onChange={handleChange} className={inputClass} />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-semibold text-dark">Email <span className="text-red-500">*</span></label>
              <input id="email" name="email" type="email" placeholder="twoj@email.com"
                value={form.email} onChange={handleChange} required className={inputClass} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-sm font-semibold text-dark">Hasło <span className="text-red-500">*</span></label>
              <input id="password" name="password" type="password" placeholder="min. 8 znaków"
                value={form.password} onChange={handleChange} required className={inputClass} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="confirmPassword" className="text-sm font-semibold text-dark">Potwierdź hasło <span className="text-red-500">*</span></label>
              <input id="confirmPassword" name="confirmPassword" type="password" placeholder="••••••••"
                value={form.confirmPassword} onChange={handleChange} required className={inputClass} />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="py-3 bg-amber-400 hover:bg-amber-500 disabled:bg-gray-300 disabled:cursor-not-allowed text-gray-900 font-semibold rounded-lg transition-colors mt-1"
            >
              {loading ? 'Rejestrowanie...' : 'Zarejestruj się'}
            </button>
          </form>

          <p className="text-center text-sm text-muted mt-6">
            Masz już konto? {' '}
            <Link to="/login" className="text-emerald-700 hover:underline font-medium">Zaloguj się</Link>
          </p>

        </div>
      </section>
<section className="hidden md:flex flex-1 flex-col items-center justify-center gap-10 p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, rgb(6,95,70) 0%, rgb(5,150,105) 100%)' }}>

        <div className="absolute top-16 -left-8 w-72 h-72 bg-emerald-300/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-12 -right-8 w-56 h-56 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-800/30 rounded-full blur-3xl pointer-events-none" />

        <div className="relative text-center">
          <h2 className="text-3xl font-bold text-white mb-3 tracking-tight">Załóż konto</h2>
          <p className="text-white/60 text-sm max-w-xs leading-relaxed">
            Tylko tyle dzieli Cię od twoich wymarzonych wakacji.
          </p>
        </div>

        <div className="relative flex flex-col gap-3 w-full max-w-xs">
          {[
            'Bezpłatna rejestracja w 60 sekund',
            'Dostęp do wszystkich dostępnych kamperów',
            'Historia rezerwacji w jednym miejscu',
          ].map(text => (
            <div key={text} className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/10">
              <div className="w-2 h-2 rounded-full bg-green-400 flex-shrink-0" />
              <span className="text-sm text-white/85">{text}</span>
            </div>
          ))}
        </div>

      </section>
    </main>
  );
}

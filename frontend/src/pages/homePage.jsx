import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import VehicleCard from '../components/VehicleCard';
import { vehicles as vehiclesApi } from '../services/api';

const STEPS = [
  { n: '01', icon: '🔍', title: 'Wybierz kampera', desc: 'Przeglądaj naszą flotę i znajdź pojazd dopasowany do Twoich potrzeb.'},
  { n: '02', icon: '📅', title: 'Zarezerwuj termin', desc: 'Wybierz daty, sprawdź dostępność na kalendarzu i złóż rezerwację w kilka sekund.'},
  { n: '03', icon: '🚐', title: 'Ruszaj w drogę!', desc: 'Odbierz kampera, podpisz umowę i wyruszaj na wymarzoną trasę po Polsce lub Europie.'},
];

const STATS = [
  { value: '200+', label: 'Zadowolonych klientów'},
  { value: '5', label: 'Kamperów w flocie'},
  { value: '5+', label: 'Lat doświadczenia'},
  { value: '4.8 ★', label: 'Średnia ocena'},
];

const FEATURES = [
  { icon: '🛡️', title: 'Ubezpieczenie', desc: 'Każdy pojazd objęty jest kompleksowym ubezpieczeniem AC/OC bez ukrytych dopłat.'},
  { icon: '✅', title: 'Elastyczna rezygnacja', desc: 'Bezpłatne anulowanie rezerwacji do 24 godzin przed planowanym odbiorem kampera.'},
  { icon: '🧽', title: 'Zawsze czysty pojazd', desc: 'Każdy kamper wydawany jest po dokładnym sprzątaniu.'},
    { icon: '🔧', title: 'Bezpiecznie', desc: 'Przed wydaniem każdy kamper jest sprawdzany pod kątem technicznym.'},
];

export default function HomePage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    vehiclesApi.list()
      .then(data => setVehicles(data.slice(0, 6)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-stone-50">
      <SiteNav />
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-600 text-white">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-emerald-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 -left-20 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-24 lg:py-36">
          <div className="max-w-2xl">
            <h1 className="text-white text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              Wynajmij kampera<br />
              <span className="text-amber-400">i ruszaj w drogę</span>
            </h1>
            <p className="text-emerald-100 text-lg sm:text-xl mb-10 leading-relaxed max-w-xl">
              Wolność na czterech kółkach. Wybierz kamper, ustal trasę i wyrusz.
            </p >
            <div className="flex flex-wrap gap-4">
              <a href="#vehicles"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-amber-400 hover:bg-amber-300 text-emerald-900 font-bold rounded-xl shadow-lg shadow-amber-400/30 transition-all hover:scale-105 text-sm">
                🚐 Przeglądaj kampery
              </a>
              <Link to="/register"
                className="inline-flex items-center gap-2 px-7 py-3.5 border-2 border-white/30 hover:border-white/70 text-white font-semibold rounded-xl transition-all hover:bg-white/10 text-sm">
                Utwórz konto 
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-14 bg-stone-50"
          style={{ clipPath: 'ellipse(55% 100% at 50% 100%)' }} />
      </section>
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-3">Jak to działa?</h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            Rezerwacja kampera to tylko 3 proste kroki. Od wyboru do drogi - szybko i bez komplikacji.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {STEPS.map((s, i) => (
            <div key={s.n} className="relative text-center group">
              {i < STEPS.length - 1 && (
                <div className="hidden md:block absolute top-10 left-[calc(50%+3.5rem)] right-0 h-px bg-gradient-to-r from-emerald-300 via-emerald-200 to-transparent" />
              )}
              <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-50 border-2 border-emerald-200 rounded-2xl text-3xl mb-5 shadow-sm group-hover:border-emerald-400 group-hover:bg-emerald-100 transition-colors">
                {s.icon}
              </div>
              <span className="block text-xs font-bold text-emerald-500 uppercase tracking-widest mb-1">{s.n}</span>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">{s.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="vehicles" className="bg-white py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Nasze kampery</h2>
              <p className="text-gray-500">Sprawdzone pojazdy gotowe na każdą trasę</p>
            </div>
            <Link to="/login"
              className="hidden sm:inline-flex text-sm text-emerald-600 hover:text-emerald-800 font-semibold transition-colors">
              Zaloguj się, aby zarezerwować 
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-stone-100 rounded-2xl h-80 animate-pulse" />
              ))}
            </div>
          ) : vehicles.length === 0 ? (
            <p className="text-center text-gray-400 py-20 text-lg">Brak dostępnych kamperów.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {vehicles.map(v => <VehicleCard key={v._id} vehicle={v} />)}
            </div>
          )}
        </div>
      </section>
      <section className="bg-emerald-900 text-white py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {STATS.map(s => (
              <div key={s.label}>
                <p className="text-4xl font-extrabold text-amber-400 mb-1">{s.value}</p>
                <p className="text-emerald-200 text-sm font-medium">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-3">Dlaczego BookCamper?</h2>
          <p className="text-gray-500 max-w-lg mx-auto">
            Stawiamy na komfort, bezpieczeństwo i pełną transparentność na każdym etapie wynajmu.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map(f => (
            <div key={f.title}
              className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 hover:shadow-md hover:-translate-y-1 transition-all duration-200">
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-semibold text-gray-800 mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-24">
        <div className="bg-gradient-to-r from-emerald-700 to-emerald-500 rounded-3xl p-10 sm:p-14 text-center text-white shadow-xl">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Gotowy na przygodę?</h2>
          <p className="text-emerald-100 mb-10 text-lg max-w-lg mx-auto leading-relaxed">
            Dołącz do setek zadowolonych podróżników.<br />
            Pierwsza rezerwacja zajmuje mniej niż 5 minut.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register"
              className="px-8 py-3.5 bg-amber-400 hover:bg-amber-300 text-emerald-900 font-bold rounded-xl shadow-lg transition-all hover:scale-105">
              Zarezerwuj teraz
            </Link>
            <Link to="/about"
              className="px-8 py-3.5 border-2 border-white/40 hover:border-white text-white font-semibold rounded-xl transition-all hover:bg-white/10">
              Dowiedz się więcej
            </Link>
          </div>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';

const INFO_CARDS = [
  {
    icon: '📍',
    title: 'Adres',
    lines: ['ul. Turystyczna 12', '02-015 Warszawa', 'woj. mazowieckie'],
  },
  {
    icon: '📞',
    title: 'Telefon i email',
    lines: ['+48 123 456 789', 'kontakt@bookcamper.pl', 'Pon–Pt 8:00–18:00'],
  },
  {
    icon: '🕐',
    title: 'Godziny otwarcia',
    lines: ['Poniedziałek–Piątek: 8:00–16:00', 'Sobota: 9:00–14:00', 'Niedziela: nieczynne'],
  },
];


export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSending(true);
    setTimeout(() => { setSent(true); setSending(false); }, 800);
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <SiteNav />
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-600 text-white py-24">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 -left-16 w-72 h-72 bg-amber-400/10 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 bg-amber-400/20 text-amber-300 text-xs font-semibold rounded-full mb-6 border border-amber-400/30 uppercase tracking-wide">
            📬 Napisz lub wpadnij do nas
          </span>
          <h1 className="text-white text-4xl sm:text-5xl font-extrabold mb-5">Kontakt</h1>
          <p className="text-emerald-100 text-lg max-w-xl mx-auto leading-relaxed">
            Masz pytania dotyczące wynajmu, cen lub dostępności? Chętnie odpowiemy.
            Zadzwoń, napisz lub odwiedź nas osobiście.
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-14 bg-stone-50"
          style={{ clipPath: 'ellipse(55% 100% at 50% 100%)' }} />
      </section>
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {INFO_CARDS.map(card => (
            <div key={card.title}
              className="bg-white rounded-2xl shadow-sm border border-stone-100 p-7 text-center hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <div className="text-4xl mb-4">{card.icon}</div>
              <h3 className="font-semibold text-gray-800 mb-3">{card.title}</h3>
              <div className="space-y-1">
                {card.lines.map((line, i) => (
                  <p key={i} className={`text-sm ${i === 0 ? 'text-gray-700 font-medium' : 'text-gray-400'}`}>{line}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-white py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Wyślij wiadomość</h2>
              <p className="text-gray-400 text-sm mb-8">Odpiszemy w ciągu jednego dnia roboczego.</p>

              {sent ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center">
                  <div className="text-4xl mb-3">✅</div>
                  <h3 className="font-semibold text-emerald-800 text-lg mb-1">Wiadomość wysłana!</h3>
                  <p className="text-emerald-600 text-sm">Odpiszemy na adres <strong>{form.email}</strong> najszybciej jak to możliwe.</p>
                  <button onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', message: '' }); }}
                    className="mt-5 text-sm text-emerald-600 hover:text-emerald-800 font-medium underline underline-offset-2">
                    Wyślij kolejną wiadomość
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-semibold text-gray-700">Imię i nazwisko *</label>
                      <input
                        type="text" required placeholder="Jan Kowalski"
                        value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                        className="px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-semibold text-gray-700">Telefon</label>
                      <input
                        type="tel" placeholder="+48 123 456 789"
                        value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                        className="px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-gray-700">Email *</label>
                    <input
                      type="email" required placeholder="twoj@email.com"
                      value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      className="px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-gray-700">Wiadomość *</label>
                    <textarea
                      required rows={5} placeholder="Np. pytanie o dostępność kampera w sierpniu..."
                      value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                      className="px-3 py-2.5 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <button
                    type="submit" disabled={sending}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-semibold rounded-xl transition-colors shadow-sm"
                  >
                    {sending ? 'Wysyłanie...' : 'Wyślij wiadomość'}
                  </button>
                </form>
              )}
            </div>

            {/* Mapa */}
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Gdzie nas znaleźć</h2>
              <p className="text-gray-400 text-sm mb-8">ul. Turystyczna 12, 02-015 Warszawa</p>

              <div className="rounded-2xl overflow-hidden border border-stone-200 shadow-sm h-72 bg-emerald-50 flex items-center justify-center relative">
                <iframe
                  title="Mapa BookCamper"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d11633.463678701555!2d20.974806210812456!3d52.19551654588474!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x471ecccd44c67153%3A0x9c89f98e10d2db5!2sTurystyczna%2012%2C%2002-634%20Warszawa!5e0!3m2!1spl!2spl!4v1781730852266!5m2!1spl!2spl"
                  className="w-full h-full border-0"
                  loading="lazy"
                />
                
              </div>

              <a
                href="https://www.google.com/maps?ll=52.196982,20.997851&z=13&t=m&hl=pl&gl=PL&mapclient=embed&q=Turystyczna+12+02-634+Warszawa"
                target="_blank" rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-sm text-emerald-600 hover:text-emerald-800 font-medium transition-colors"
              >
                Otwórz w mapach ▶
              </a>
            </div>

          </div>
        </div>
      </section>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-24">
        <div className="bg-gradient-to-r from-emerald-700 to-emerald-500 rounded-3xl p-10 sm:p-14 text-center text-white shadow-xl">
          <h2 className="text-3xl font-bold mb-4">Gotowy, żeby zarezerwować?</h2>
          <p className="text-emerald-100 mb-8 text-lg max-w-lg mx-auto">
            Nie czekaj, sprawdź dostępność kamperów i zarezerwuj termin online w kilka minut.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register"
              className="px-8 py-3.5 bg-amber-400 hover:bg-amber-300 text-emerald-900 font-bold rounded-xl shadow-lg transition-all hover:scale-105">
              Zarezerwuj teraz
            </Link>
            <a href="tel:+48123456789"
              className="px-8 py-3.5 border-2 border-white/40 hover:border-white text-white font-semibold rounded-xl transition-all hover:bg-white/10">
              📞 Zadzwoń do nas
            </a>
          </div>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}

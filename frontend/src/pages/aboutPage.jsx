import { Link } from 'react-router-dom';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';

const TEAM = [
  {
    initials: 'JK',
    name: 'Janek Kowalski',
    role: 'Założyciel',
    bio: 'Pasjonat podróży kamperowych od 15 lat. Przejechał ponad 30 000 km po Europie i jest autorem bloga o wolnym życiu w drodze.',
    color: 'bg-emerald-100 text-emerald-700',
  },
  {
    initials: 'TD',
    name: 'Tomasz Dybek',
    role: 'Kierownik floty',
    bio: 'Mechanik z 20-letnim doświadczeniem w serwisie pojazdów użytkowych. Dba o to, aby każdy kamper był w perfekcyjnym stanie technicznym.',
    color: 'bg-amber-100 text-amber-700',
  },
  {
    initials: 'MJ',
    name: 'Ania Kowalska',
    role: 'Obsługa klienta',
    bio: 'Zawsze uśmiechnięta i gotowa do pomocy. Specjalizuje się w planowaniu tras i chętnie doradzi najlepsze miejsca na camping w Polsce.',
    color: 'bg-sky-100 text-sky-700',
  },
];

const VALUES = [
  {
    icon: '🤝',
    title: 'Zaufanie',
    desc: 'Transparentność w cenach i warunkach najmu to dla nas priorytet. Żadnych ukrytych kosztów ani drobnego druku.',
  },
  {
    icon: '🌱',
    title: 'Zrównoważony rozwój',
    desc: 'Sukcesywnie wymieniamy flotę na pojazdy spełniające normy Euro 6 i inwestujemy w nowoczesne technologie.',
  },
  {
    icon: '❤️',
    title: 'Pasja',
    desc: 'Kochamy podróże i chcemy, abyś Ty też miał niezapomniane wspomnienia. Każda wyprawa to dla nas coś wyjątkowego.',
  },
];

const TIMELINE = [
  { year: '2018', text: 'Założenie BookCamper - zakup kampera, garaż pod Warszawą i wielkie marzenia.' },
  { year: '2021', text: 'Powiększenie floty do 5 pojazdów, uruchomienie platformy rezerwacyjnej online.' },
  { year: '2023', text: 'Przekroczyliśmy 300 zrealizowanych wynajmów.' },
  { year: '2025', text: 'Rozbudowa floty do 8 kamperów.' },
];

export default function AboutPage() {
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
            🏕️ Nasza historia
          </span>
          <h1 className="text-white text-4xl sm:text-5xl font-extrabold mb-5">O BookCamper</h1>
          <p className="text-emerald-100 text-lg max-w-2xl mx-auto leading-relaxed">
            Od 2019 roku pomagamy odkrywać piękno Polski i Europy na własnych zasadach -
            bez pośpiechu, bez kompromisów.
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-14 bg-stone-50"
          style={{ clipPath: 'ellipse(55% 100% at 50% 100%)' }} />
      </section>
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-20">
        <div className="bg-white rounded-3xl shadow-sm border border-stone-100 p-8 sm:p-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Skąd się wzięliśmy?</h2>
          <div className="text-gray-600 leading-relaxed space-y-4">
            <p>
              BookCamper powstał w 2019 roku z pasji do wolnych podróży i frustracji skomplikowanymi
              procesami wynajmu pojazdów. Założyciel Janek Kowalski, po nieudanej próbie wynajęcia
              kampera przez kilka różnych firm, postanowił stworzyć platformę łączącą prostotę
              z profesjonalizmem.
            </p>
            <p>
              Zaczęliśmy od dwóch kamperów i garażu pod Warszawą. Dziś dysponujemy flotą ponad
              8 pojazdów różnych klas - od kompaktowych vanów idealnych dla par po przestronne
              kampery dla całej rodziny z dziećmi i psem.
            </p>
            <p>
              Każdy pojazd przechodzi regularny serwis techniczny i szczegółowe sprzątanie przed
              każdym wynajmem. Wierzymy, że dobra podróż zaczyna się od zaufania do sprzętu
              i poczucia bezpieczeństwa - dlatego nie idziemy na skróty.
            </p>
          </div>
        </div>
      </section>
      <section className="bg-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-800 mb-3">Nasze kamienie milowe</h2>
            <p className="text-gray-500">Kilka lat intensywnego wzrostu i cennych doświadczeń</p>
          </div>
          <div className="relative">
            <div className="absolute left-6 sm:left-1/2 top-0 bottom-0 w-px bg-emerald-200 -translate-x-px" />
            <div className="space-y-8">
              {TIMELINE.map((item, i) => (
                <div key={item.year} className={`relative flex items-start gap-6 sm:gap-10 ${i % 2 === 0 ? 'sm:flex-row' : 'sm:flex-row-reverse'}`}>
                  <div className={`sm:w-[45%] ${i % 2 === 0 ? 'sm:text-right' : 'sm:text-left'} pl-14 sm:pl-0`}>
                    <div className="absolute left-0 sm:left-1/2 w-12 h-12 bg-emerald-600 text-white text-sm font-bold rounded-full flex items-center justify-center shadow-md sm:-translate-x-1/2 -translate-y-0.5 shrink-0">
                      {item.year.slice(2)}
                    </div>
                    <span className="block text-xs font-bold text-emerald-500 uppercase tracking-widest mb-1">{item.year}</span>
                    <p className="text-gray-600 text-sm leading-relaxed">{item.text}</p>
                  </div>
                  <div className="hidden sm:block sm:w-[45%]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section id="team" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-gray-800 mb-3">Nasz zespół</h2>
          <p className="text-gray-500 max-w-lg mx-auto">
            Ludzie, którzy sprawiają, że każda Twoja podróż jest bezpieczna i niezapomniana
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {TEAM.map(member => (
            <div key={member.name}
              className="text-center p-6 bg-white rounded-2xl border border-stone-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <div className={`w-20 h-20 ${member.color} rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 shadow-sm`}>
                {member.initials}
              </div>
              <h3 className="font-semibold text-gray-800 mb-0.5">{member.name}</h3>
              <p className="text-xs text-emerald-600 font-semibold mb-3 uppercase tracking-wide">{member.role}</p>
              <p className="text-gray-500 text-sm leading-relaxed">{member.bio}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-emerald-900 text-white py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-white text-3xl font-bold mb-3">Nasze wartości</h2>
            <p className="text-emerald-300 max-w-lg mx-auto">
              Zasady, którymi kierujemy się każdego dnia - w pracy i w podróży.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {VALUES.map(v => (
              <div key={v.title}
                className="bg-emerald-800/50 border border-emerald-700 rounded-2xl p-8 text-center hover:bg-emerald-800 transition-colors">
                <div className="text-4xl mb-4">{v.icon}</div>
                <h3 className="text-lg font-semibold mb-2 text-white">{v.title}</h3>
                <p className="text-emerald-300 text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 my-24">
        <div className="bg-gradient-to-r from-emerald-700 to-emerald-500 rounded-3xl p-10 sm:p-14 text-center text-white shadow-xl">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Czas na Twoją przygodę</h2>
          <p className="text-emerald-100 mb-10 text-lg max-w-lg mx-auto leading-relaxed">
            Sprawdź naszą flotę i zarezerwuj swojego kampera już dziś.
            Dołącz do rodziny BookCamper!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register"
              className="px-8 py-3.5 bg-amber-400 hover:bg-amber-300 text-emerald-900 font-bold rounded-xl shadow-lg transition-all hover:scale-105">
              Zarezerwuj teraz
            </Link>
            <Link to="/"
              className="px-8 py-3.5 border-2 border-white/40 hover:border-white text-white font-semibold rounded-xl transition-all hover:bg-white/10">
              Strona główna
            </Link>
          </div>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}

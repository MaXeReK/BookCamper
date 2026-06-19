import { Link } from 'react-router-dom';
export default function SiteFooter() {
  return (
    <footer className="bg-emerald-950 text-emerald-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 sm:grid-cols-3 gap-10">

        <div>
          <div className="text-white font-bold text-xl mb-4">BookCamper</div>
          <p className="text-sm text-emerald-400 leading-relaxed">
            Twój partner w podróżach kamperami.<br />
            Odkrywaj Polskę i Europę na własnych zasadach.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Nawigacja</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="/#vehicles" className="hover:text-white transition-colors">Kampery</a></li>
            <li><Link to="/about" className="hover:text-white transition-colors">O nas</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Kontakt</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Kontakt</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2">📧 <span>kontakt@bookcamper.pl</span></li>
            <li className="flex items-center gap-2">📞 <span>+48 123 456 789</span></li>
            <li className="flex items-center gap-2">📍 <span>ul. Turystyczna 12, Warszawa</span></li>
          </ul>
        </div>

      </div>
      <div className="border-t border-emerald-900 text-center py-5 text-xs text-emerald-600">
        © {new Date().getFullYear()} BookCamper. Wszelkie prawa zastrzeżone.
      </div>
    </footer>
  );
}

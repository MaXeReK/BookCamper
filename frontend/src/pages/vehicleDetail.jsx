import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import SiteNav from '../components/SiteNav';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import Modal from '../components/ui/Modal';
import VehicleImage from '../components/ui/VehicleImage';
import AvailabilityCalendar from '../components/ui/AvailabilityCalendar';
import { useBookingDates } from '../hooks/useBookingDates';
import PriceBreakdown from '../components/vehicle/PriceBreakdown';
import {
  vehicles as vehiclesApi,
  bookings as bookingsApi,
  pricingRules as pricingApi,
} from '../services/api';
import { FACILITY_ICON } from '../utils/facilities';

function toYMD(d) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

function formatDate(ymd) {
  if (!ymd) return '';
  return new Date(ymd + 'T12:00:00').toLocaleDateString('pl-PL', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export default function VehicleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [vehicle, setVehicle] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [bookingModal, setBookingModal] = useState(false);
  const [pricePreview, setPricePreview] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isLoggedIn = !!localStorage.getItem('token');
  const today = toYMD(new Date());

  const { startDate, endDate, days, handleDaySelect, setDates, clear } =
    useBookingDates(id, availability);

  useEffect(() => {
    Promise.all([vehiclesApi.get(id), vehiclesApi.availability(id)])
      .then(([v, avail]) => { setVehicle(v); setAvailability(avail); })
      .catch(err => setError(
        err.message.includes('nie istnieje') || err.message.includes('404')
          ? 'Nie znaleziono kampera o podanym identyfikatorze.'
          : 'Nie udało się załadować danych. Spróbuj ponownie.'
      ))
      .finally(() => setLoading(false));
  }, [id]);

  // Podgląd ceny - przeliczaj przy zmianie dat
  useEffect(() => {
    if (!startDate || !endDate || !vehicle || endDate <= startDate) {
      setPricePreview(null);
      return;
    }
    pricingApi.calculate(startDate, endDate, id)
      .then(data => {
        const multiplier = data.multiplier ?? 1;
        setPricePreview({
          days,
          multiplier,
          total: (vehicle.pricePerDay * days * multiplier).toFixed(2),
          ruleName: data.appliedRule?.name ?? null,
          appliedRules: data.appliedRules ?? [],
        });
      })
      .catch(() => {
        setPricePreview({
          days,
          multiplier: 1,
          total: (vehicle.pricePerDay * days).toFixed(2),
          ruleName: null,
        });
      });
  }, [startDate, endDate, vehicle, days]);

  const refreshAvailability = useCallback(async () => {
    try {
      setAvailability(await vehiclesApi.availability(id));
    } catch { }
  }, [id]);

  const handleBookingClick = () => {
    if (!isLoggedIn) {
      navigate(`/login?redirect=${encodeURIComponent(`/vehicles/${id}`)}`);
      return;
    }
    setBookingModal(true);
    setBookingError('');
    setBookingSuccess(false);
  };

  const handleBookingSubmit = async () => {
    setBookingError('');
    setSubmitting(true);
    try {
      await bookingsApi.create({ vehicleId: id, startDate, endDate });
      setBookingSuccess(true);
      clear();
      refreshAvailability();
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-gray-50">
      <div className="text-center text-gray-400">
        <p className="text-4xl mb-3 animate-pulse">🚐</p>
        <p className="text-lg">Ładowanie szczegółów...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow-sm px-6 py-4">
        <Link to="/"><Brand /></Link>
      </header>
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center">
          <p className="text-6xl mb-4">🔍</p>
          <h1 className="text-2xl font-bold text-gray-700 mb-2">Nie znaleziono kampera</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <Link to="/" className="text-blue-500 hover:underline text-sm">← Wróć na stronę główną</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">

      <SiteNav />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

        <nav className="text-sm text-gray-400 mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-blue-500 transition-colors">Strona główna</Link>
          <span></span>
          <span className="text-gray-600 font-medium">{vehicle.brand} {vehicle.model}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">

            <VehicleImage
              images={vehicle.images}
              alt={`${vehicle.brand} ${vehicle.model}`}
              className="h-80 w-full rounded-2xl"
            />

            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-800">
                  {vehicle.brand} {vehicle.model}
                </h1>
                {vehicle.year && (
                  <p className="text-gray-400 mt-1 text-sm">Rok produkcji: {vehicle.year}</p>
                )}
                {vehicle.shortDescription && (
                  <p className="text-gray-500 mt-2 text-sm">{vehicle.shortDescription}</p>
                )}
              </div>
              <div className="text-right shrink-0 ml-4">
                <p className="text-3xl font-bold text-green-600">{vehicle.pricePerDay} zł</p>
                <p className="text-sm text-gray-400">/ dzień</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {vehicle.seats && (
                <div className="bg-white rounded-xl p-4 shadow-sm text-center">
                  <p className="text-2xl mb-1">👥</p>
                  <p className="text-sm font-medium text-gray-700">{vehicle.seats} miejsc</p>
                  <p className="text-xs text-gray-400">Pojemność</p>
                </div>
              )}
              {vehicle.minRentalDays > 1 && (
                <div className="bg-white rounded-xl p-4 shadow-sm text-center">
                  <p className="text-2xl mb-1">📅</p>
                  <p className="text-sm font-medium text-gray-700">Min. {vehicle.minRentalDays} dni</p>
                  <p className="text-xs text-gray-400">Minimalny najem</p>
                </div>
              )}
              {vehicle.deposit > 0 && (
                <div className="bg-white rounded-xl p-4 shadow-sm text-center">
                  <p className="text-2xl mb-1">💳</p>
                  <p className="text-sm font-medium text-gray-700">{vehicle.deposit} zł</p>
                  <p className="text-xs text-gray-400">Kaucja zwrotna</p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-800">Kalendarz dostępności</h2>
                {startDate && !endDate && (
                  <p className="text-sm text-blue-600">
                    Od: <strong>{formatDate(startDate)}</strong> - kliknij datę zakończenia
                  </p>
                )}
                {startDate && endDate && (
                  <button
                    type="button"
                    className="text-xs text-gray-400 hover:text-gray-600 underline"
                    onClick={clear}
                  >
                    Wyczyść wybór
                  </button>
                )}
              </div>
              <AvailabilityCalendar
                bookedRanges={availability}
                selectedRange={{ startDate, endDate }}
                onDaySelect={handleDaySelect}
              />
            </div>

            {vehicle.description && (
              <div className="bg-white rounded-xl p-5 shadow-sm">
                <h3 className="font-semibold text-gray-700 mb-2">Opis</h3>
                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                  {vehicle.description}
                </p>
              </div>
            )}

            {vehicle.amenities?.length > 0 && (
              <div className="bg-white rounded-xl p-5 shadow-sm">
                <h3 className="font-semibold text-gray-700 mb-3">Udogodnienia</h3>
                <div className="flex flex-wrap gap-2">
                  {vehicle.amenities.map(label => (
                    <span
                      key={label}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-medium border border-blue-100"
                    >
                      <span>{FACILITY_ICON[label] ?? '✔️'}</span>
                      <span>{label}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/60 border border-emerald-200 rounded-2xl p-6">
              <h3 className="font-semibold text-gray-800 mb-1">Masz pytania?</h3>
              <p className="text-sm text-gray-500 mb-5">
                Nasz zespół chętnie pomoże wybrać odpowiedni kamper i odpowie na wszelkie pytania.
              </p>
              <div className="space-y-3">
                <a href="tel:+48123456789"
                  className="flex items-center gap-3 group">
                  <span className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-sm text-base shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">📞</span>
                  <div>
                    <p className="text-sm font-semibold text-gray-700 group-hover:text-emerald-700 transition-colors">+48 123 456 789</p>
                    <p className="text-xs text-gray-400">Pon–Pt 8:00–18:00, Sob 9:00–14:00</p>
                  </div>
                </a>
                <a href="mailto:kontakt@bookcamper.pl"
                  className="flex items-center gap-3 group">
                  <span className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-sm text-base shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">✉️</span>
                  <div>
                    <p className="text-sm font-semibold text-gray-700 group-hover:text-emerald-700 transition-colors">kontakt@bookcamper.pl</p>
                    <p className="text-xs text-gray-400">Odpiszemy w ciągu 1 dnia roboczego</p>
                  </div>
                </a>
              </div>
              <Link
                to="/contact"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-900 transition-colors"
              >
                Formularz kontaktowy ▶
              </Link>
            </div>

          </div>

          {/* panel rezerwacji */}
          <div>
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24 space-y-4">

              <div className="pb-3 border-b border-gray-100">
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Cena za dobę</p>
                <p className="text-3xl font-bold text-green-600">{vehicle.pricePerDay} zł</p>
                {vehicle.deposit > 0 && (
                  <p className="text-xs text-gray-400 mt-1">
                    + kaucja {vehicle.deposit} zł (zwracana)
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className={[
                  'rounded-lg border px-3 py-2',
                  startDate ? 'border-blue-200 bg-blue-50' : 'border-dashed border-gray-200 bg-gray-50',
                ].join(' ')}>
                  <p className="text-xs font-semibold text-gray-400 mb-0.5">Od</p>
                  <p className={startDate ? 'text-blue-700 font-semibold' : 'text-gray-300'}>
                    {startDate ? formatDate(startDate) : '-'}
                  </p>
                </div>
                <div className={[
                  'rounded-lg border px-3 py-2',
                  endDate ? 'border-blue-200 bg-blue-50' : 'border-dashed border-gray-200 bg-gray-50',
                ].join(' ')}>
                  <p className="text-xs font-semibold text-gray-400 mb-0.5">Do</p>
                  <p className={endDate ? 'text-blue-700 font-semibold' : 'text-gray-300'}>
                    {endDate ? formatDate(endDate) : '-'}
                  </p>
                </div>
              </div>

              {pricePreview ? (
                <div className="bg-gray-50 rounded-xl p-3 text-sm space-y-1.5">
                  <PriceBreakdown pricePerDay={vehicle.pricePerDay} pricePreview={pricePreview} />
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-sm text-amber-700">
                  <span>📅</span>
                  <span>
                    {!startDate
                      ? 'Wybierz termin na kalendarzu poniżej'
                      : 'Kliknij datę zakończenia na kalendarzu'}
                  </span>
                </div>
              )}

              <Button
                className="w-full"
                size="lg"
                onClick={handleBookingClick}
                disabled={isLoggedIn && (!startDate || !endDate)}
              >
                {isLoggedIn ? 'Zarezerwuj' : 'Zaloguj się, aby zarezerwować'}
              </Button>

              {!isLoggedIn && (
                <p className="text-xs text-center text-gray-400">
                  Nie masz konta?{' '}
                  <Link to="/register" className="text-blue-500 hover:underline">Zarejestruj się</Link>
                </p>
              )}

              <div className="border-t border-gray-100 pt-3 space-y-2 text-sm text-gray-500">
                <p>✅ Bezpłatna rezygnacja do 24h</p>
                <p>🛡️ Pełne ubezpieczenie pojazdu</p>
                <p>📞 Wsparcie 24/7</p>
                {vehicle.minRentalDays > 1 && (
                  <p>📋 Minimalny najem: {vehicle.minRentalDays} dni</p>
                )}
              </div>
            </div>
          </div>
        </div>

      </main>

      <Modal
        open={bookingModal}
        onClose={() => { setBookingModal(false); setBookingSuccess(false); }}
        title="Potwierdź rezerwację"
        size="sm"
      >
        {bookingSuccess ? (
          <div className="text-center py-4">
            <p className="text-5xl mb-3">🎉</p>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Rezerwacja złożona!</h3>
            <p className="text-sm text-gray-500 mb-6">
              Twoja rezerwacja oczekuje na potwierdzenie. Możesz ją śledzić w panelu.
            </p>
            <div className="flex gap-3">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => { setBookingModal(false); setBookingSuccess(false); }}
              >
                Zostań na stronie
              </Button>
              <Button className="flex-1" onClick={() => navigate('/dashboard')}>
                Moje rezerwacje
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-gray-50 rounded-xl p-4 mb-4 text-sm space-y-2">
              <p className="font-semibold text-gray-700">{vehicle.brand} {vehicle.model}</p>
              <div className="space-y-1 text-gray-600">
                <div className="flex justify-between">
                  <span>Termin:</span>
                  <span className="font-medium">{formatDate(startDate)} – {formatDate(endDate)}</span>
                </div>
                {pricePreview && (
                  <PriceBreakdown
                    pricePerDay={vehicle.pricePerDay}
                    pricePreview={pricePreview}
                    totalLabel="Do zapłaty:"
                  />
                )}
                {vehicle.deposit > 0 && (
                  <p className="text-xs text-gray-400 pt-1">
                    + kaucja {vehicle.deposit} zł (zwracana po zwrocie pojazdu)
                  </p>
                )}
              </div>
            </div>

            <Alert type="error" className="mb-4">{bookingError}</Alert>

            <div className="flex gap-3">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setBookingModal(false)}
              >
                Zmień daty
              </Button>
              <Button
                className="flex-1"
                onClick={handleBookingSubmit}
                disabled={submitting}
              >
                {submitting ? 'Rezerwuję...' : 'Potwierdź'}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

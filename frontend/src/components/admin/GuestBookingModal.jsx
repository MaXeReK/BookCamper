import { useState, useEffect } from 'react';
import Modal from '../../components/ui/Modal';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/FormField';
import { bookings as bookingsApi, pricingRules as pricingApi } from '../../services/api';
import { usePriceSnapshot, calcDays, calcTotal } from '../../hooks/usePriceSnapshot';

const EMPTY_GUEST = {
  vehicleId: '', startDate: '', endDate: '',
  guestFirstName: '', guestLastName: '', guestEmail: '', guestPhone: '',
  status: 'confirmed', paymentStatus: 'pending',
};

export default function GuestBookingModal({ open, onClose, vehicleList, onSuccess }) {
  const [guestForm, setGuestForm] = useState(EMPTY_GUEST);
  const [guestError, setGuestError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const price = usePriceSnapshot(guestForm.startDate, guestForm.endDate);

  useEffect(() => {
    if (!open) return;
    setGuestForm(EMPTY_GUEST);
    price.reset();
    setGuestError('');
  }, [open]);

  // Pobiera podgląd ceny z API przy zmianie pojazdu lub dat
  useEffect(() => {
    const { vehicleId, startDate, endDate } = guestForm;
    if (!vehicleId || !startDate || !endDate || startDate >= endDate) return;
    const vehicle = vehicleList.find(v => v._id === vehicleId);
    if (!vehicle) return;
    const days = calcDays(startDate, endDate);
    pricingApi.calculate(startDate, endDate, vehicleId)
      .then(({ multiplier }) => price.syncFromPreview({
        pricePerDay: vehicle.pricePerDay,
        multiplier,
        total: calcTotal(vehicle.pricePerDay, multiplier, days),
      }))
      .catch(() => price.syncFromPreview({
        pricePerDay: vehicle.pricePerDay,
        multiplier: 1,
        total: calcTotal(vehicle.pricePerDay, 1, days),
      }));
  }, [guestForm.vehicleId, guestForm.startDate, guestForm.endDate, vehicleList]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuestError('');
    setSubmitting(true);
    try {
      await bookingsApi.createGuest({ ...guestForm, ...price.values });
      onSuccess();
      onClose();
    } catch (err) {
      setGuestError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const showPrice = guestForm.vehicleId && price.days > 0;

  return (
    <Modal open={open} onClose={onClose} title="Nowa rezerwacja - gość bez konta" size="lg">
      <Alert type="error" className="mb-4">{guestError}</Alert>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="Kamper"
          required
          value={guestForm.vehicleId}
          onChange={e => setGuestForm(f => ({ ...f, vehicleId: e.target.value }))}
        >
          <option value="">wybierz kamper -</option>
          {vehicleList.filter(v => v.isAvailable).map(v => (
            <option key={v._id} value={v._id}>
              {v.brand} {v.model} - {v.pricePerDay} zł/dzień
            </option>
          ))}
        </Select>

        <div className="grid grid-cols-2 gap-4">
          <Input label="Data od" type="date" required value={guestForm.startDate}
            onChange={e => setGuestForm(f => ({ ...f, startDate: e.target.value }))} />
          <Input label="Data do" type="date" required min={guestForm.startDate} value={guestForm.endDate}
            onChange={e => setGuestForm(f => ({ ...f, endDate: e.target.value }))} />
        </div>

        {price.days > 0 && (
          <p className="text-xs text-gray-400 -mt-1">
            Liczba dni: <span className="font-semibold text-gray-600">{price.days}</span>
          </p>
        )}

        {showPrice && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3">
            <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide">Ustalona cena</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Cena za dzień (zł)</label>
                <input
                  type="number" min="0" step="0.01" required
                  value={price.ppd}
                  onChange={e => price.handlePpdChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Mnożnik</label>
                <input
                  type="number" min="0" step="0.0001" required
                  value={price.mult}
                  onChange={e => price.handleMultChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-gray-700">Suma do zapłaty (zł)</label>
                {!price.manual && price.ppd && price.mult && (
                  <span className="text-xs text-amber-600">
                    auto · {price.days} dni * {price.ppd} * {price.mult}
                  </span>
                )}
                {price.manual && (
                  <button
                    type="button"
                    onClick={price.restoreAuto}
                    className="text-xs text-amber-600 hover:text-amber-800 underline underline-offset-2"
                  >
                    Przywróć auto
                  </button>
                )}
              </div>
              <input
                type="number" min="0" step="0.01" required
                value={price.total}
                onChange={e => price.handleTotalChange(e.target.value)}
                className={[
                  'w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2',
                  price.manual
                    ? 'border-orange-400 bg-orange-50 focus:border-orange-500 focus:ring-orange-500/20'
                    : 'border-gray-300 focus:border-amber-500 focus:ring-amber-500/20',
                ].join(' ')}
              />
              {price.manual && (
                <p className="text-xs text-orange-600 mt-1">
                  Tryb ręczny - mnożnik ustawiony na 1, cena za dzień przeliczona ze sumy.
                </p>
              )}
            </div>
          </div>
        )}

        <div className="border-t border-gray-100 pt-4">
          <p className="text-sm font-semibold text-gray-700 mb-3">Dane gościa</p>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Imię" value={guestForm.guestFirstName}
              onChange={e => setGuestForm(f => ({ ...f, guestFirstName: e.target.value }))} />
            <Input label="Nazwisko" value={guestForm.guestLastName}
              onChange={e => setGuestForm(f => ({ ...f, guestLastName: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <Input label="Email" type="email" placeholder="wymagany jeśli brak telefonu" value={guestForm.guestEmail}
              onChange={e => setGuestForm(f => ({ ...f, guestEmail: e.target.value }))} />
            <Input label="Telefon" type="tel" placeholder="wymagany jeśli brak emaila" value={guestForm.guestPhone}
              onChange={e => setGuestForm(f => ({ ...f, guestPhone: e.target.value }))} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select label="Status rezerwacji" value={guestForm.status}
            onChange={e => setGuestForm(f => ({ ...f, status: e.target.value }))}>
            <option value="confirmed">Potwierdzona</option>
            <option value="pending">Oczekuje</option>
          </Select>
          <Select label="Status płatności" value={guestForm.paymentStatus}
            onChange={e => setGuestForm(f => ({ ...f, paymentStatus: e.target.value }))}>
            <option value="pending">Oczekuje na płatność</option>
            <option value="paid_cash">Opłacono gotówką</option>
            <option value="paid_transfer">Opłacono przelewem</option>
          </Select>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={submitting} className="flex-1">
            {submitting ? 'Dodawanie...' : 'Dodaj rezerwację'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>Anuluj</Button>
        </div>
      </form>
    </Modal>
  );
}

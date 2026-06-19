import { useState, useEffect } from 'react';
import Modal from '../../components/ui/Modal';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/FormField';
import { bookings as bookingsApi } from '../../services/api';
import { usePriceSnapshot, calcDays, calcTotal } from '../../hooks/usePriceSnapshot';

function toInputDate(d) {
  return d ? new Date(d).toISOString().split('T')[0] : '';
}

export default function BookingEditModal({ open, onClose, booking, onSuccess }) {
  const [form, setForm] = useState({ startDate: '', endDate: '', paymentStatus: 'pending', cancelationReason: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const price = usePriceSnapshot(form.startDate, form.endDate);

  useEffect(() => {
    if (!booking) return;
    setError('');
    const startDate = toInputDate(booking.startDate);
    const endDate = toInputDate(booking.endDate);
    setForm({
      startDate,
      endDate,
      paymentStatus: booking.paymentStatus || 'pending',
      cancelationReason: booking.cancelationReason || '',
    });

    // Wykryj czy total był ustawiony ręcznie (niezgodny z ppd * mult * days)
    const days = calcDays(startDate, endDate);
    const expectedTotal = calcTotal(booking.appliedPricePerDay, booking.appliedMultiplier, days);
    const isManual =
      expectedTotal !== '' &&
      Math.abs(Number(expectedTotal) - Number(booking.totalPrice)) > 0.01;

    price.reset({
      ppd: booking.appliedPricePerDay,
      mult: booking.appliedMultiplier,
      total: booking.totalPrice,
      manual: isManual,
    });
  }, [booking]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await bookingsApi.update(booking._id, { ...form, ...price.values });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Edytuj rezerwację" size="md">
      {booking && (
        <p className="text-sm text-gray-400 mb-4">
          {booking.vehicleId?.brand} {booking.vehicleId?.model}
          {booking.userId?.email ? ` · ${booking.userId.email}` : ''}
          {booking.guestEmail ? ` · ${booking.guestEmail}` : ''}
        </p>
      )}
      <Alert type="error" className="mb-4">{error}</Alert>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Data od" type="date" required value={form.startDate}
            onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
          <Input label="Data do" type="date" required min={form.startDate} value={form.endDate}
            onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
        </div>

        {price.days > 0 && (
          <p className="text-xs text-gray-400 -mt-1">
            Liczba dni: <span className="font-semibold text-gray-600">{price.days}</span>
          </p>
        )}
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
              {!price.manual && price.ppd && price.mult && price.days > 0 && (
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

        {booking?.appliedPricingRule?.name && (
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
            <p className="text-xs font-semibold text-purple-700 uppercase tracking-wide mb-2">Zastosowana reguła cenowa</p>
            <div className="text-sm text-purple-900 space-y-0.5">
              <p><span className="text-purple-500">Nazwa:</span> {booking.appliedPricingRule.name}</p>
              <p><span className="text-purple-500">Typ:</span> {booking.appliedPricingRule.type}</p>
              <p><span className="text-purple-500">Mnożnik:</span> *{booking.appliedPricingRule.multiplier}</p>
              {booking.appliedPricingRule.startDate && (
                <p><span className="text-purple-500">Okres:</span> {new Date(booking.appliedPricingRule.startDate).toLocaleDateString('pl-PL')} – {new Date(booking.appliedPricingRule.endDate).toLocaleDateString('pl-PL')}</p>
              )}
              {!booking.pricingRuleId && (
                <p className="text-xs text-purple-400 mt-1">Reguła została usunięta z bazy - dane zachowane jako snapshot.</p>
              )}
            </div>
          </div>
        )}

        <Select label="Status płatności" value={form.paymentStatus}
          onChange={e => setForm(f => ({ ...f, paymentStatus: e.target.value }))}>
          <option value="pending">Oczekuje na płatność</option>
          <option value="paid_cash">Opłacono gotówką</option>
          <option value="paid_transfer">Opłacono przelewem</option>
          <option value="failed">Błąd płatności</option>
        </Select>

        <Input label="Powód anulowania" placeholder="Opcjonalnie" value={form.cancelationReason}
          onChange={e => setForm(f => ({ ...f, cancelationReason: e.target.value }))} />

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={submitting} className="flex-1">
            {submitting ? 'Zapisywanie...' : 'Zapisz zmiany'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>Anuluj</Button>
        </div>
      </form>
    </Modal>
  );
}

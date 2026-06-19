import { useState, useEffect, useCallback } from 'react';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import Modal from '../ui/Modal';
import { Input, Select } from '../ui/FormField';
import VehicleImage from '../ui/VehicleImage';
import { vehicles as vehiclesApi, bookings as bookingsApi, pricingRules as pricingApi } from '../../services/api';

const EMPTY_FORM = { vehicleId: '', startDate: '', endDate: '' };

export default function VehicleCatalogTab({ onBookingCreated }) {
  const [vehicleList, setVehicleList] = useState([]);
  const [catalogFilter, setCatalogFilter] = useState({ startDate: '', endDate: '' });
  const [bookingModal, setBookingModal] = useState(false);
  const [bookingForm, setBookingForm] = useState(EMPTY_FORM);
  const [pricePreview, setPricePreview] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const fetchVehicles = useCallback(async (startDate, endDate) => {
    try {
      setVehicleList(await vehiclesApi.list(startDate, endDate));
    } catch {
    }
  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  useEffect(() => {
    const { vehicleId, startDate, endDate } = bookingForm;
    if (!vehicleId || !startDate || !endDate) { setPricePreview(null); return; }
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start >= end) { setPricePreview(null); return; }
    const vehicle = vehicleList.find(v => v._id === vehicleId);
    if (!vehicle) { setPricePreview(null); return; }
    const days = Math.ceil((end - start) / 86400000);
    pricingApi.calculate(startDate, endDate)
      .then(({ multiplier, appliedRule }) =>
        setPricePreview({ days, pricePerDay: vehicle.pricePerDay, multiplier, appliedRule, total: vehicle.pricePerDay * multiplier * days })
      )
      .catch(() =>
        setPricePreview({ days, pricePerDay: vehicle.pricePerDay, multiplier: 1, appliedRule: null, total: vehicle.pricePerDay * days })
      );
  }, [bookingForm, vehicleList]);

  const openBookingModal = (vehicleId = '') => {
    setBookingForm({ ...EMPTY_FORM, vehicleId });
    setPricePreview(null);
    setFormError('');
    setBookingModal(true);
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await bookingsApi.create(bookingForm);
      setBookingModal(false);
      setBookingForm(EMPTY_FORM);
      onBookingCreated();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCatalogSearch = (e) => {
    e.preventDefault();
    fetchVehicles(catalogFilter.startDate || undefined, catalogFilter.endDate || undefined);
  };

  return (
    <section>
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Dostępne kampery</h2>

      <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
        <form onSubmit={handleCatalogSearch} className="flex flex-wrap gap-4 items-end">
          <div className="flex flex-col gap-1.5 min-w-40">
            <label className="text-sm font-semibold text-gray-700">Dostępne od</label>
            <input
              type="date" min={today} value={catalogFilter.startDate}
              onChange={e => setCatalogFilter(f => ({ ...f, startDate: e.target.value }))}
              className="px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex flex-col gap-1.5 min-w-40">
            <label className="text-sm font-semibold text-gray-700">Dostępne do</label>
            <input
              type="date" min={catalogFilter.startDate || today} value={catalogFilter.endDate}
              onChange={e => setCatalogFilter(f => ({ ...f, endDate: e.target.value }))}
              className="px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <Button type="submit">Szukaj</Button>
          {(catalogFilter.startDate || catalogFilter.endDate) && (
            <Button type="button" variant="secondary" onClick={() => { setCatalogFilter({ startDate: '', endDate: '' }); fetchVehicles(); }}>
              Resetuj
            </Button>
          )}
        </form>
      </div>

      {vehicleList.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-16 text-center text-gray-400">
          Brak dostępnych kamperów w wybranym terminie.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {vehicleList.map(v => (
            <div key={v._id} className="bg-white rounded-xl shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
              <VehicleImage images={v.images} alt={`${v.brand} ${v.model}`} className="h-48 w-full" />
              <div className="p-5 flex flex-col flex-1">
                <h3 className="text-lg font-semibold text-gray-800 mb-1">{v.brand} {v.model}</h3>
                {v.year && <p className="text-sm text-gray-400 mb-1">Rok: {v.year}</p>}
                {v.seats && <p className="text-sm text-gray-500 mb-1">{v.seats} miejsc</p>}
                {v.shortDescription && <p className="text-sm text-gray-400 mb-3 line-clamp-2">{v.shortDescription}</p>}
                {v.minRentalDays > 1 && <p className="text-xs text-gray-400 mb-1">Min. najem: {v.minRentalDays} dni</p>}
                {v.deposit > 0 && <p className="text-xs text-gray-400 mb-2">Kaucja: {v.deposit} zł</p>}
                <p className="text-2xl font-bold text-green-600 mt-auto mb-4">
                  {v.pricePerDay} zł<span className="text-sm font-normal text-gray-400">/dzień</span>
                </p>
                <Button className="w-full" onClick={() => openBookingModal(v._id)}>
                  Zarezerwuj
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={bookingModal} onClose={() => setBookingModal(false)} title="Nowa rezerwacja" size="md">
        <Alert type="error" className="mb-4">{formError}</Alert>

        <form onSubmit={handleBookingSubmit} className="space-y-5">
          <Select
            label="Wybierz kamper"
            required
            value={bookingForm.vehicleId}
            onChange={e => setBookingForm(f => ({ ...f, vehicleId: e.target.value }))}
          >
            <option value="">- wybierz kamper -</option>
            {vehicleList.map(v => (
              <option key={v._id} value={v._id}>
                {v.brand} {v.model} - {v.pricePerDay} zł/dzień
                {v.seats ? ` · ${v.seats} miejsc` : ''}
                {v.minRentalDays > 1 ? ` · min. ${v.minRentalDays} dni` : ''}
              </option>
            ))}
          </Select>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Data od" type="date" required
              min={today}
              value={bookingForm.startDate}
              onChange={e => setBookingForm(f => ({ ...f, startDate: e.target.value }))}
            />
            <Input
              label="Data do" type="date" required
              min={bookingForm.startDate || today}
              value={bookingForm.endDate}
              onChange={e => setBookingForm(f => ({ ...f, endDate: e.target.value }))}
            />
          </div>

          {pricePreview && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 space-y-2">
              <h3 className="text-sm font-semibold text-blue-800 mb-3">Podsumowanie cenowe</h3>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Liczba dni</span>
                <span className="font-medium">{pricePreview.days} dni</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Cena bazowa</span>
                <span className="font-medium">{pricePreview.pricePerDay} zł/dzień</span>
              </div>
              {pricePreview.appliedRule && (
                <div className="flex justify-between text-sm bg-amber-50 text-amber-800 px-3 py-2 rounded-lg">
                  <span>{pricePreview.appliedRule.name}</span>
                  <span className="font-semibold">*{pricePreview.multiplier}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-blue-800 pt-2 border-t border-blue-200">
                <span>Do zapłaty</span>
                <span>{pricePreview.total.toFixed(2)} zł</span>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={submitting} className="flex-1">
              {submitting ? 'Składanie...' : 'Złóż rezerwację'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setBookingModal(false)}>
              Anuluj
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}

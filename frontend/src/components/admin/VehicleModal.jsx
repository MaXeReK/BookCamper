import { useState, useEffect } from 'react';
import Modal from '../../components/ui/Modal';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import { Input } from '../../components/ui/FormField';
import { vehicles as vehiclesApi } from '../../services/api';
import { FACILITIES } from '../../utils/facilities';

const EMPTY_VEHICLE = { brand: '', model: '', year: '', seats: '', pricePerDay: '', minRentalDays: 1, deposit: 0, technicalReviewDate: '', shortDescription: '', description: '', amenities: [] };

export default function VehicleModal({ open, onClose, vehicle, onSuccess }) {
  const [form, setForm] = useState(EMPTY_VEHICLE);
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState('');
  const [imageUploading, setImageUploading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setImageError('');
    if (vehicle && vehicle._id) {
      setForm({
        brand: vehicle.brand || '',
        model: vehicle.model || '',
        year: vehicle.year || '',
        seats: vehicle.seats || '',
        pricePerDay: vehicle.pricePerDay || '',
        minRentalDays: vehicle.minRentalDays || 1,
        deposit: vehicle.deposit || 0,
        technicalReviewDate: vehicle.technicalReviewDate ? new Date(vehicle.technicalReviewDate).toISOString().split('T')[0] : '',
        shortDescription: vehicle.shortDescription || '',
        description: vehicle.description || '',
        amenities: vehicle.amenities || [],
      });
    } else {
      setForm(EMPTY_VEHICLE);
    }
  }, [open, vehicle]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...form,
      year: form.year ? Number(form.year) : undefined,
      seats: form.seats ? Number(form.seats) : undefined,
      pricePerDay: Number(form.pricePerDay),
      minRentalDays: Number(form.minRentalDays),
      deposit: Number(form.deposit),
      technicalReviewDate: form.technicalReviewDate || null,
    };
    try {
      if (vehicle && vehicle._id) {
        await vehiclesApi.update(vehicle._id, payload);
      } else {
        await vehiclesApi.create(payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setImageError('');
    setImageUploading(true);
    try {
      const fd = new FormData();
      files.forEach(f => fd.append('images', f));
      await vehiclesApi.uploadImages(vehicle._id, fd);
      onSuccess();
      e.target.value = '';
    } catch (err) {
      setImageError(err.message);
    } finally {
      setImageUploading(false);
    }
  };

  const handleImageDelete = async (imgPath) => {
    if (!window.confirm('Usunąć to zdjęcie?')) return;
    setImageError('');
    try {
      await vehiclesApi.removeImage(vehicle._id, imgPath);
      onSuccess();
    } catch (err) {
      setImageError(err.message);
    }
  };

  const editingVehicleImages = vehicle?.images ?? [];

  return (
    <Modal
      open={open}
      onClose={() => { onClose(); setImageError(''); }}
      title={vehicle && vehicle._id ? 'Edytuj pojazd' : 'Dodaj nowy pojazd'}
      size="lg"
    >
      <Alert type="error" className="mb-4">{error}</Alert>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <Input label="Marka" required value={form.brand}
            onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} />
          <Input label="Model" value={form.model}
            onChange={e => setForm(f => ({ ...f, model: e.target.value }))} />
          <Input label="Rok produkcji" type="number" min="1990" max="2030" value={form.year}
            onChange={e => setForm(f => ({ ...f, year: e.target.value }))} />
        </div>
        <div className="grid grid-cols-4 gap-4">
          <Input label="Liczba miejsc" type="number" min="1" value={form.seats}
            onChange={e => setForm(f => ({ ...f, seats: e.target.value }))} />
          <Input label="Cena / dzień (zł)" required type="number" min="0" step="0.01" value={form.pricePerDay}
            onChange={e => setForm(f => ({ ...f, pricePerDay: e.target.value }))} />
          <Input label="Min. najem (dni)" type="number" min="1" value={form.minRentalDays}
            onChange={e => setForm(f => ({ ...f, minRentalDays: e.target.value }))} />
          <Input label="Kaucja (zł)" type="number" min="0" value={form.deposit}
            onChange={e => setForm(f => ({ ...f, deposit: e.target.value }))} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Data ostatniego przeglądu" type="date" value={form.technicalReviewDate}
            onChange={e => setForm(f => ({ ...f, technicalReviewDate: e.target.value }))} />
        </div>
        <div>
          <div className="flex justify-between items-baseline mb-1">
            <label className="text-sm font-semibold text-gray-700">Krótki opis <span className="text-gray-400 font-normal text-xs">(widoczny na liście)</span></label>
            <span className={`text-xs ${form.shortDescription.length >= 140 ? 'text-red-500' : 'text-gray-400'}`}>
              {form.shortDescription.length}/160
            </span>
          </div>
          <textarea
            rows={2}
            maxLength={160}
            value={form.shortDescription}
            onChange={e => setForm(f => ({ ...f, shortDescription: e.target.value }))}
            placeholder="Krótki opis widoczny na kartach pojazdów"
            className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg resize-none focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <div>
          <div className="flex justify-between items-baseline mb-1">
            <label className="text-sm font-semibold text-gray-700">Pełny opis <span className="text-gray-400 font-normal text-xs">(strona szczegółów)</span></label>
            <span className={`text-xs ${form.description.length >= 1800 ? 'text-red-500' : 'text-gray-400'}`}>
              {form.description.length}/2000
            </span>
          </div>
          <textarea
            rows={5}
            maxLength={2000}
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="Szczegółowy opis widoczny na stronie pojazdu"
            className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg resize-none focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">Udogodnienia</p>
          <div className="flex flex-wrap gap-2">
            {FACILITIES.map(({ label, icon }) => {
              const active = form.amenities.includes(label);
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setForm(f => ({
                    ...f,
                    amenities: active
                      ? f.amenities.filter(a => a !== label)
                      : [...f.amenities, label],
                  }))}
                  className={[
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-colors',
                    active
                      ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600',
                  ].join(' ')}
                >
                  <span>{icon}</span>
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {vehicle && vehicle._id && (
          <div className="border-t border-gray-100 pt-4">
            <p className="text-sm font-medium text-gray-700 mb-3">Zdjęcia pojazdu</p>
            <Alert type="error" className="mb-3">{imageError}</Alert>
            {editingVehicleImages.length > 0 ? (
              <div className="grid grid-cols-4 gap-2 mb-3">
                {editingVehicleImages.map(img => (
                  <div key={img} className="relative group">
                    <img src={img} alt="zdjęcie pojazdu" className="w-full h-20 object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => handleImageDelete(img)}
                      className="absolute top-1 right-1 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center leading-none"
                    >*</button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400 mb-3">Brak zdjęć. Dodaj pierwsze zdjęcie poniżej.</p>
            )}
            <label className={['flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-200 rounded-lg cursor-pointer text-sm text-gray-500 hover:border-blue-300 hover:text-blue-500 transition-colors', imageUploading ? 'opacity-50 pointer-events-none' : ''].join(' ')}>
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={handleImageUpload} />
              {imageUploading ? 'Przesyłanie...' : 'Dodaj zdjęcia (JPEG / PNG / WebP, max 5 MB)'}
            </label>
          </div>
        )}
        <div className="flex gap-3 pt-2">
          <Button type="submit" className="flex-1">{vehicle && vehicle._id ? 'Zapisz zmiany' : 'Dodaj pojazd'}</Button>
          <Button type="button" variant="secondary" onClick={() => { onClose(); setImageError(''); }}>Anuluj</Button>
        </div>
      </form>
    </Modal>
  );
}

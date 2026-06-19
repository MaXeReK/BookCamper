import { useState, useEffect } from 'react';
import Modal from '../../components/ui/Modal';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/FormField';
import { pricingRules as pricingApi } from '../../services/api';

const EMPTY_RULE = { name: '', type: 'SEASON', startDate: '', endDate: '', multiplier: '', priority: 0, vehicleId: '' };

function toInputDate(d) {
  return d ? new Date(d).toISOString().split('T')[0] : '';
}

export default function PricingRuleModal({ open, onClose, rule, vehicleList, onSuccess }) {
  const [form, setForm] = useState(EMPTY_RULE);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (rule && rule._id) {
      setForm({
        name: rule.name || '',
        type: rule.type || 'SEASON',
        startDate: toInputDate(rule.startDate),
        endDate: toInputDate(rule.endDate),
        multiplier: rule.multiplier ?? '',
        priority: rule.priority ?? 0,
        vehicleId: rule.vehicleId?._id || rule.vehicleId || '',
      });
    } else {
      setForm(EMPTY_RULE);
    }
  }, [open, rule]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        multiplier: Number(form.multiplier),
        priority: Number(form.priority),
        vehicleId: form.vehicleId || null,
      };
      if (rule && rule._id) {
        await pricingApi.update(rule._id, payload);
      } else {
        await pricingApi.create(payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={rule && rule._id ? 'Edytuj regułę cenową' : 'Dodaj regułę cenową'}
      size="lg"
    >
      <Alert type="error" className="mb-4">{error}</Alert>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Nazwa" required placeholder="np. Sezon letni 2026" value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <Select
            label="Typ"
            value={form.type}
            onChange={e => setForm(f => ({
              ...f,
              type: e.target.value,
              vehicleId: e.target.value === 'DISCOUNT' ? f.vehicleId : '',
            }))}
          >
            <option value="SEASON">Sezon</option>
            <option value="HOLIDAY">Święto</option>
            <option value="DISCOUNT">Zniżka</option>
          </Select>
        </div>

        {form.type === 'DISCOUNT' && (
          <Select
            label="Pojazd (brak wyboru = reguła globalna dla wszystkich)"
            value={form.vehicleId}
            onChange={e => setForm(f => ({ ...f, vehicleId: e.target.value }))}
          >
            <option value="">- Wszystkie pojazdy (globalna) -</option>
            {vehicleList.map(v => (
              <option key={v._id} value={v._id}>
                {v.brand} {v.model}{v.year ? ` (${v.year})` : ''}
              </option>
            ))}
          </Select>
        )}

        <div className="grid grid-cols-4 gap-4">
          <Input label="Data od" required type="date" value={form.startDate}
            onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
          <Input label="Data do" required type="date" min={form.startDate} value={form.endDate}
            onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
          <Input
            label={form.type === 'DISCOUNT' ? 'Mnożnik (< 1 = zniżka)' : 'Mnożnik (> 1 = dopłata)'}
            required type="number" step="0.01" min="0.01"
            placeholder={form.type === 'DISCOUNT' ? '0.9' : '1.5'}
            value={form.multiplier}
            onChange={e => setForm(f => ({ ...f, multiplier: e.target.value }))}
          />
          <Input label="Priorytet" type="number" value={form.priority}
            onChange={e => setForm(f => ({ ...f, priority: e.target.value }))} />
        </div>

        {form.type === 'DISCOUNT' && (
          <p className="text-xs text-gray-400">
            Przykład: mnożnik 0.8 = cena obniżona o 20%. Nakłada się na inne aktywne reguły.
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <Button type="submit" className="flex-1">
            {rule && rule._id ? 'Zapisz zmiany' : 'Dodaj regułę'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>Anuluj</Button>
        </div>
      </form>
    </Modal>
  );
}

import { useState, useEffect } from 'react';
import Modal from '../../components/ui/Modal';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/FormField';
import { users as usersApi } from '../../services/api';

const EMPTY_USER = { email: '', password: '', firstName: '', lastName: '', phoneNumber: '', role: 'user', isVerified: false };

export default function UserModal({ open, onClose, user, onSuccess }) {
  const [form, setForm] = useState(EMPTY_USER);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (user && user._id) {
      setForm({
        email: user.email || '',
        password: '',
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phoneNumber: user.phoneNumber || '',
        role: user.role || 'user',
        isVerified: user.isVerified ?? false,
      });
    } else {
      setForm(EMPTY_USER);
    }
  }, [open, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form };
      if (user && user._id && !payload.password) delete payload.password;
      if (user && user._id) {
        await usersApi.update(user._id, payload);
      } else {
        await usersApi.create(payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={user && user._id ? 'Edytuj użytkownika' : 'Dodaj użytkownika'} size="md">
      <Alert type="error" className="mb-4">{error}</Alert>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Imię" value={form.firstName}
            onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} />
          <Input label="Nazwisko" value={form.lastName}
            onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} />
        </div>
        <Input label="Email" required type="email" value={form.email}
          onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
        <Input label="Numer telefonu" type="tel" placeholder="123 456 789" value={form.phoneNumber}
          onChange={e => setForm(f => ({ ...f, phoneNumber: e.target.value }))} />
        <Input
          label={user && user._id ? 'Nowe hasło (zostaw puste, aby nie zmieniać)' : 'Hasło'}
          required={!(user && user._id)}
          type="password"
          placeholder={user && user._id ? 'Zostaw puste, aby nie zmieniać' : 'min. 8 znaków'}
          value={form.password}
          onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
        />
        <div className="grid grid-cols-2 gap-4">
          <Select label="Rola" value={form.role}
            onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
            <option value="user">Użytkownik</option>
            <option value="admin">Administrator</option>
          </Select>
          <Select label="Status konta" value={form.isVerified ? 'true' : 'false'}
            onChange={e => setForm(f => ({ ...f, isVerified: e.target.value === 'true' }))}>
            <option value="false">Niezweryfikowany</option>
            <option value="true">Zweryfikowany</option>
          </Select>
        </div>
        <div className="flex gap-3 pt-2">
          <Button type="submit" className="flex-1">{user && user._id ? 'Zapisz zmiany' : 'Dodaj użytkownika'}</Button>
          <Button type="button" variant="secondary" onClick={onClose}>Anuluj</Button>
        </div>
      </form>
    </Modal>
  );
}

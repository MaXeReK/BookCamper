import { useState } from 'react';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import { Input } from '../ui/FormField';

export default function ProfileTab({ user, onUpdate, api }) {
  const [editingData, setEditingData] = useState(false);
  const [editingPass, setEditingPass] = useState(false);
  const [dataForm, setDataForm] = useState({ firstName: user.firstName || '', lastName: user.lastName || '', phoneNumber: user.phoneNumber || '' });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [dataError, setDataError] = useState('');
  const [dataSuccess, setDataSuccess] = useState('');
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');
  const [savingData, setSavingData] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  const handleDataSubmit = async (e) => {
    e.preventDefault();
    setDataError(''); setDataSuccess('');
    setSavingData(true);
    try {
      const updated = await api.updateMe(dataForm);
      onUpdate(prev => ({ ...prev, ...updated }));
      setDataSuccess('Dane zostały zapisane.');
      setEditingData(false);
    } catch (err) {
      setDataError(err.message);
    } finally {
      setSavingData(false);
    }
  };

  const handlePassSubmit = async (e) => {
    e.preventDefault();
    setPassError(''); setPassSuccess('');
    if (passForm.newPassword !== passForm.confirmPassword) {
      setPassError('Nowe hasła nie są identyczne.');
      return;
    }
    setSavingPass(true);
    try {
      await api.updateMe({ currentPassword: passForm.currentPassword, newPassword: passForm.newPassword });
      setPassSuccess('Hasło zostało zmienione.');
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setEditingPass(false);
    } catch (err) {
      setPassError(err.message);
    } finally {
      setSavingPass(false);
    }
  };

  const initials = ((user.firstName?.[0] ?? '') + (user.lastName?.[0] ?? '')).toUpperCase() || user.email[0].toUpperCase();
  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Użytkownik';

  return (
    <section className="space-y-6">

      <div>
        <h2 className="text-2xl font-semibold text-gray-800">Mój profil</h2>
        <p className="text-sm text-gray-400 mt-0.5">Zarządzaj swoimi danymi i bezpieczeństwem konta</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-2xl font-bold shrink-0 select-none">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-lg font-semibold text-gray-800 truncate">{fullName}</p>
          <p className="text-sm text-gray-400 truncate">{user.email}</p>
        </div>
        <span className={[
          'shrink-0 px-3 py-1 text-xs font-semibold rounded-full',
          user.role === 'admin'
            ? 'bg-purple-100 text-purple-700'
            : 'bg-blue-50 text-blue-600',
        ].join(' ')}>
          {user.role === 'admin' ? 'Administrator' : 'Użytkownik'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-gray-800">Dane osobowe</h3>
              <p className="text-xs text-gray-400 mt-0.5">Imię, nazwisko i numer telefonu</p>
            </div>
            {!editingData && (
              <Button size="sm" variant="outline" onClick={() => { setEditingData(true); setDataError(''); setDataSuccess(''); }}>
                Edytuj
              </Button>
            )}
          </div>

          {dataSuccess && <Alert type="success" className="mb-4">{dataSuccess}</Alert>}
          {dataError && <Alert type="error" className="mb-4">{dataError}</Alert>}

          {editingData ? (
            <form onSubmit={handleDataSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input label="Imię" value={dataForm.firstName}
                  onChange={e => setDataForm(f => ({ ...f, firstName: e.target.value }))} />
                <Input label="Nazwisko" value={dataForm.lastName}
                  onChange={e => setDataForm(f => ({ ...f, lastName: e.target.value }))} />
              </div>
              <Input label="Numer telefonu" type="tel" value={dataForm.phoneNumber}
                onChange={e => setDataForm(f => ({ ...f, phoneNumber: e.target.value }))} />
              <div className="flex gap-3 pt-1">
                <Button type="submit" disabled={savingData} className="flex-1">
                  {savingData ? 'Zapisywanie...' : 'Zapisz zmiany'}
                </Button>
                <Button type="button" variant="secondary"
                  onClick={() => { setEditingData(false); setDataForm({ firstName: user.firstName || '', lastName: user.lastName || '', phoneNumber: user.phoneNumber || '' }); }}>
                  Anuluj
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-0 divide-y divide-gray-50">
              <div className="flex items-center justify-between py-3">
                <span className="text-sm text-gray-500">Imię</span>
                <span className="text-sm font-medium text-gray-800">{user.firstName || '-'}</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-sm text-gray-500">Nazwisko</span>
                <span className="text-sm font-medium text-gray-800">{user.lastName || '-'}</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-sm text-gray-500">Email</span>
                <span className="text-sm font-medium text-gray-800">{user.email}</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-sm text-gray-500">Telefon</span>
                <span className="text-sm font-medium text-gray-800">{user.phoneNumber || '-'}</span>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-gray-800">Zmiana hasła</h3>
              <p className="text-xs text-gray-400 mt-0.5">Aktualizuj swoje hasło logowania</p>
            </div>
            {!editingPass && (
              <Button size="sm" variant="outline" onClick={() => { setEditingPass(true); setPassError(''); setPassSuccess(''); }}>
                Zmień
              </Button>
            )}
          </div>

          {passSuccess && <Alert type="success" className="mb-4">{passSuccess}</Alert>}
          {passError && <Alert type="error" className="mb-4">{passError}</Alert>}

          {editingPass ? (
            <form onSubmit={handlePassSubmit} className="space-y-4">
              <Input label="Aktualne hasło" type="password" required value={passForm.currentPassword}
                onChange={e => setPassForm(f => ({ ...f, currentPassword: e.target.value }))} />
              <Input label="Nowe hasło" type="password" required placeholder="min. 8 znaków" value={passForm.newPassword}
                onChange={e => setPassForm(f => ({ ...f, newPassword: e.target.value }))} />
              <Input label="Powtórz nowe hasło" type="password" required value={passForm.confirmPassword}
                onChange={e => setPassForm(f => ({ ...f, confirmPassword: e.target.value }))} />
              <div className="flex gap-3 pt-1">
                <Button type="submit" disabled={savingPass} className="flex-1">
                  {savingPass ? 'Zapisywanie...' : 'Zmień hasło'}
                </Button>
                <Button type="button" variant="secondary"
                  onClick={() => { setEditingPass(false); setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' }); }}>
                  Anuluj
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-2xl">🔒</div>
              <p className="text-sm text-gray-400 max-w-xs">
                Twoje hasło jest bezpieczne. Kliknij "Zmień", aby je zaktualizować.
              </p>
            </div>
          )}
        </div>

      </div>
    </section>
  );
}

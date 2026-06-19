import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Brand from '../components/brand';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import Modal from '../components/ui/Modal';
import { auth as authApi, bookings as bookingsApi } from '../services/api';
import MyBookingsTab from '../components/dashboard/MyBookingsTab';
import VehicleCatalogTab from '../components/dashboard/VehicleCatalogTab';
import ProfileTab from '../components/dashboard/ProfileTab';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('bookings');
  const [myBookings, setMyBookings] = useState([]);
  const [fetchError, setFetchError] = useState('');

  const [cancelModal, setCancelModal] = useState(false);
  const [cancelTargetId, setCancelTargetId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const navigate = useNavigate();

  const fetchBookings = useCallback(async () => {
    try {
      setMyBookings(await bookingsApi.myBookings());
    } catch (err) {
      setFetchError('Nie udało się pobrać rezerwacji: ' + err.message);
    }
  }, []);

  useEffect(() => {
    authApi.me()
      .then(data => { setUser(data); fetchBookings(); })
      .catch(() => navigate('/login'));
  }, [navigate, fetchBookings]);

  const openCancelModal = (bookingId) => {
    setCancelTargetId(bookingId);
    setCancelReason('');
    setCancelModal(true);
  };

  const handleCancelSubmit = async () => {
    try {
      await bookingsApi.cancel(cancelTargetId, cancelReason);
      setCancelModal(false);
      fetchBookings();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-500 text-lg">
        Ładowanie...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">

      <header className="flex items-center justify-between bg-white px-8 py-4 shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <Brand />
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{user.firstName} {user.lastName}</span>
          {user.role === 'admin' && (
            <Button variant="purple" onClick={() => navigate('/admin')} size="md">
              Panel Admina
            </Button>
          )}
          <Button variant="danger" onClick={handleLogout} size="md">
            Wyloguj
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">

        <nav className="w-56 bg-white border-r border-gray-100 p-4 shrink-0">
          <ul className="space-y-1 list-none m-0 p-0">
            <li>
              <button
                onClick={() => setActiveTab('bookings')}
                className={[
                  'w-full text-left px-4 py-3 rounded-lg text-sm font-medium',
                  'border-l-4 transition-all duration-150',
                  activeTab === 'bookings'
                    ? 'bg-blue-50 text-blue-600 border-blue-500 font-semibold'
                    : 'bg-transparent text-gray-500 border-transparent hover:bg-gray-50 hover:text-gray-700',
                ].join(' ')}
              >
                Moje rezerwacje
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('vehicles')}
                className={[
                  'w-full text-left px-4 py-3 rounded-lg text-sm font-medium',
                  'border-l-4 transition-all duration-150',
                  activeTab === 'vehicles'
                    ? 'bg-blue-50 text-blue-600 border-blue-500 font-semibold'
                    : 'bg-transparent text-gray-500 border-transparent hover:bg-gray-50 hover:text-gray-700',
                ].join(' ')}
              >
                Dostępne kampery
              </button>
            </li>
            <li>
              <button
                onClick={() => setActiveTab('profile')}
                className={[
                  'w-full text-left px-4 py-3 rounded-lg text-sm font-medium',
                  'border-l-4 transition-all duration-150',
                  activeTab === 'profile'
                    ? 'bg-blue-50 text-blue-600 border-blue-500 font-semibold'
                    : 'bg-transparent text-gray-500 border-transparent hover:bg-gray-50 hover:text-gray-700',
                ].join(' ')}
              >
                Mój profil
              </button>
            </li>
          </ul>
        </nav>

        <main className="flex-1 overflow-y-auto p-8">
          {fetchError && <Alert type="error" className="mb-6">{fetchError}</Alert>}

          {activeTab === 'bookings' && (
            <MyBookingsTab
              bookings={myBookings}
              onCancelRequest={openCancelModal}
            />
          )}

          {activeTab === 'vehicles' && (
            <VehicleCatalogTab
              onBookingCreated={() => { fetchBookings(); setActiveTab('bookings'); }}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileTab user={user} onUpdate={setUser} api={authApi} />
          )}
        </main>
      </div>

      <Modal open={cancelModal} onClose={() => setCancelModal(false)} title="Prośba o anulowanie rezerwacji" size="sm">
        <p className="text-sm text-gray-500 mb-4">
          Prośba zostanie wysłana do administratora. Rezerwacja pozostanie aktywna do momentu zatwierdzenia.
        </p>
        <div className="mb-5">
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Powód anulowania <span className="text-gray-400 font-normal">(opcjonalnie)</span>
          </label>
          <textarea
            rows={3}
            maxLength={200}
            value={cancelReason}
            onChange={e => setCancelReason(e.target.value)}
            placeholder="Np. zmiana planów, choroba..."
            className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg resize-none focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
          <p className={`text-right text-xs mt-1 ${cancelReason.length >= 180 ? 'text-red-500' : 'text-gray-400'}`}>
            {cancelReason.length}/200
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="danger" className="flex-1" onClick={handleCancelSubmit}>
            Wyślij prośbę
          </Button>
          <Button variant="secondary" onClick={() => setCancelModal(false)}>
            Wróć
          </Button>
        </div>
      </Modal>
    </div>
  );
}

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Brand from '../components/brand';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Alert from '../components/ui/Alert';
import {
  auth as authApi,
  bookings as bookingsApi,
  vehicles as vehiclesApi,
  pricingRules as pricingApi,
  users as usersApi,
} from '../services/api';
import BookingsTab from '../components/admin/BookingsTab';
import VehiclesTab from '../components/admin/VehiclesTab';
import UsersTab from '../components/admin/UsersTab';
import PricingTab from '../components/admin/PricingTab';
import GuestBookingModal from '../components/admin/GuestBookingModal';
import BookingEditModal from '../components/admin/BookingEditModal';
import VehicleModal from '../components/admin/VehicleModal';
import PricingRuleModal from '../components/admin/PricingRuleModal';
import UserModal from '../components/admin/UserModal';

export default function AdminPanel() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('bookings');
  const [allBookings, setAllBookings] = useState([]);
  const [vehicleList, setVehicleList] = useState([]);
  const [rules, setRules] = useState([]);
  const [userList, setUserList] = useState([]);
  const [fetchError, setFetchError] = useState('');

  const [bookingFilters, setBookingFilters] = useState({ search: '', vehicleId: '', status: '', startDate: '', endDate: '' });

  const filteredBookings = useMemo(() => {
    return allBookings.filter(b => {
      if (bookingFilters.search) {
        const q = bookingFilters.search.toLowerCase();
        const fields = b.userId
          ? [b.userId.email, b.userId.firstName, b.userId.lastName]
          : [b.guestEmail, b.guestPhone, b.guestFirstName, b.guestLastName];
        const match = fields.filter(Boolean).join(' ').toLowerCase().includes(q);
        if (!match) return false;
      }
      if (bookingFilters.vehicleId && b.vehicleId?._id !== bookingFilters.vehicleId) return false;
      if (bookingFilters.status && b.status !== bookingFilters.status) return false;
      if (bookingFilters.startDate && new Date(b.endDate) <= new Date(bookingFilters.startDate)) return false;
      if (bookingFilters.endDate && new Date(b.startDate) >= new Date(bookingFilters.endDate + 'T23:59:59')) return false;
      return true;
    });
  }, [allBookings, bookingFilters]);

  const isFiltered = Object.values(bookingFilters).some(v => v !== '');

  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingToEdit, setBookingToEdit] = useState(null);
  const [vehicleModalOpen, setVehicleModalOpen] = useState(false);
  const [vehicleToEdit, setVehicleToEdit] = useState(null);
  const [ruleModalOpen, setRuleModalOpen] = useState(false);
  const [ruleToEdit, setRuleToEdit] = useState(null);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState(null);

  const navigate = useNavigate();

  const fetchAll = useCallback(async () => {
    try {
      const [bk, veh, rl, usr] = await Promise.all([
        bookingsApi.all(),
        vehiclesApi.listAll(),
        pricingApi.list(),
        usersApi.list(),
      ]);
      setAllBookings(bk);
      setVehicleList(veh);
      setRules(rl);
      setUserList(usr);
    } catch (err) {
      setFetchError('Błąd pobierania danych: ' + err.message);
    }
  }, []);

  useEffect(() => {
    authApi.me()
      .then(data => {
        if (data.role !== 'admin') { navigate('/dashboard'); return; }
        setUser(data);
        fetchAll();
      })
      .catch(() => navigate('/login'));
  }, [navigate, fetchAll]);

  const handleStatusChange = async (bookingId, status) => {
    try { await bookingsApi.setStatus(bookingId, status); fetchAll(); }
    catch (err) { alert(err.message); }
  };

  const handleCancelApprove = async (bookingId) => {
    try { await bookingsApi.setStatus(bookingId, 'cancelled'); fetchAll(); }
    catch (err) { alert(err.message); }
  };

  const handleCancelReject = async (bookingId) => {
    try { await bookingsApi.update(bookingId, { cancellationRequested: false }); fetchAll(); }
    catch (err) { alert(err.message); }
  };

  const handleToggleVehicle = async (v) => {
    try { await vehiclesApi.update(v._id, { isAvailable: !v.isAvailable }); fetchAll(); }
    catch (err) { alert(err.message); }
  };

  const handleDeleteVehicle = async (id) => {
    if (!window.confirm('Czy na pewno chcesz usunąć ten pojazd?')) return;
    try { await vehiclesApi.remove(id); fetchAll(); }
    catch (err) { alert(err.message); }
  };

  const handleDeleteRule = async (id) => {
    if (!window.confirm('Usuń regułę cenową?')) return;
    try { await pricingApi.remove(id); fetchAll(); }
    catch (err) { alert(err.message); }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Czy na pewno chcesz usunąć tego użytkownika?')) return;
    try { await usersApi.remove(id); fetchAll(); }
    catch (err) { alert(err.message); }
  };

  if (!user) return (
    <div className="flex items-center justify-center h-screen text-gray-500 text-lg">Ładowanie...</div>
  );

  const navItems = [
    { key: 'bookings', label: `Rezerwacje (${isFiltered ? `${filteredBookings.length}/` : ''}${allBookings.length})` },
    { key: 'vehicles', label: `Pojazdy (${vehicleList.length})` },
    { key: 'users', label: `Użytkownicy (${userList.length})` },
    { key: 'pricing', label: `Reguły cenowe (${rules.length})` },
  ];

  const vehicleForModal = vehicleModalOpen
    ? (vehicleToEdit ? vehicleList.find(v => v._id === vehicleToEdit._id) ?? vehicleToEdit : null)
    : null;

  return (
    <div className="flex flex-col h-screen bg-gray-50">

      <header className="flex items-center justify-between bg-white px-8 py-4 shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <Brand />
          <Badge variant="admin">Administrator</Badge>
        </div>
        <Button variant="secondary" onClick={() => navigate('/dashboard')}>
          Pulpit użytkownika
        </Button>
      </header>

      <div className="flex flex-1 overflow-hidden">

        <nav className="w-56 bg-white border-r border-gray-100 p-4 shrink-0">
          <ul className="space-y-1 list-none m-0 p-0">
            {navItems.map(({ key, label }) => (
              <li key={key}>
                <button
                  onClick={() => setActiveTab(key)}
                  className={[
                    'w-full text-left px-4 py-3 rounded-lg text-sm font-medium',
                    'border-l-4 transition-all duration-150',
                    activeTab === key
                      ? 'bg-blue-50 text-blue-600 border-blue-500 font-semibold'
                      : 'bg-transparent text-gray-500 border-transparent hover:bg-gray-50 hover:text-gray-700',
                  ].join(' ')}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <main className="flex-1 overflow-y-auto p-8">
          {fetchError && <Alert type="error" className="mb-6">{fetchError}</Alert>}

          {activeTab === 'bookings' && (
            <BookingsTab
              filteredBookings={filteredBookings}
              allBookings={allBookings}
              vehicleList={vehicleList}
              bookingFilters={bookingFilters}
              setBookingFilters={setBookingFilters}
              isFiltered={isFiltered}
              onStatusChange={handleStatusChange}
              onCancelApprove={handleCancelApprove}
              onCancelReject={handleCancelReject}
              onEditBooking={(b) => { setBookingToEdit(b); setBookingModalOpen(true); }}
              onGuestModalOpen={() => setGuestModalOpen(true)}
            />
          )}

          {activeTab === 'vehicles' && (
            <VehiclesTab
              vehicleList={vehicleList}
              onAdd={() => { setVehicleToEdit(null); setVehicleModalOpen(true); }}
              onEdit={(v) => { setVehicleToEdit(v); setVehicleModalOpen(true); }}
              onToggle={handleToggleVehicle}
              onDelete={handleDeleteVehicle}
            />
          )}

          {activeTab === 'users' && (
            <UsersTab
              userList={userList}
              currentUserId={user.id}
              onAdd={() => { setUserToEdit(null); setUserModalOpen(true); }}
              onEdit={(u) => { setUserToEdit(u); setUserModalOpen(true); }}
              onDelete={handleDeleteUser}
            />
          )}

          {activeTab === 'pricing' && (
            <PricingTab
              rules={rules}
              onAdd={() => { setRuleToEdit(null); setRuleModalOpen(true); }}
              onEdit={(r) => { setRuleToEdit(r); setRuleModalOpen(true); }}
              onDelete={handleDeleteRule}
            />
          )}
        </main>
      </div>

      <GuestBookingModal
        open={guestModalOpen}
        onClose={() => setGuestModalOpen(false)}
        vehicleList={vehicleList}
        onSuccess={fetchAll}
      />

      <BookingEditModal
        open={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        booking={bookingToEdit}
        onSuccess={fetchAll}
      />

      <VehicleModal
        open={vehicleModalOpen}
        onClose={() => setVehicleModalOpen(false)}
        vehicle={vehicleForModal}
        onSuccess={fetchAll}
      />

      <PricingRuleModal
        open={ruleModalOpen}
        onClose={() => setRuleModalOpen(false)}
        rule={ruleToEdit}
        vehicleList={vehicleList}
        onSuccess={fetchAll}
      />

      <UserModal
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        user={userToEdit}
        onSuccess={fetchAll}
      />
    </div>
  );
}

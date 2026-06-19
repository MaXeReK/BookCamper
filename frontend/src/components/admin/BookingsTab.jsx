import { useState } from 'react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';

function formatDate(d) {
  return new Date(d).toLocaleDateString('pl-PL');
}
function paymentLabel(s) {
  return {
    pending: 'Oczekuje',
    paid_cash: 'Gotówka',
    paid_transfer: 'Przelew',
    failed: 'Błąd płatności',
  }[s] ?? s;
}

const STATUS_STYLE = {
  pending: 'bg-amber-50 border-amber-300 text-amber-800',
  confirmed: 'bg-green-50 border-green-300 text-green-800',
  cancelled: 'bg-red-50 border-red-300 text-red-700',
  completed: 'bg-blue-50 border-blue-300 text-blue-800',
};

function sortByNewest(arr) {
  return [...arr].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function BookingRow({ b, onStatusChange, onCancelApprove, onCancelReject, onEditBooking, dimmed }) {
  return (
    <tr className={['hover:bg-gray-50 transition-colors', dimmed ? 'opacity-60' : ''].join(' ')}>
      <td className="px-5 py-4">
        <select
          value={b.status}
          onChange={e => onStatusChange(b._id, e.target.value)}
          className={[
            'px-2 py-1.5 text-xs font-semibold border rounded-lg focus:outline-none cursor-pointer',
            STATUS_STYLE[b.status] ?? 'bg-gray-50 border-gray-300 text-gray-700',
          ].join(' ')}
        >
          <option value="pending">Oczekuje</option>
          <option value="confirmed">Potwierdzona</option>
          <option value="cancelled">Anulowana</option>
          <option value="completed">Zakończona</option>
        </select>
        {b.cancellationRequested && (
          <div className="mt-1.5">
            <p className="px-2 py-0.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg inline-block whitespace-nowrap">
              Prośba o anulowanie
            </p>
            {b.cancelationReason && (
              <p className="mt-1 text-xs text-gray-500 italic max-w-[180px]">
                „{b.cancelationReason}"
              </p>
            )}
          </div>
        )}
      </td>
      <td className="px-5 py-4">
        {b.userId ? (
          <>
            <p className="font-medium text-gray-800">{b.userId.email}</p>
            <p className="text-xs text-gray-400">{b.userId.firstName} {b.userId.lastName}</p>
          </>
        ) : (
          <>
            <p className="font-medium text-gray-800">{b.guestEmail || b.guestPhone || '-'}</p>
            <p className="text-xs text-amber-600 font-medium">
              Gość{(b.guestFirstName || b.guestLastName) ? ` · ${[b.guestFirstName, b.guestLastName].filter(Boolean).join(' ')}` : ''}
            </p>
          </>
        )}
      </td>
      <td className="px-5 py-4 text-gray-700">
        {b.vehicleId?.brand} {b.vehicleId?.model}
      </td>
      <td className="px-5 py-4 text-gray-600 whitespace-nowrap">
        <p>{formatDate(b.startDate)}</p>
        <p className="text-xs text-gray-400">– {formatDate(b.endDate)}</p>
      </td>
      <td className="px-5 py-4 whitespace-nowrap">
        <p className="font-semibold text-gray-800">{b.totalPrice?.toFixed(2)} zł</p>
        {b.appliedMultiplier !== 1 && (
          <p className="text-xs text-purple-600">*{b.appliedMultiplier}</p>
        )}
        {b.appliedPricingRule?.name && (
          <p className="text-xs text-purple-400">{b.appliedPricingRule.name}</p>
        )}
      </td>
      <td className="px-5 py-4">
        <Badge variant={b.paymentStatus}>{paymentLabel(b.paymentStatus)}</Badge>
      </td>
      <td className="px-5 py-4">
        {b.cancellationRequested ? (
          <div className="flex gap-1.5">
            <Button size="xs" variant="danger" onClick={() => onCancelApprove(b._id)}>
              Zatwierdź
            </Button>
            <Button size="xs" variant="secondary" onClick={() => onCancelReject(b._id)}>
              Odrzuć
            </Button>
          </div>
        ) : (
          <Button size="xs" variant="outline" onClick={() => onEditBooking(b)}>
            Edytuj
          </Button>
        )}
      </td>
    </tr>
  );
}

function BookingsTable({ rows, rowProps }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Status</th>
            <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Klient</th>
            <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Pojazd</th>
            <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Termin</th>
            <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Cena</th>
            <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Płatność</th>
            <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {rows.map(b => (
            <BookingRow key={b._id} b={b} {...rowProps} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function BookingsTab({
  filteredBookings,
  allBookings,
  vehicleList,
  bookingFilters,
  setBookingFilters,
  isFiltered,
  onStatusChange,
  onCancelApprove,
  onCancelReject,
  onEditBooking,
  onGuestModalOpen,
}) {
  const [completedOpen, setCompletedOpen] = useState(false);

  const activeBookings = sortByNewest(filteredBookings.filter(b => b.status !== 'completed'));
  const completedBookings = sortByNewest(filteredBookings.filter(b => b.status === 'completed'));

  const rowProps = { onStatusChange, onCancelApprove, onCancelReject, onEditBooking };

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold text-gray-800">Wszystkie rezerwacje</h2>
        <Button onClick={onGuestModalOpen}>
          Dodaj rezerwację gościa
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex flex-col gap-1 min-w-44">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Klient</label>
            <input
              type="text"
              placeholder="Wpisz dane"
              value={bookingFilters.search}
              onChange={e => setBookingFilters(f => ({ ...f, search: e.target.value }))}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
            />
          </div>
          <div className="flex flex-col gap-1 min-w-40">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Kamper</label>
            <select
              value={bookingFilters.vehicleId}
              onChange={e => setBookingFilters(f => ({ ...f, vehicleId: e.target.value }))}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
            >
              <option value="">Wszystkie</option>
              {vehicleList.map(v => (
                <option key={v._id} value={v._id}>{v.brand} {v.model}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1 min-w-36">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</label>
            <select
              value={bookingFilters.status}
              onChange={e => setBookingFilters(f => ({ ...f, status: e.target.value }))}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
            >
              <option value="">Wszystkie</option>
              <option value="pending">Oczekuje</option>
              <option value="confirmed">Potwierdzona</option>
              <option value="cancelled">Anulowana</option>
              <option value="completed">Zakończona</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Termin od</label>
            <input
              type="date"
              value={bookingFilters.startDate}
              onChange={e => setBookingFilters(f => ({ ...f, startDate: e.target.value }))}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Termin do</label>
            <input
              type="date"
              min={bookingFilters.startDate}
              value={bookingFilters.endDate}
              onChange={e => setBookingFilters(f => ({ ...f, endDate: e.target.value }))}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20"
            />
          </div>
          {isFiltered && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setBookingFilters({ search: '', vehicleId: '', status: '', startDate: '', endDate: '' })}
            >
              Wyczyść filtry
            </Button>
          )}
        </div>
      </div>

      {allBookings.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-16 text-center text-gray-400">
          Brak rezerwacji w systemie.
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-16 text-center text-gray-400">
          Brak rezerwacji pasujących do filtrów.
        </div>
      ) : (
        <div className="space-y-4">
          {activeBookings.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-700">Aktywne</span>
                <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs font-semibold rounded-full">
                  {activeBookings.length}
                </span>
              </div>
              <BookingsTable rows={activeBookings} rowProps={rowProps} />
            </div>
          )}

          {completedBookings.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <button
                onClick={() => setCompletedOpen(o => !o)}
                className="w-full px-5 py-3 border-b border-gray-100 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-500">Zakończone</span>
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs font-semibold rounded-full border border-blue-100">
                    {completedBookings.length}
                  </span>
                </div>
                <span className={['text-gray-400 text-xs transition-transform', completedOpen ? 'rotate-180' : ''].join(' ')}>
                  ▼
                </span>
              </button>
              {completedOpen && (
                <BookingsTable rows={completedBookings} rowProps={rowProps} />
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

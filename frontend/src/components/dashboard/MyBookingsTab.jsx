import Button from '../ui/Button';
import Badge from '../ui/Badge';

function formatDate(d) {
  return new Date(d).toLocaleDateString('pl-PL');
}
function statusLabel(s) {
  return { pending: 'Oczekuje', confirmed: 'Potwierdzona', cancelled: 'Anulowana', completed: 'Zakończona' }[s] ?? s;
}

export default function MyBookingsTab({ bookings, onCancelRequest }) {
  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Moje rezerwacje</h2>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-16 text-center">
          <p className="text-gray-400 text-lg mb-4">Nie masz jeszcze żadnych rezerwacji.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(b => (
            <div
              key={b._id}
              className={[
                'bg-white rounded-xl shadow-sm p-5 border-l-4',
                b.cancellationRequested ? 'border-orange-400'
                  : b.status === 'confirmed' ? 'border-green-500'
                  : b.status === 'pending' ? 'border-amber-400'
                  : b.status === 'cancelled' ? 'border-red-400 opacity-70'
                  : 'border-blue-400',
              ].join(' ')}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-semibold text-gray-800">
                      {b.vehicleId?.brand} {b.vehicleId?.model}
                    </span>
                    <Badge variant={b.cancellationRequested ? 'pending' : b.status}>
                      {b.cancellationRequested ? 'Oczekuje na anulowanie' : statusLabel(b.status)}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500 mb-1">
                    {formatDate(b.startDate)} - {formatDate(b.endDate)}
                  </p>
                  <p className="text-sm text-gray-700">
                    Łącznie: <span className="font-semibold">{b.totalPrice?.toFixed(2)} zł</span>
                    {b.appliedMultiplier && b.appliedMultiplier !== 1 && (
                      <span className="ml-2 text-purple-600 text-xs">
                        (mnożnik *{b.appliedMultiplier})
                      </span>
                    )}
                  </p>
                </div>
                {(b.status === 'pending' || b.status === 'confirmed') && (
                  b.cancellationRequested ? (
                    <span className="px-3 py-1.5 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg whitespace-nowrap">
                      Anulowanie oczekuje
                    </span>
                  ) : (
                    <Button variant="danger" size="sm" onClick={() => onCancelRequest(b._id)}>
                      Poproś o anulowanie
                    </Button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

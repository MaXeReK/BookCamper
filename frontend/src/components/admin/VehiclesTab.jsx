import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import VehicleImage from '../../components/ui/VehicleImage';

export default function VehiclesTab({ vehicleList, onAdd, onEdit, onToggle, onDelete }) {
  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Zarządzanie pojazdami</h2>
        <Button onClick={onAdd}>Dodaj pojazd</Button>
      </div>
      {vehicleList.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-16 text-center text-gray-400">Brak pojazdów.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {vehicleList.map(v => (
            <div key={v._id} className={['bg-white rounded-xl shadow-sm p-5 flex flex-col', !v.isAvailable ? 'opacity-60' : ''].join(' ')}>
              <VehicleImage images={v.images} alt={`${v.brand} ${v.model}`} className="h-36 w-full mb-3 rounded-lg" />
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-800">{v.brand} {v.model}</h3>
                <Badge variant={v.isAvailable ? 'active' : 'inactive'}>
                  {v.isAvailable ? 'Aktywny' : 'Nieaktywny'}
                </Badge>
              </div>
              <div className="space-y-1 text-sm text-gray-500 mb-4">
                {v.year  && <p>Rok: {v.year}</p>}
                {v.seats && <p>{v.seats} miejsc</p>}
                {v.deposit > 0 && <p>Kaucja: {v.deposit} zł</p>}
                {v.technicalReviewDate && (() => {
                  const next = new Date(v.technicalReviewDate);
                  next.setFullYear(next.getFullYear() + 1);
                  const expired = next < new Date();
                  return (
                    <p className={expired ? 'text-red-500 font-medium' : ''}>
                      Następny przegląd: {next.toLocaleDateString('pl-PL')}{expired ? ' (Wykonaj przegląd!)' : ''}
                    </p>
                  );
                })()}
                {v.shortDescription && <p className="text-xs line-clamp-2">{v.shortDescription}</p>}
              </div>
              <p className="text-xl font-bold text-green-600 mb-4">
                {v.pricePerDay} zł<span className="text-sm font-normal text-gray-400">/dzień</span>
              </p>
              <div className="flex gap-2 mt-auto">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => onEdit(v)}>Edytuj</Button>
                <Button size="sm" variant={v.isAvailable ? 'warning' : 'success'} onClick={() => onToggle(v)}>
                  {v.isAvailable ? 'Dezakt.' : 'Aktywuj'}
                </Button>
                <Button size="sm" variant="danger" onClick={() => onDelete(v._id)}>Usuń</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

import { Link } from 'react-router-dom';
import VehicleImage from './ui/VehicleImage';
import { FACILITY_ICON } from '../utils/facilities';

export default function VehicleCard({ vehicle }) {
  return (
    <Link
      to={`/vehicles/${vehicle._id}`}
      className="group bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col"
    >
      <div className="relative h-48 overflow-hidden bg-stone-100">
        <VehicleImage
          images={vehicle.images?.slice(0, 1)}
          alt={`${vehicle.brand} ${vehicle.model}`}
          className="h-full w-full group-hover:scale-105 transition-transform duration-300"
        />
        {vehicle.year && (
          <span className="absolute top-3 left-3 px-2.5 py-0.5 bg-white/90 backdrop-blur-sm text-xs font-semibold text-gray-700 rounded-full shadow-sm">
            {vehicle.year}
          </span>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-gray-800 text-lg mb-1 leading-tight">
          {vehicle.brand} {vehicle.model}
        </h3>
        {vehicle.shortDescription && (
          <p className="text-gray-500 text-sm mb-3 line-clamp-2 leading-relaxed">
            {vehicle.shortDescription}
          </p>
        )}

        {vehicle.amenities?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {vehicle.amenities.slice(0, 3).map(label => (
              <span key={label}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full border border-emerald-100">
                {FACILITY_ICON[label] ?? '✔️'} {label}
              </span>
            ))}
            {vehicle.amenities.length > 3 && (
              <span className="px-2 py-0.5 bg-stone-100 text-gray-400 text-xs rounded-full">
                +{vehicle.amenities.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="flex items-end justify-between mt-auto pt-3 border-t border-stone-100">
          <div className="text-xs text-gray-400 space-y-0.5">
            {vehicle.seats && <p>👥 {vehicle.seats} miejsc</p>}
            {vehicle.deposit > 0 && <p>Kaucja: {vehicle.deposit} zł</p>}
          </div>
          <div className="text-right">
            <span className="text-2xl font-extrabold text-emerald-700">{vehicle.pricePerDay}</span>
            <span className="text-sm text-gray-400 font-normal"> zł/dzień</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

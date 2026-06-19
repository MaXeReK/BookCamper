import Button from '../../components/ui/Button';

function formatDate(d) {
  return new Date(d).toLocaleDateString('pl-PL');
}

export default function PricingTab({ rules, onAdd, onEdit, onDelete }) {
  return (
    <section>
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-semibold text-gray-800">Reguły cenowe</h2>
        <Button onClick={onAdd}>Dodaj regułę</Button>
      </div>
      <p className="text-sm text-gray-400 mb-6">
        Mnożniki nakładają się per-dobę. Typ <strong>Zniżka</strong> może być globalny lub przypisany do konkretnego pojazdu
        (mnożnik &lt; 1 = obniżka ceny, np. 0.9 = −10%).
      </p>
      {rules.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-16 text-center text-gray-400">Brak reguł cenowych.</div>
      ) : (
        <div className="space-y-3">
          {rules.map(r => (
            <div key={r._id} className={[
              'bg-white rounded-xl shadow-sm p-5 flex items-center gap-5 border-l-4',
              r.type === 'SEASON' ? 'border-green-400' :
              r.type === 'HOLIDAY' ? 'border-orange-400' : 'border-purple-400',
            ].join(' ')}>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="font-semibold text-gray-800">{r.name}</span>
                  <span className={[
                    'px-2 py-0.5 rounded-full text-xs font-bold uppercase',
                    r.type === 'SEASON'  ? 'bg-green-100 text-green-700' :
                    r.type === 'HOLIDAY' ? 'bg-orange-100 text-orange-700' : 'bg-purple-100 text-purple-700',
                  ].join(' ')}>
                    {r.type === 'SEASON' ? 'Sezon' : r.type === 'HOLIDAY' ? 'Święto' : 'Zniżka'}
                  </span>
                  {r.vehicleId && (
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                      {r.vehicleId.brand} {r.vehicleId.model}
                    </span>
                  )}
                  {r.type === 'DISCOUNT' && !r.vehicleId && (
                    <span className="text-xs text-gray-400 italic">globalna</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                  <span>{formatDate(r.startDate)} – {formatDate(r.endDate)}</span>
                  <span>Mnożnik: <strong className="text-gray-700">*{r.multiplier}</strong></span>
                  <span>Priorytet: {r.priority}</span>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="sm" variant="outline" onClick={() => onEdit(r)}>Edytuj</Button>
                <Button size="sm" variant="danger" onClick={() => onDelete(r._id)}>Usuń</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

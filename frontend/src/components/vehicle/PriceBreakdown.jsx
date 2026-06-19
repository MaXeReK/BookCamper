export default function PriceBreakdown({ pricePerDay, pricePreview, totalLabel = 'Łącznie' }) {
  const rules = pricePreview.appliedRules ?? [];
  const hasRules = rules.length > 0;

  return (
    <>
      <div className="flex justify-between text-gray-600">
        <span>Cena bazowa</span>
        <span>{pricePerDay} zł / dzień</span>
      </div>
      {hasRules && rules.map((rule, i) => (
        <div key={i} className="flex justify-between text-purple-600 font-medium">
          <span>{rule.name}</span>
          <span>* {rule.multiplier}</span>
        </div>
      ))}
      {rules.length > 1 && (
        <div className="flex justify-between text-purple-800 font-semibold">
          <span>Łączny mnożnik</span>
          <span>* {pricePreview.multiplier}</span>
        </div>
      )}
      {!hasRules && pricePreview.multiplier !== 1 && (
        <div className="flex justify-between text-purple-600 font-medium">
          <span>Mnożnik{pricePreview.ruleName ? ` - ${pricePreview.ruleName}` : ''}</span>
          <span>* {pricePreview.multiplier}</span>
        </div>
      )}
      {pricePreview.multiplier !== 1 && (
        <div className="flex justify-between text-gray-700 font-semibold border-b border-gray-200 pb-2">
          <span>Suma za dobę</span>
          <span>{(pricePerDay * pricePreview.multiplier).toFixed(2)} zł / dzień</span>
        </div>
      )}
      <div className="flex justify-between text-gray-500">
        <span>Liczba dni</span>
        <span>{pricePreview.days} {pricePreview.days === 1 ? 'dzień' : 'dni'}</span>
      </div>
      <div className="flex justify-between font-bold text-gray-800 border-t border-gray-200 pt-2">
        <span>{totalLabel}</span>
        <span className="text-green-600">{pricePreview.total} zł</span>
      </div>
    </>
  );
}

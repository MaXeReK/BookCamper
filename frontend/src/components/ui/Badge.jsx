const variants = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-green-50 text-green-700 border-green-200',
  cancelled: 'bg-red-50 text-red-600 border-red-200',
  completed: 'bg-blue-50 text-blue-700 border-blue-200',
  admin: 'bg-purple-100 text-purple-700 border-purple-200',
  user: 'bg-gray-100 text-gray-600 border-gray-200',
  active: 'bg-green-50 text-green-700 border-green-200',
  inactive: 'bg-gray-100 text-gray-500 border-gray-200',
  paid: 'bg-green-50 text-green-700 border-green-200',
  paid_cash: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  paid_transfer: 'bg-teal-50 text-teal-700 border-teal-200',
  failed: 'bg-red-50 text-red-600 border-red-200',
  verified: 'bg-green-50 text-green-700 border-green-200',
  unverified: 'bg-gray-100 text-gray-400 border-gray-200',
};

export default function Badge({ variant = 'pending', children, className = '' }) {
  return (
    <span className={[
      'inline-flex items-center px-2.5 py-0.5',
      'text-xs font-semibold rounded-full border',
      variants[variant] ?? 'bg-gray-100 text-gray-600 border-gray-200',
      className,
    ].join(' ')}>
      {children}
    </span>
  );
}

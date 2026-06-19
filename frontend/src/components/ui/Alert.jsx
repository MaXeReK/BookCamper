const styles = {
  error: 'bg-red-50 border-red-200 text-red-700',
  success: 'bg-green-50 border-green-200 text-green-700',
  info: 'bg-blue-50 border-blue-200 text-blue-700',
  warning: 'bg-amber-50 border-amber-200 text-amber-700',
};

export default function Alert({ type = 'info', children, className = '' }) {
  if (!children) return null;
  return (
    <div className={[
      'px-4 py-3 rounded-lg border text-sm font-medium',
      styles[type],
      className,
    ].join(' ')}>
      {children}
    </div>
  );
}

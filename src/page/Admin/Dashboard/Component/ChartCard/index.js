export default function ChartCard({ title, value, empty, emptyText, delay, children }) {
   const panelClass =
  "rounded-2xl border border-orange-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#131a2a]";
  return (
    <div
      style={{ animation: `dashFadeUp 0.5s ease-out ${delay}ms both` }}
      className={`${panelClass} min-w-0 p-5`}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <h3 className="text-base font-bold text-gray-600 dark:text-gray-100">
          {title}
        </h3>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
          {value}
        </span>
      </div>
      <div className="h-72">
        {empty ? (
          <div className="flex h-full items-center justify-center text-sm text-gray-500 dark:text-gray-400">
            {emptyText}
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
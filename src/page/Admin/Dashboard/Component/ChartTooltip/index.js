export default function ChartTooltip({ active, payload, money }) {
const fmt = (n) => (Number(n) || 0).toLocaleString("vi-VN");

  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-xl border border-orange-200 bg-white px-3 py-2 shadow-xl dark:border-white/10 dark:bg-[#131a2a]">
      <p className="text-xs text-gray-500 dark:text-gray-400">{row.label}</p>
      <p className="text-sm font-bold text-primary">
        {money ? `${fmt(row.revenue)} vnđ` : `${row.orders} đơn hàng`}
      </p>
    </div>
  );
}
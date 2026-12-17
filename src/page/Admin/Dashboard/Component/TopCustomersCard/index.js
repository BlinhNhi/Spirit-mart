import { useMemo, useState } from "react";
import { LuCrown, LuMail, LuUsers } from "react-icons/lu";

const panelClass =
  "rounded-2xl border border-orange-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#131a2a]";

const fmt = (n) => (Number(n) || 0).toLocaleString("vi-VN");

export default function TopCustomersCard({
  customers = [],
  tiers,
  inactiveDays = 30,
  loading,
  delay = 0,
}) {
  const [tab, setTab] = useState("top");

  const topList = useMemo(
    () =>
      customers
        .filter((c) => c.orderCount > 0)
        .sort((a, b) => b.spent - a.spent || b.orderCount - a.orderCount)
        .slice(0, 5),
    [customers],
  );

  // chưa mua lần nào, hoặc lần mua cuối đã quá lâu
  const careList = useMemo(
    () =>
      customers
        .filter((c) => c.orderCount === 0 || c.daysSince > inactiveDays)
        .sort((a, b) => b.spent - a.spent || b.createdTs - a.createdTs)
        .slice(0, 5),
    [customers, inactiveDays],
  );

  const list = tab === "top" ? topList : careList;

  const tabs = [
    { value: "top", label: "Mua nhiều nhất", count: topList.length },
    { value: "care", label: "Cần chăm sóc", count: careList.length },
  ];

  return (
    <div
      style={{ animation: `dashFadeUp 0.5s ease-out ${delay}ms both` }}
      className={`${panelClass} min-w-0 p-5`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-gray-600 dark:text-gray-100">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-lg text-primary">
            <LuCrown />
          </span>
          Khách hàng tiềm năng
        </h3>

        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setTab(t.value)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all duration-300 active:scale-95 ${
                tab === t.value
                  ? "bg-gradient-to-r from-primary to-secondary text-white shadow-md shadow-primary/40"
                  : "border border-orange-200 text-gray-600 hover:border-primary hover:text-primary dark:border-white/10 dark:text-gray-200"
              }`}
            >
              {t.label}
              <span
                className={`rounded-full px-1.5 text-[11px] font-bold ${
                  tab === t.value ? "bg-white/25" : "bg-primary/10 text-primary"
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-200 dark:bg-white/10" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center gap-2 text-center text-sm text-gray-500 dark:text-gray-400">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-2xl text-primary">
            <LuUsers />
          </span>
          {tab === "top"
            ? "Chưa có khách hàng nào mua hàng"
            : "Tất cả khách hàng đều đang hoạt động tốt"}
        </div>
      ) : (
        <ul key={tab} className="flex flex-col gap-2.5">
          {list.map((c, i) => {
            const tier = tiers[c.tier];
            return (
              <li
                key={c.id}
                style={{ animation: `dashFadeUp 0.4s ease-out ${i * 60}ms both` }}
                className="group flex items-center gap-3 rounded-xl border border-orange-200 p-3 transition-all duration-300
                  hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md hover:shadow-primary/10 dark:border-white/10"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-sm font-bold uppercase text-white shadow-md shadow-primary/30">
                  {c.email?.charAt(0) || "U"}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span title={c.email} className="truncate text-sm font-semibold text-gray-700 dark:text-gray-100">
                      {c.email}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${tier.badge}`}>
                      {tier.label}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-gray-500 dark:text-gray-400">
                    {tab === "top"
                      ? `${c.orderCount} đơn · mua gần nhất ${c.lastOrderText}`
                      : c.orderCount === 0
                        ? "Đã đăng ký nhưng chưa mua lần nào"
                        : `Lần mua cuối cách đây ${c.daysSince} ngày`}
                  </p>
                </div>

                {tab === "top" ? (
                  <span className="shrink-0 text-sm font-extrabold text-primary">
                    {fmt(c.spent)} vnđ
                  </span>
                ) : (
                  <a
                    href={`mailto:${c.email}`}
                    title="Gửi email cho khách"
                    aria-label="Gửi email cho khách"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary
                      transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary hover:text-white
                      hover:shadow-md hover:shadow-primary/30 active:scale-90"
                  >
                    <LuMail />
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
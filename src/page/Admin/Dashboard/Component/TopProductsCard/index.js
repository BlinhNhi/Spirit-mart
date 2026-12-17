import { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { LuFlame, LuPackageOpen } from "react-icons/lu";
import DatePickerCustom from "../../../../../Component/DatePickerCustom";

const panelClass =
  "rounded-2xl border border-orange-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#131a2a]";

const PIE_COLORS = ["#f97316", "#fbbf24", "#10b981", "#6366f1", "#3b82f6"];
const OTHERS_COLOR = "#9ca3af";

// 5 sản phẩm + 1 dòng "Sản phẩm khác" = 6 ô, luôn giữ đủ chỗ cho 6 ô này
const MAX_ROWS = 6;

// chiều cao khung nội dung, tính từ: 6 dòng x 56px + 5 khe x 8px = 376px
// mobile: biểu đồ (208px) + khe (20px) + danh sách (376px) = 604px
// Tailwind cần chuỗi class viết sẵn, nên nếu đổi kích thước dòng thì sửa luôn số này
const BODY_HEIGHT = "min-h-[604px] sm:min-h-[376px]";

const METRICS = [
  { value: "qty", label: "Số lượng" },
  { value: "revenue", label: "Doanh thu" },
];

const fmt = (n) => (Number(n) || 0).toLocaleString("vi-VN");

const fmtCompact = (n) => {
  const s = (x) => String(+x.toFixed(1)).replace(".", ",");
  if (n >= 1e9) return `${s(n / 1e9)} tỷ`;
  if (n >= 1e6) return `${s(n / 1e6)} tr`;
  if (n >= 1e3) return `${Math.round(n / 1e3)} nghìn`;
  return String(n);
};

const percent = (v, total) =>
  total > 0 ? `${((v / total) * 100).toFixed(1).replace(".", ",")}%` : "0%";

export default function TopProductsCard({
  products = [],
  loading,
  ranges = [],
  range,
  onRangeChange,
  monthValue,
  onMonthChange,
  delay = 0,
}) {
  const [metric, setMetric] = useState("qty");
  const [active, setActive] = useState(null); // vị trí lát / dòng đang rê chuột

  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  // top 5 theo chế độ đang chọn + gộp phần còn lại thành "Sản phẩm khác"
  const { data, total, totalQty } = useMemo(() => {
    const sorted = [...products].sort(
      (a, b) => b[metric] - a[metric] || b.qty - a.qty,
    );
    const top = sorted.slice(0, 5).map((p, i) => ({
      ...p,
      value: p[metric],
      color: PIE_COLORS[i],
    }));
    const rest = sorted.slice(5);
    const othersValue = rest.reduce((s, p) => s + p[metric], 0);

    const rows = [...top];
    if (othersValue > 0) {
      rows.push({
        key: "others",
        name: `Sản phẩm khác (${rest.length})`,
        value: othersValue,
        color: OTHERS_COLOR,
        isOthers: true,
      });
    }
    return {
      data: rows,
      total: rows.reduce((s, r) => s + r.value, 0),
      totalQty: sorted.reduce((s, p) => s + p.qty, 0),
    };
  }, [products, metric]);

  const hovered = active != null ? data[active] : null;

  const centerMain = hovered
    ? percent(hovered.value, total)
    : metric === "qty"
      ? fmt(totalQty)
      : fmtCompact(total);
  const centerSub = hovered
    ? hovered.name
    : metric === "qty"
      ? "sản phẩm đã bán"
      : "vnđ doanh thu";

  const showValue = (v) => (metric === "qty" ? `${fmt(v)} cái` : `${fmt(v)} vnđ`);

  return (
    <div
      style={{ animation: `dashFadeUp 0.5s ease-out ${delay}ms both` }}
      className={`${panelClass} min-w-0 p-5`}
    >
      {/* tiêu đề + chọn khoảng thời gian */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-gray-600 dark:text-gray-100">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-lg text-primary">
            <LuFlame />
          </span>
          Sản phẩm bán chạy
        </h3>

        <div className="flex flex-wrap gap-1.5">
          {ranges.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => {
                setActive(null);
                onRangeChange(r.value);
              }}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-all duration-300 active:scale-95 ${
                r.value === range
                  ? "bg-gradient-to-r from-primary to-secondary text-white shadow-md shadow-primary/40"
                  : "border border-orange-200 text-gray-600 hover:border-primary hover:text-primary dark:border-white/10 dark:text-gray-200"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* chọn tháng / năm: luôn giữ chỗ, "Tất cả" thì hiện chữ thay cho lịch */}
      <div className="mb-4 flex min-h-[40px] items-center">
        {range !== "all" ? (
          <DatePickerCustom
            key={range}
            picker={range === "year" ? "year" : "month"}
            value={monthValue}
            onChange={(d) => {
              setActive(null);
              onMonthChange(d);
            }}
          />
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Hiển thị toàn bộ thời gian
          </p>
        )}
      </div>

      {/* chọn cách xem */}
      <div className="mb-4 inline-flex rounded-full bg-orange-50 p-1 dark:bg-white/5">
        {METRICS.map((m) => (
          <button
            key={m.value}
            type="button"
            onClick={() => {
              setActive(null);
              setMetric(m.value);
            }}
            className={`rounded-full px-4 py-1 text-xs font-bold transition-all duration-300 ${
              metric === m.value
                ? "bg-white text-primary shadow-md shadow-primary/20 dark:bg-[#131a2a]"
                : "text-gray-600 hover:text-primary dark:text-gray-300"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* khung nội dung: cùng chiều cao ở cả 3 trạng thái (tải, trống, có dữ liệu) */}
      {loading ? (
        <div className={`flex flex-col gap-5 sm:flex-row sm:items-center ${BODY_HEIGHT}`}>
          <div className="mx-auto h-52 w-52 shrink-0 animate-pulse rounded-full bg-gray-200 dark:bg-white/10 sm:h-56 sm:w-56" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            {Array.from({ length: MAX_ROWS }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-gray-200 dark:bg-white/10" />
            ))}
          </div>
        </div>
      ) : data.length === 0 ? (
        <div
          className={`flex flex-col items-center justify-center gap-2 text-center text-sm text-gray-500 dark:text-gray-400 ${BODY_HEIGHT}`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-2xl text-primary">
            <LuPackageOpen />
          </span>
          Chưa có sản phẩm nào được bán trong khoảng thời gian này
        </div>
      ) : (
        <div className={`flex flex-col gap-5 sm:flex-row sm:items-center ${BODY_HEIGHT}`}>
          {/* biểu đồ vành khuyên */}
          <div className="relative mx-auto h-52 w-52 shrink-0 sm:h-56 sm:w-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="62%"
                  outerRadius="94%"
                  paddingAngle={3}
                  cornerRadius={6}
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                  isAnimationActive={!reduceMotion}
                  animationDuration={900}
                  onMouseEnter={(_, i) => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                >
                  {data.map((d, i) => (
                    <Cell
                      key={d.key}
                      fill={d.color}
                      fillOpacity={active == null || active === i ? 1 : 0.3}
                      style={{ transition: "fill-opacity 0.25s", cursor: "pointer", outline: "none" }}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            {/* chữ ở giữa vành khuyên */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-12 text-center">
              <span className="max-w-full truncate text-2xl font-extrabold text-gray-700 dark:text-gray-100">
                {centerMain}
              </span>
              <span className="line-clamp-2 text-xs text-gray-500 dark:text-gray-400">
                {centerSub}
              </span>
            </div>
          </div>

          {/* chú giải: mỗi dòng cao cố định h-14, thiếu dòng thì thêm ô trống vô hình */}
          <ul className="flex min-w-0 flex-1 flex-col gap-2">
            {data.map((d, i) => (
              <li
                key={d.key}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                style={{ animation: `dashFadeUp 0.4s ease-out ${i * 60}ms both` }}
                className={`flex h-14 items-center gap-3 rounded-xl border px-2.5 py-2 transition-all duration-300 ${
                  active === i
                    ? "-translate-y-0.5 border-primary/60 shadow-md shadow-primary/10"
                    : "border-orange-200 dark:border-white/10"
                } ${active != null && active !== i ? "opacity-50" : ""}`}
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: d.color }}
                />

                {!d.isOthers && (
                  <img
                    src={d.image || "/no-image.jpeg"}
                    alt={d.name}
                    className="h-9 w-9 shrink-0 rounded-lg border border-orange-200 bg-white object-contain dark:border-white/10"
                  />
                )}

                <div className="min-w-0 flex-1">
                  {!d.isOthers && d.id ? (
                    <NavLink
                      to={`/productdetail/${d.id}`}
                      title={d.name}
                      className="line-clamp-1 text-sm font-semibold text-gray-700 transition-colors hover:text-primary dark:text-gray-100"
                    >
                      {d.name}
                    </NavLink>
                  ) : (
                    <span className="line-clamp-1 text-sm font-semibold text-gray-700 dark:text-gray-100">
                      {d.name}
                    </span>
                  )}
                  <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                    {showValue(d.value)}
                    {!d.isOthers && ` · ${d.orders} đơn`}
                  </p>
                </div>

                <span className="shrink-0 text-sm font-extrabold text-primary">
                  {percent(d.value, total)}
                </span>
              </li>
            ))}

            {Array.from({ length: Math.max(0, MAX_ROWS - data.length) }).map((_, i) => (
              <li key={`placeholder-${i}`} aria-hidden="true" className="invisible h-14" />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
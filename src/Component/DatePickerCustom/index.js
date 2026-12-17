import { useEffect, useState } from "react";
import { ConfigProvider, DatePicker, theme } from "antd";
import viVN from "antd/locale/vi_VN";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { LuChevronLeft, LuChevronRight, LuCalendarDays } from "react-icons/lu";

dayjs.locale("vi");

function useIsDark() {
  const get = () =>
    document.documentElement.classList.contains("dark") ||
    document.body.classList.contains("dark");
  const [dark, setDark] = useState(get);

  useEffect(() => {
    const obs = new MutationObserver(() => setDark(get()));
    const opts = { attributes: true, attributeFilter: ["class"] };
    obs.observe(document.documentElement, opts);
    obs.observe(document.body, opts);
    return () => obs.disconnect();
  }, []);

  return dark;
}

// "thứ ba, 03/11/2026" -> "Thứ ba, 03/11/2026"
const formatDate = (d) => {
  const s = d.format("dddd, DD/MM/YYYY");
  return s.charAt(0).toUpperCase() + s.slice(1);
};

// cấu hình theo từng kiểu chọn
const PICKERS = {
  date: {
    unit: "day",
    format: formatDate,
    placeholder: "Chọn ngày",
    minW: "!min-w-[230px]",
    current: "Hôm nay",
    prev: "Ngày trước",
    next: "Ngày sau",
  },
  month: {
    unit: "month",
    format: "[Tháng] MM/YYYY",
    placeholder: "Chọn tháng",
    minW: "!min-w-[170px]",
    current: "Tháng này",
    prev: "Tháng trước",
    next: "Tháng sau",
  },
  year: {
    unit: "year",
    format: "[Năm] YYYY",
    placeholder: "Chọn năm",
    minW: "!min-w-[140px]",
    current: "Năm nay",
    prev: "Năm trước",
    next: "Năm sau",
  },
};

/**
 * value:         dayjs
 * onChange:      (dayjs) => void
 * picker:        "date" (mặc định) | "month" | "year"
 * disableFuture: chặn chọn mốc sau hiện tại (mặc định true)
 * minDate:       dayjs (tuỳ chọn) mốc sớm nhất được chọn
 * showArrows:    hiện nút lùi / tiến 1 ngày (hoặc tháng, năm)
 * showToday:     hiện nút về mốc hiện tại khi đang xem mốc khác
 */
function DatePickerCustom({
  value,
  onChange,
  picker = "date",
  disableFuture = true,
  minDate,
  showArrows = true,
  showToday = true,
  placeholder,
  className = "",
}) {
  const isDark = useIsDark();
  const cfg = PICKERS[picker] || PICKERS.date;
  const unit = cfg.unit;

  const today = dayjs();
  const isCurrent = !!value && value.isSame(today, unit);

  const canPrev =
    !!value && (!minDate || !value.subtract(1, unit).isBefore(minDate, unit));
  const canNext = !!value && (!disableFuture || value.isBefore(today, unit));

  const shift = (n) => value && onChange?.(value.add(n, unit));

  const disabledDate = (d) =>
    (disableFuture && d.isAfter(dayjs(), unit)) ||
    (minDate && d.isBefore(minDate, unit));

  const arrowClass =
    "flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-lg text-primary " +
    "transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary hover:text-white hover:shadow-md hover:shadow-primary/30 " +
    "active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 " +
    "disabled:hover:translate-y-0 disabled:hover:bg-primary/10 disabled:hover:text-primary disabled:hover:shadow-none";

  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: "#fb923c",
          colorBgElevated: isDark ? "#131a2a" : "#ffffff",
          colorBgContainer: isDark ? "#0b0f1a" : "#fff7ed",
          colorBorder: isDark ? "rgba(255,255,255,0.12)" : "#fed7aa",
          colorText: isDark ? "#e5e7eb" : "#4b5563",
          borderRadius: 12,
        },
      }}
    >
      <style>{`
        .dp-popup .ant-picker-panel-container {
          border-radius: 16px;
          border: 1px solid rgba(251,146,60,0.35);
          box-shadow: 0 20px 40px -12px rgba(251,146,60,0.35);
          overflow: hidden;
        }
        .dp-popup .ant-picker-cell-selected .ant-picker-cell-inner {
          background: linear-gradient(135deg, #fb923c, #f97316) !important;
          color: #fff !important;
          box-shadow: 0 4px 10px rgba(251,146,60,0.4);
        }
        .dp-popup .ant-picker-cell-in-view.ant-picker-cell-today .ant-picker-cell-inner::before {
          border-color: #fb923c;
        }
        .dp-popup .ant-picker-header-view button:hover { color: #fb923c; }
      `}</style>

      <div className={`flex flex-wrap items-center gap-2 ${className}`}>
        {showArrows && (
          <button
            type="button"
            onClick={() => shift(-1)}
            disabled={!canPrev}
            aria-label={cfg.prev}
            title={cfg.prev}
            className={arrowClass}
          >
            <LuChevronLeft />
          </button>
        )}

        <DatePicker
          picker={picker}
          value={value}
          onChange={(d) => d && onChange?.(d)}
          format={cfg.format}
          placeholder={placeholder || cfg.placeholder}
          allowClear={false}
          inputReadOnly
          disabledDate={disabledDate}
          popupClassName="dp-popup"
          suffixIcon={<LuCalendarDays className="text-lg text-primary" />}
          className={`${cfg.minW} !rounded-full !py-2 !pl-4 !pr-3 transition-shadow hover:!shadow-md hover:!shadow-primary/20`}
        />

        {showArrows && (
          <button
            type="button"
            onClick={() => shift(1)}
            disabled={!canNext}
            aria-label={cfg.next}
            title={cfg.next}
            className={arrowClass}
          >
            <LuChevronRight />
          </button>
        )}

        {showToday && !isCurrent && (
          <button
            type="button"
            onClick={() => onChange?.(dayjs())}
            className="rounded-full bg-gradient-to-r from-primary to-secondary px-4 py-2 text-sm font-semibold text-white
              shadow-md shadow-primary/40 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
          >
            {cfg.current}
          </button>
        )}
      </div>
    </ConfigProvider>
  );
}

export default DatePickerCustom;

import { useEffect, useRef, useState } from "react";

// số chạy tăng dần
function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fromRef.current = target;
      setValue(target);
      return;
    }
    const from = fromRef.current;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = Math.round(from + (target - from) * eased);
      fromRef.current = v;
      setValue(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

export default function StatCard({
  Icon,
  label,
  value,
  suffix,
  sub,
  loading,
  highlight,
  delay = 0,
}) {
    
    const panelClass =
  "rounded-2xl border border-orange-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#131a2a]";
  const animated = useCountUp(value);

  return (
    <div
      style={{ animation: `dashFadeUp 0.5s ease-out ${delay}ms both` }}
      className={`group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
        highlight
          ? "rounded-2xl border border-transparent bg-gradient-to-br from-primary to-secondary text-white shadow-lg shadow-primary/30"
          : `${panelClass} hover:border-primary/60 hover:shadow-primary/10`
      }`}
    >
      <div
        className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl ${
          highlight ? "bg-white/30" : "bg-primary/20"
        }`}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`text-sm font-medium ${
              highlight
                ? "text-white/90"
                : "text-gray-600 opacity-80 dark:text-gray-200"
            }`}
          >
            {label}
          </p>
          {loading ? (
            <div
              className={`mt-3 h-8 w-32 animate-pulse rounded-full ${
                highlight ? "bg-white/30" : "bg-gray-200 dark:bg-white/10"
              }`}
            />
          ) : (
            <p
              className={`mt-2 truncate text-2xl font-extrabold sm:text-3xl ${
                highlight ? "text-white" : "text-gray-700 dark:text-gray-100"
              }`}
            >
              {animated.toLocaleString("vi-VN")}
              {suffix && (
                <span className="ml-1 text-base font-bold">{suffix}</span>
              )}
            </p>
          )}
        </div>

        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${
            highlight ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
          }`}
        >
          <Icon />
        </span>
      </div>

      <p
        className={`relative mt-3 text-xs ${
          highlight ? "text-white/80" : "text-gray-500 dark:text-gray-400"
        }`}
      >
        {sub}
      </p>
    </div>
  );
}
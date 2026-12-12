import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LuChevronDown, LuCheck, LuSearch } from "react-icons/lu";

/* bỏ dấu để tìm "do la" ra "Đô La" */
const normalize = (v) =>
  String(v ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

/**
 * options: [{ value, label, description?, icon?, badge?, dot?, disabled? }]
 *   - badge: class màu cho variant "badge", ví dụ "bg-green-500/10 text-green-500"
 *   - dot:   class màu chấm tròn, ví dụ "bg-green-500"
 *   - icon:  component icon, ví dụ FaUser
 *
 * onChange(value, option)
 */
function SelectCustom({
  options = [],
  value,
  onChange,
  name,
  id,
  label,
  required = false,
  error,
  placeholder = "Chọn...",
  variant = "field", // "field" | "badge"
  size = "md", // "sm" | "md" (chỉ áp dụng cho variant "field")
  loading = false,
  disabled = false,
  searchable = false,
  searchPlaceholder = "Tìm kiếm...",
  emptyText = "Không có lựa chọn",
  menuTitle,
  menuWidth,
  className = "",
}) {
  const [open, setOpen] = useState(false); // có mặt trong DOM
  const [show, setShow] = useState(false); // chạy animation
  const [active, setActive] = useState(0);
  const [query, setQuery] = useState("");
  const [pos, setPos] = useState({ left: 0, width: 200, top: 0, bottom: 0, up: false });

  const btnRef = useRef(null);
  const menuRef = useRef(null);
  const searchRef = useRef(null);
  const itemRefs = useRef([]);
  const closeTimer = useRef(null);

  const selected = options.find((o) => o.value === value);
  const isBadge = variant === "badge";
  const blocked = disabled || loading;

  const filtered = useMemo(() => {
    if (!searchable || !query.trim()) return options;
    const q = normalize(query.trim());
    return options.filter((o) =>
      normalize(`${o.label} ${o.description || ""}`).includes(q),
    );
  }, [options, query, searchable]);

  const firstEnabled = (list) => Math.max(0, list.findIndex((o) => !o.disabled));

  const openMenu = () => {
    if (blocked || !btnRef.current) return;
    clearTimeout(closeTimer.current);

    const rect = btnRef.current.getBoundingClientRect();
    const rows = Math.min(options.length || 1, 6);
    const rowH = options.some((o) => o.description) ? 58 : 44;
    const menuH =
      rows * rowH + (searchable ? 56 : 0) + (menuTitle ? 32 : 0) + 24;

    const spaceBelow = window.innerHeight - rect.bottom;
    const up = spaceBelow < menuH + 12 && rect.top > spaceBelow;
    const width = menuWidth || Math.max(rect.width, 200);
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));

    setPos({
      left,
      width,
      up,
      top: rect.bottom + 6,
      bottom: window.innerHeight - rect.top + 6,
    });
    setQuery("");
    const idx = options.findIndex((o) => o.value === value);
    setActive(idx >= 0 ? idx : firstEnabled(options));
    setOpen(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setShow(true)));
  };

  const closeMenu = (focusBack = false) => {
    setShow(false);
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 180);
    if (focusBack) btnRef.current?.focus();
  };

  // luôn giữ bản mới nhất để dùng trong các listener
  const closeRef = useRef(closeMenu);
  closeRef.current = closeMenu;

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (btnRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
      closeRef.current();
    };
    const onScroll = (e) => {
      if (menuRef.current?.contains(e.target)) return;
      closeRef.current();
    };
    const onResize = () => closeRef.current();

    document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  // mở menu có ô tìm kiếm thì tự focus vào ô đó
  useEffect(() => {
    if (show && searchable) searchRef.current?.focus({ preventScroll: true });
  }, [show, searchable]);

  // giữ mục đang tô sáng luôn nằm trong vùng nhìn thấy
  useEffect(() => {
    if (show) itemRefs.current[active]?.scrollIntoView({ block: "nearest" });
  }, [active, show]);

  /* ---------- chọn ---------- */
  const choose = (opt) => {
    if (!opt || opt.disabled) return;
    closeMenu(true);
    if (opt.value !== value) onChange?.(opt.value, opt);
  };

  const move = (dir) => {
    if (!filtered.length) return;
    let i = active;
    for (let n = 0; n < filtered.length; n++) {
      i = (i + dir + filtered.length) % filtered.length;
      if (!filtered[i].disabled) {
        setActive(i);
        return;
      }
    }
  };

  const handleKeyDown = (e) => {
    if (blocked) return;
    const inSearch = e.target.tagName === "INPUT";

    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      move(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      move(-1);
    } else if (e.key === "Enter" || (e.key === " " && !inSearch)) {
      e.preventDefault();
      choose(filtered[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeMenu(true);
    } else if (e.key === "Tab") {
      closeMenu();
    }
  };

  const SelectedIcon = selected?.icon;

  const triggerClass = isBadge
    ? `inline-flex min-w-[176px] items-center gap-2 rounded-full py-1.5 pl-3 pr-2.5 text-xs font-bold
       transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:scale-95
       focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/25
       disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:shadow-none
       ${open ? "shadow-md ring-4 ring-primary/20" : ""}
       ${selected?.badge || "bg-primary/10 text-primary"}`
    : `flex w-full items-center gap-3 rounded-xl border bg-orange-50/50 dark:bg-[#0b0f1a]
       ${size === "sm" ? "py-2 pl-3 pr-3 text-sm" : "py-3 pl-4 pr-3 text-base"}
       text-gray-600 dark:text-gray-200 transition-all duration-200 focus:outline-none
       disabled:cursor-not-allowed disabled:opacity-60
       ${
         error
           ? "border-red-500 focus-visible:ring-4 focus-visible:ring-red-500/15"
           : open
             ? "border-primary ring-4 ring-primary/15"
             : "border-orange-200 hover:border-primary/60 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 dark:border-white/10"
       }`;

  return (
    <div className={`${isBadge ? "inline-block" : "w-full"} ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-200"
        >
          {required && <span className="mr-1 text-red-500">*</span>}
          {label}
        </label>
      )}

      <button
        ref={btnRef}
        id={id}
        type="button"
        disabled={blocked}
        aria-haspopup="listbox"
        aria-expanded={open}
        onKeyDown={handleKeyDown}
        onKeyUp={(e) => e.key === " " && e.preventDefault()}
        onClick={(e) => {
          e.stopPropagation(); // không kích hoạt onRowClick của bảng
          open ? closeMenu() : openMenu();
        }}
        className={triggerClass}
      >
        {isBadge ? (
          loading ? (
            <span className="h-2.5 w-2.5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            selected?.dot && (
              <span
                className={`h-2 w-2 shrink-0 rounded-full transition-colors duration-300 ${selected.dot} ${
                  selected.pulse ? "animate-pulse" : ""
                }`}
              />
            )
          )
        ) : (
          SelectedIcon && <SelectedIcon className="shrink-0 text-primary" />
        )}

        <span
          className={`flex-1 truncate text-left ${
            !selected && !isBadge ? "text-gray-400" : ""
          }`}
        >
          {selected ? selected.label : placeholder}
        </span>

        {loading && !isBadge ? (
          <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        ) : (
          <LuChevronDown
            className={`shrink-0 transition-transform duration-300 ${
              isBadge ? "text-sm" : "text-lg text-gray-400"
            } ${open ? "rotate-180" : ""}`}
          />
        )}
      </button>

      {name && <input type="hidden" name={name} value={value ?? ""} />}
      {error && <p className="mt-1.5 text-sm text-red-500">{error}</p>}

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={{
              position: "fixed",
              left: pos.left,
              width: pos.width,
              ...(pos.up ? { bottom: pos.bottom } : { top: pos.top }),
              transformOrigin: pos.up ? "bottom left" : "top left",
            }}
            className={`z-[300] rounded-2xl border border-orange-200 bg-white p-1.5
              shadow-2xl shadow-primary/20 transition-all duration-200 ease-out
              dark:border-white/10 dark:bg-[#131a2a]
              ${
                show
                  ? "translate-y-0 scale-100 opacity-100"
                  : `scale-95 opacity-0 ${pos.up ? "translate-y-2" : "-translate-y-2"}`
              }`}
          >
            <style>{`
              @keyframes selItemIn {
                from { opacity: 0; transform: translateX(-8px); }
                to   { opacity: 1; transform: translateX(0); }
              }
              @media (prefers-reduced-motion: reduce) {
                [data-sel-item] { animation: none !important; }
              }
            `}</style>

            {menuTitle && (
              <p className="px-3 pb-1 pt-1.5 text-[11px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                {menuTitle}
              </p>
            )}

            {searchable && (
              <div className="relative mb-1.5 px-1 pt-1">
                <LuSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    const q = e.target.value;
                    setQuery(q);
                    const next = options.filter((o) =>
                      normalize(`${o.label} ${o.description || ""}`).includes(
                        normalize(q.trim()),
                      ),
                    );
                    setActive(firstEnabled(next));
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder={searchPlaceholder}
                  className="w-full rounded-xl border border-orange-200 bg-orange-50/50 py-2 pl-9 pr-3 text-sm
                    text-gray-600 outline-none transition-all duration-200 placeholder:text-gray-400
                    focus:border-primary focus:ring-4 focus:ring-primary/15
                    dark:border-white/10 dark:bg-[#0b0f1a] dark:text-gray-200"
                />
              </div>
            )}

            <div className="max-h-[264px] overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                  {query.trim() ? "Không tìm thấy kết quả" : emptyText}
                </p>
              ) : (
                filtered.map((opt, i) => {
                  const isSelected = opt.value === value;
                  const isActive = i === active;
                  const Icon = opt.icon;
                  return (
                    <button
                      key={String(opt.value)}
                      ref={(el) => (itemRefs.current[i] = el)}
                      data-sel-item
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={opt.disabled}
                      onMouseEnter={() => !opt.disabled && setActive(i)}
                      onMouseDown={(e) => {
                        if (!searchable) e.preventDefault(); // giữ focus ở nút
                      }}
                      onClick={() => choose(opt)}
                      style={{
                        animation: show
                          ? `selItemIn 0.25s ease-out ${Math.min(i, 8) * 35}ms both`
                          : "none",
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold
                        transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40
                        ${
                          isActive && !opt.disabled
                            ? "translate-x-1 bg-primary/10 text-primary"
                            : "text-gray-600 dark:text-gray-200"
                        }`}
                    >
                      {opt.dot && (
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-300 ${opt.dot} ${
                            isActive ? "scale-125" : ""
                          }`}
                        />
                      )}
                      {Icon && <Icon className="shrink-0 text-base text-primary" />}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{opt.label}</span>
                        {opt.description && (
                          <span className="block truncate text-xs font-normal opacity-70">
                            {opt.description}
                          </span>
                        )}
                      </span>
                      <LuCheck
                        className={`shrink-0 text-base text-primary transition-all duration-300 ${
                          isSelected ? "scale-100 opacity-100" : "scale-0 opacity-0"
                        }`}
                      />
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

export default SelectCustom;
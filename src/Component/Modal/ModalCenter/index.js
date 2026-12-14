import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LuX } from "react-icons/lu";

const SIZES = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
};

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

function ModalCenter({
  open,
  onClose,
  title,
  description,
  icon: Icon,
  size = "md",
  footer,
  children,
  loading = false, // đang xử lý: khoá việc đóng modal
  closeOnOverlay = true,
  closeOnEsc = true,
  showClose = true,
  bodyClassName = "",
}) {
  const [mounted, setMounted] = useState(open); // có mặt trong DOM
  const [show, setShow] = useState(false); // chạy animation
  const panelRef = useRef(null);
  const lastFocus = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const titleId = useId();

  useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() =>
        requestAnimationFrame(() => setShow(true)),
      );
      return () => cancelAnimationFrame(id);
    }
    setShow(false);
    const t = setTimeout(() => setMounted(false), 250);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    lastFocus.current = document.activeElement;

    const prevOverflow = document.body.style.overflow;
    const prevPadding = document.body.style.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;

    panelRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPadding;
      lastFocus.current?.focus?.();
    };
  }, [mounted]);

  /* ---------- phím Esc + giữ focus trong modal ---------- */
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape" && closeOnEsc && !loading) {
        onCloseRef.current?.();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const items = [...panelRef.current.querySelectorAll(FOCUSABLE)].filter(
          (el) => el.offsetParent !== null,
        );
        if (items.length === 0) {
          e.preventDefault();
          return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        const current = document.activeElement;
        if (e.shiftKey && (current === first || current === panelRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && current === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, closeOnEsc, loading]);

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6"
      role="presentation"
    >
      {/* nền mờ */}
      <div
        aria-hidden="true"
        onClick={() => closeOnOverlay && !loading && onClose?.()}
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 motion-reduce:transition-none ${
          show ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* hộp modal */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        className={`relative flex max-h-[90vh] w-full ${SIZES[size] || SIZES.md} flex-col overflow-hidden
          rounded-2xl border border-orange-200 bg-white shadow-2xl shadow-primary/20 outline-none
          transition-all duration-300 ease-out motion-reduce:transition-none
          dark:border-white/10 dark:bg-[#131a2a]
          ${
            show
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-6 scale-95 opacity-0"
          }`}
      >
        {/* header */}
        {(title || showClose) && (
          <div className="relative flex shrink-0 items-start gap-4 border-b border-orange-200 px-5 py-4 dark:border-white/10 sm:px-6">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent" />

            {Icon && (
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xl text-primary">
                <Icon />
              </span>
            )}

            <div className="relative min-w-0 flex-1">
              {title && (
                <h3
                  id={titleId}
                  className="truncate text-lg font-bold text-gray-600 dark:text-gray-100"
                >
                  {title}
                </h3>
              )}
              {description && (
                <p className="mt-0.5 text-sm text-gray-600 opacity-70 dark:text-gray-200">
                  {description}
                </p>
              )}
            </div>

            {showClose && (
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                aria-label="Đóng"
                className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-gray-600
                  transition-all duration-300 hover:rotate-90 hover:bg-red-500/10 hover:text-red-500 active:scale-90
                  disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 dark:text-gray-200"
              >
                <LuX />
              </button>
            )}
          </div>
        )}

        {/* thân (tự cuộn khi dài) */}
        <div
          className={`min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6 ${bodyClassName}`}
        >
          {children}
        </div>

        {/* footer */}
        {footer && (
          <div className="shrink-0 border-t border-orange-200 px-5 py-4 dark:border-white/10 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default ModalCenter;
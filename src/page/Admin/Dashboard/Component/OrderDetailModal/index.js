import {
  LuReceipt,
  LuUser,
  LuPhone,
  LuMail,
  LuMapPin,
  LuStickyNote,
} from "react-icons/lu";

import ModalCenter from "../../../../../Component/Modal/ModalCenter";
import Button from "../../../../../Component/Button";

const toNumber = (v) => Number(String(v ?? 0).replace(/\./g, "")) || 0;
const fmt = (n) => (Number(n) || 0).toLocaleString("vi-VN");

// ghi chú là chuỗi HTML do khách nhập: đổi sang chữ thường, không render HTML
const htmlToText = (html) => {
  if (!html) return "";
  const withBreaks = String(html).replace(/<\/p>|<br\s*\/?>/gi, "\n");
  const doc = new DOMParser().parseFromString(withBreaks, "text/html");
  return (doc.body.textContent || "").trim();
};

// imagesProduct lưu dạng chuỗi JSON
const getImage = (item) => {
  try {
    const list =
      typeof item?.imagesProduct === "string"
        ? JSON.parse(item.imagesProduct)
        : item?.imagesProduct;
    return Array.isArray(list) && list[0] ? list[0] : null;
  } catch {
    return null;
  }
};

const sectionClass =
  "rounded-xl border border-orange-200 p-4 dark:border-white/10";

function SectionTitle({ children, count }) {
  return (
    <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
      {children}
      {count != null && (
        <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
          {count}
        </span>
      )}
    </h4>
  );
}

function InfoRow({ Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon size={15} />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <div className="break-words text-sm font-semibold text-gray-600 dark:text-gray-200 sm:text-base">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailModal({ open, onClose, order, statusInfo }) {
  const raw = order?.raw || {};
  const info = raw.addressInfo || {};
  const items = raw.cartItems || [];

  const totalQty = items.reduce(
    (s, i) => s + (Number(i?.quantityOrder) || 0),
    0,
  );
  const total = items.reduce(
    (s, i) => s + toNumber(i?.price) * (Number(i?.quantityOrder) || 0),
    0,
  );
  const note = htmlToText(info.note);
  const region = [info.ward, info.district, info.province]
    .filter(Boolean)
    .join(", ");

  return (
    <ModalCenter
      open={open}
      onClose={onClose}
      icon={LuReceipt}
      size="lg"
      title={order ? `Chi tiết đơn ${order.code}` : "Chi tiết đơn hàng"}
      description={
        order ? `Đặt lúc ${order.timeOnly} ngày ${order.dateOnly}` : undefined
      }
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {/* sau này thêm nút "Cập nhật" / "Xoá đơn hàng" ở đây */}
          <Button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto !py-2.5"
          >
            Đóng
          </Button>
        </div>
      }
    >
      {order && (
        <div className="flex flex-col gap-5">
          {/* mã đơn + trạng thái */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-orange-50/60 p-4 dark:bg-white/5">
            <div className="min-w-0">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Mã đơn hàng
              </p>
              <p className="break-all font-mono text-sm font-semibold text-primary">
                {order.id}
              </p>
            </div>
            {statusInfo && (
              <span
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold ${statusInfo.badge}`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${statusInfo.dot} ${
                    order.status === "waiting" ? "animate-pulse" : ""
                  }`}
                />
                {statusInfo.label}
              </span>
            )}
          </div>

          {/* khách hàng + địa chỉ */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <section className={sectionClass}>
              <SectionTitle>Khách hàng</SectionTitle>
              <div className="flex flex-col gap-4">
                <InfoRow Icon={LuUser} label="Họ và tên">
                  {info.name || "—"}
                </InfoRow>
                <InfoRow Icon={LuPhone} label="Số điện thoại">
                  {info.mobileNumber ? (
                    <a
                      href={`tel:${info.mobileNumber}`}
                      className="transition-colors hover:text-primary"
                    >
                      {info.mobileNumber}
                    </a>
                  ) : (
                    "—"
                  )}
                </InfoRow>
                <InfoRow Icon={LuMail} label="Email">
                  {raw.email || "—"}
                </InfoRow>
              </div>
            </section>

            <section className={sectionClass}>
              <SectionTitle>Giao hàng</SectionTitle>
              <div className="flex flex-col gap-4">
                <InfoRow Icon={LuMapPin} label="Địa chỉ">
                  <span className="text-primary">{info.address || "—"}</span>
                  {region && (
                    <span className="block text-sm font-medium opacity-80">
                      {region}
                    </span>
                  )}
                </InfoRow>
                <InfoRow Icon={LuStickyNote} label="Ghi chú của khách">
                  {note ? (
                    <span className="whitespace-pre-line font-medium italic">
                      {note}
                    </span>
                  ) : (
                    <span className="font-medium opacity-60">Không có</span>
                  )}
                </InfoRow>
              </div>
            </section>
          </div>

          {/* sản phẩm */}
          <section>
            <SectionTitle count={items.length}>Sản phẩm</SectionTitle>
            <div className="flex flex-col gap-3">
              {items.map((item, i) => {
                const price = toNumber(item?.price);
                const qty = Number(item?.quantityOrder) || 0;
                return (
                  <div
                    key={item?.idCart || item?.id || i}
                    className="flex items-center gap-3 rounded-xl border border-orange-200 p-3 transition-all duration-300
                      hover:border-primary/60 hover:shadow-md hover:shadow-primary/10 dark:border-white/10 sm:gap-4"
                  >
                    <img
                      src={getImage(item) || 'https://via.placeholder.com/150?text=No+Image'}
                      alt={item?.name || "Sản phẩm"}
                      className="h-16 w-16 shrink-0 rounded-lg border border-orange-200 bg-white object-contain dark:border-white/10 sm:h-20 sm:w-20"
                    />

                    <div className="min-w-0 flex-1">
                      <p
                        title={item?.name}
                        className="line-clamp-2 text-sm font-semibold text-gray-700 dark:text-gray-100 sm:text-base"
                      >
                        {item?.name}
                      </p>
                      {item?.category && (
                        <span className="mt-1 inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                          {item.category}
                        </span>
                      )}
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-200">
                        {fmt(price)} vnđ <span className="mx-1 opacity-50">x</span>
                        <span className="font-bold">{qty}</span>
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-bold text-primary sm:text-base">
                      {fmt(price * qty)} vnđ
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* tổng kết */}
          <div className="rounded-2xl bg-gray-800 p-5 text-gray-200 dark:border dark:border-white/10 dark:bg-[#0b0f1a]">
            <div className="flex justify-between text-sm">
              <span className="opacity-80">Số lượng sản phẩm</span>
              <span className="font-semibold">{totalQty}</span>
            </div>
            <div className="mt-2 flex justify-between text-sm">
              <span className="opacity-80">Thanh toán</span>
              <span className="font-semibold">Khi nhận hàng (COD)</span>
            </div>
            <div className="my-4 border-t border-white/15" />
            <div className="flex items-end justify-between">
              <span className="font-semibold">Tổng cộng</span>
              <span className="text-2xl font-extrabold text-primary">
                {fmt(total)} vnđ
              </span>
            </div>
          </div>
        </div>
      )}
    </ModalCenter>
  );
}
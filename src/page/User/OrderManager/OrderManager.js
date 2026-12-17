import { useContext, useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { IoSadSharp } from "react-icons/io5";

import myContext from "../../../Context/MyContext";
import Loader from "../../../Component/Loader/Loader";
import { formatTime } from "../../../utils/format/formatTime";
import Button from "../../../Component/Button";

const STATUS = {
  waiting: {
    label: "Đang xử lý",
    badge: "bg-gray-500/10 text-gray-600 dark:text-gray-300",
    dot: "bg-gray-500",
  },
  accepted: {
    label: "Chấp nhận",
    badge: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    dot: "bg-indigo-500",
  },
  shipped: {
    label: "Bàn giao vận chuyển",
    badge: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    dot: "bg-orange-500",
  },
  "in-transit": {
    label: "Đang vận chuyển",
    badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    dot: "bg-blue-500",
  },
  delivered: {
    label: "Đã giao hàng",
    badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
};

/* tab lọc theo trạng thái (statuses = null nghĩa là tất cả) */
const FILTERS = [
  { key: "all", label: "Tất cả", statuses: null },
  { key: "waiting", label: "Đang xử lý", statuses: ["waiting"] },
  { key: "accepted", label: "Chấp nhận", statuses: ["accepted"] },
  { key: "shipping", label: "Vận chuyển", statuses: ["shipped", "in-transit"] },
  { key: "delivered", label: "Đã giao", statuses: ["delivered"] },
];

const COLS =
  "md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)_minmax(0,1.5fr)_auto]";

const cardClass =
  "rounded-2xl bg-white dark:bg-[#131a2a] border border-orange-200 dark:border-white/10 shadow-sm";

const calculateTotalPrice = (cartItems = []) =>
  cartItems.reduce((sum, item) => {
    const price = Number(String(item?.price ?? 0).replace(/\./g, ""));
    const quantity = Number(item?.quantityOrder ?? 0);
    return sum + price * quantity;
  }, 0);

const getStatus = (status) => STATUS[status] || STATUS.waiting;

function ManagerOrder() {
  const { loading, getOrderByUserDetailFunction, userOrderDetail } =
    useContext(myContext);
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const unsubscribe = getOrderByUserDetailFunction(user?.uid);
    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const orders = userOrderDetail || [];
  const grandTotal = orders.reduce(
    (sum, o) => sum + calculateTotalPrice(o?.cartItems),
    0,
  );

  const countOf = (f) =>
    f.statuses
      ? orders.filter((o) => f.statuses.includes(o?.status)).length
      : orders.length;

  const activeFilter = FILTERS.find((f) => f.key === filter) || FILTERS[0];
  const filtered = activeFilter.statuses
    ? orders.filter((o) => activeFilter.statuses.includes(o?.status))
    : orders;

  const stats = [
    { label: "Tổng số đơn", value: orders.length },
    { label: "Đang xử lý", value: countOf(FILTERS[1]) },
    { label: "Tổng giá trị", value: `${grandTotal.toLocaleString("vi-VN")} vnđ` },
  ];

  return (
    <div>
      <style>{`
          @keyframes orderFadeUp {
            from { opacity: 0; transform: translateY(16px); }
            to   { opacity: 1; transform: translateY(0); }
          }
        `}</style>

      {loading ? (
        <div>
          <Loader></Loader>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {/* header */}
          <div className="flex flex-col gap-2">
            <p className="text-lg font-bold uppercase text-primary">
              Đơn hàng của bạn
            </p>
           
          </div>

          {orders.length <= 0 ? (
            <div className="px-8 py-10 flex items-center justify-center flex-col gap-2">
              <IoSadSharp size={40} className="text-primary" />
              <h1 className="text-xl font-semibold text-primary">Oops!</h1>
              <h1 className="text-lg font-semibold text-primary">
                Không tìm thấy đơn hàng nào.
              </h1>
            </div>
          ) : (
            <>
              {/* tóm tắt: nằm ngang phía trên, không còn cột phải 340px làm chật chỗ */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {stats.map((s, i) => (
                  <div
                    key={s.label}
                    style={{
                      animation: `orderFadeUp 0.45s ease-out ${i * 80}ms both`,
                    }}
                    className={`${cardClass} min-w-0 p-5`}
                  >
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {s.label}
                    </p>
                    <p className="mt-1 truncate text-xl font-extrabold text-primary">
                      {s.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* tab lọc */}
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {FILTERS.map((f) => {
                  const active = f.key === filter;
                  return (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setFilter(f.key)}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold
                        transition-all duration-300 active:scale-95
                        ${
                          active
                            ? "bg-primary text-white shadow-md shadow-primary/30"
                            : "bg-white dark:bg-[#131a2a] text-gray-600 dark:text-gray-200 border border-orange-200 dark:border-white/10 hover:border-primary/60 hover:text-primary"
                        }`}
                    >
                      {f.label}
                      <span
                        className={`rounded-full px-2 text-xs font-bold ${
                          active ? "bg-white/25" : "bg-primary/15 text-primary"
                        }`}
                      >
                        {countOf(f)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div>
                <div
                  className={`hidden md:grid ${COLS} gap-4 px-6 pb-3 text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400`}
                >
                  <span>Ngày</span>
                  <span>Trạng thái</span>
                  <span>Tổng</span>
                  <span className="w-[130px] text-right">Thao tác</span>
                </div>

                {filtered.length === 0 ? (
                  <div
                    className={`${cardClass} px-6 py-10 text-center text-gray-500 dark:text-gray-400`}
                  >
                    Không có đơn hàng nào trong mục này.
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {filtered.map((item, i) => {
                      const st = getStatus(item?.status);
                      return (
                        <div
                          key={item?.id ?? i}
                          style={{
                            animation: `orderFadeUp 0.45s ease-out ${i * 80}ms both`,
                          }}
                          className="group rounded-2xl p-4 sm:p-5
                            bg-white dark:bg-[#131a2a]
                            border border-orange-200 dark:border-white/10
                            shadow-sm hover:shadow-xl hover:shadow-primary/10
                            hover:-translate-y-1 hover:border-primary/60
                            transition-all duration-300"
                        >
                          <div
                            className={`grid grid-cols-1 ${COLS} gap-3 md:gap-4 md:items-center`}
                          >
                            <div className="flex justify-between md:block">
                              <span className="md:hidden font-medium text-gray-500 dark:text-gray-400">
                                Ngày
                              </span>
                              <div className="text-right md:text-left">
                                <p className="font-medium text-gray-600 dark:text-gray-200">
                                  {formatTime(item?.date)}
                                </p>
                                {item?.id && (
                                  <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Mã đơn #{String(item.id).slice(-6).toUpperCase()}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex justify-between items-center md:block">
                              <span className="md:hidden font-medium text-gray-500 dark:text-gray-400">
                                Trạng thái
                              </span>
                              <span
                                className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs md:text-sm font-bold ${st.badge}`}
                              >
                                <span
                                  className={`h-2 w-2 shrink-0 rounded-full ${st.dot} ${
                                    item?.status === "waiting"
                                      ? "animate-pulse"
                                      : ""
                                  }`}
                                />
                                {st.label}
                              </span>
                            </div>

                            <div className="flex justify-between items-center md:block">
                              <span className="md:hidden font-medium text-gray-500 dark:text-gray-400">
                                Tổng
                              </span>
                              <div className="text-right md:text-left">
                                <p className="text-lg font-bold text-primary">
                                  {calculateTotalPrice(
                                    item?.cartItems,
                                  ).toLocaleString("vi-VN")}{" "}
                                  vnđ
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-200 opacity-80">
                                  {item?.cartItems?.length ?? 0} sản phẩm
                                </p>
                              </div>
                            </div>

                            <div className="flex md:justify-end">
                              <NavLink
                                to={`/orderDetail/${item?.id}`}
                                className="w-full md:w-[130px]"
                              >
                                <Button className="w-full">
                                  <span className="flex items-center justify-center gap-2">
                                    Xem Thêm
                                    <FaArrowRight
                                      size={12}
                                      className="transition-transform duration-300 group-hover:translate-x-1"
                                    />
                                  </span>
                                </Button>
                              </NavLink>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default ManagerOrder;
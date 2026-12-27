import { useContext, useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { Tooltip as TooltipAntd } from "antd";
import dayjs from "dayjs";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import {
  LuWallet,
  LuShoppingBag,
  LuUsers,
  LuCalendarCheck,
} from "react-icons/lu";

import { fireDB } from "../../../Firebase/FirebaseConfig";
import DataTable, { RowActions } from "../../../Component/DataTable";
import SelectCustom from "../../../Component/SelectCustom";
import ConfirmModal from "../../../Component/ConfirmModal";
import DatePickerCustom from "../../../Component/DatePickerCustom";
import OrderDetailModal from "./Component/OrderDetailModal";
import myContext from "../../../Context/MyContext";
import ChartTooltip from "./Component/ChartTooltip";
import StatCard from "./Component/StatCard";
import ChartCard from "./Component/ChartCard";
import TopProductsCard from "./Component/TopProductsCard";
import TopCustomersCard from "./Component/TopCustomersCard";

/* ------------------------------------------------------------------ */
/* Cấu hình                                                            */
/* ------------------------------------------------------------------ */

// true  = chỉ tính doanh thu cho đơn "Đã hoàn thành"
// false = tính doanh thu cho mọi đơn
const REVENUE_ONLY_COMPLETED = false;

// màu dùng cho biểu đồ (SVG cần mã màu thật), đổi cho khớp tailwind.config
const COLOR_PRIMARY = "#fb923c";
const COLOR_SECONDARY = "#f97316";

const STATUSES = [
  {
    value: "waiting",
    label: "Đang chờ xử lý",
    badge: "bg-gray-500/10 text-gray-600 dark:text-gray-300",
    dot: "bg-gray-500",
  },
  {
    value: "accepted",
    label: "Chấp nhận",
    badge: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    dot: "bg-indigo-500",
  },
  {
    value: "shipped",
    label: "Bàn giao vận chuyển",
    badge: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    dot: "bg-orange-500",
  },
  {
    value: "in-transit",
    label: "Đang vận chuyển",
    badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    dot: "bg-blue-500",
  },
  {
    value: "delivered",
    label: "Đã hoàn thành",
    badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
];

const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.value, s]));

// đơn cũ lưu trạng thái dạng số 1-5 thì quy đổi sang chuỗi
const LEGACY_STATUS = {
  1: "waiting",
  2: "accepted",
  3: "shipped",
  4: "in-transit",
  5: "delivered",
};
const normalizeStatus = (s) =>
  STATUS_MAP[s] ? s : LEGACY_STATUS[s] || "waiting";

const countsRevenue = (status) =>
  !REVENUE_ONLY_COMPLETED || status === "delivered";

/* ------------------------------------------------------------------ */
/* Hàm tiện ích                                                        */
/* ------------------------------------------------------------------ */

const toDate = (v) => {
  if (!v) return null;
  if (typeof v.toDate === "function") return v.toDate();
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

const toNumber = (v) => Number(String(v ?? 0).replace(/\./g, "")) || 0;

const calcTotal = (cartItems) =>
  (cartItems || []).reduce(
    (sum, item) =>
      sum + toNumber(item?.price) * (Number(item?.quantityOrder) || 0),
    0,
  );

const fmt = (n) => (Number(n) || 0).toLocaleString("vi-VN");

const formatCompact = (n) => {
  const s = (x) => String(+x.toFixed(1)).replace(".", ",");
  if (n >= 1e9) return `${s(n / 1e9)} tỷ`;
  if (n >= 1e6) return `${s(n / 1e6)} tr`;
  if (n >= 1e3) return `${Math.round(n / 1e3)}k`;
  return String(n);
};

/* ------------------------------------------------------------------ */
/* Hook                                                                */
/* ------------------------------------------------------------------ */

// đọc realtime một collection, dùng loading riêng (không đụng loading toàn cục)
function useCollection(name) {
  const [state, setState] = useState({ data: [], loading: true });

  useEffect(() => {
    const unsub = onSnapshot(
      collection(fireDB, name),
      (snap) =>
        setState({
          data: snap.docs.map((d) => ({ id: d.id, ...d.data() })),
          loading: false,
        }),
      (err) => {
        console.error(`Không đọc được "${name}":`, err);
        setState({ data: [], loading: false });
      },
    );
    return unsub;
  }, [name]);

  return state;
}

// theo dõi dark mode để đổi màu trục / lưới của biểu đồ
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

/* ------------------------------------------------------------------ */
/* Trang chính                                                         */
/* ------------------------------------------------------------------ */

export default function Dashboard() {
  const isDark = useIsDark();
  const { data: rawOrders, loading: loadingOrders } = useCollection("order");
  const { data: rawUsers, loading: loadingUsers } = useCollection("users");
  const { updateOrderStatusFunction } = useContext(myContext);

  // ngày đang xem: mọi số liệu trên trang tính lại theo ngày này
  const [selectedDate, setSelectedDate] = useState(() => dayjs());
  // eslint-disable-next-line no-unused-vars
  const [onlySelectedDay, setOnlySelectedDay] = useState(false);

  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);
  const [pendingCompletion, setPendingCompletion] = useState(null);
  const [viewId, setViewId] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);

  const today = dayjs();
  const isToday = selectedDate.isSame(today, "day");
  const isCurrentMonth = selectedDate.isSame(today, "month");
  const monthLabel = isCurrentMonth
    ? "Tháng này"
    : `Tháng ${selectedDate.format("MM/YYYY")}`;
  const year = selectedDate.year();

  // bấm nút năm: giữ nguyên ngày / tháng, không vượt quá hôm nay
  // const handlePickYear = (y) => {
  //   let next = selectedDate.year(y);
  //   if (next.isAfter(dayjs(), "day")) next = dayjs();
  //   setSelectedDate(next);
  // };

  // ngưỡng phân hạng khách hàng, chỉnh theo thực tế của shop
  const VIP_ORDERS = 3; // từ 3 đơn trở lên
  const VIP_SPENT = 500000; // hoặc tổng chi tiêu từ 500.000đ
  const INACTIVE_DAYS = 30; // quá 30 ngày không mua = cần chăm sóc

  const TIERS = {
    vip: { label: "VIP", badge: "bg-primary/15 text-primary" },
    potential: {
      label: "Tiềm năng",
      badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    new: {
      label: "Mới mua",
      badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    none: {
      label: "Chưa mua",
      badge: "bg-gray-500/10 text-gray-600 dark:text-gray-300",
    },
  };
  const TIER_ORDER = ["vip", "potential", "new", "none"];

  const getTier = (orderCount, spent) => {
    if (orderCount >= VIP_ORDERS || spent >= VIP_SPENT) return "vip";
    if (orderCount >= 2) return "potential";
    if (orderCount === 1) return "new";
    return "none";
  };

  // imagesProduct lưu dạng chuỗi JSON
  const getFirstImage = (item) => {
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

  /* ---------- làm phẳng dữ liệu ---------- */
  const orders = useMemo(
    () =>
      rawOrders
        .map((o) => {
          const date = toDate(o.time) || toDate(o.date);
          const name = o.addressInfo?.name || o.email || "Khách";
          return {
            id: o.id,
            raw: o, // dữ liệu gốc để hiển thị chi tiết
            userid: o.userid,
            code: `#${o.id.slice(0, 8)}`,
            customerName: name,
            email: o.email || "",
            phone: o.addressInfo?.mobileNumber || "",
            date,
            ts: date ? date.getTime() : 0,
            dateOnly: date ? date.toLocaleDateString("vi-VN") : "—",
            timeOnly: date
              ? date.toLocaleTimeString("vi-VN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "",
            itemCount: o.cartItems?.length || 0,
            total: calcTotal(o.cartItems),
            status: normalizeStatus(o.status),
          };
        })
        .sort((a, b) => b.ts - a.ts),
    [rawOrders],
  );

  // lấy từ danh sách realtime nên đổi trạng thái thì modal cũng cập nhật theo
  const viewOrder = useMemo(
    () => orders.find((o) => o.id === viewId) || null,
    [orders, viewId],
  );

  const customers = useMemo(() => {
    const nowMs = Date.now();
    return rawUsers
      .filter((u) => u.role !== "admin")
      .map((u) => {
        const createdAt = toDate(u.createdAt);
        const mine = orders.filter(
          (o) =>
            o.userid === u.id ||
            (o.email &&
              u.email &&
              o.email.toLowerCase() === u.email.toLowerCase()),
        );
        const orderCount = mine.length;
        const spent = mine.reduce(
          (s, o) => s + (countsRevenue(o.status) ? o.total : 0),
          0,
        );
        const lastOrderTs = mine.reduce((m, o) => Math.max(m, o.ts), 0);

        return {
          id: u.id,
          email: u.email || "",
          createdAt,
          createdTs: createdAt ? createdAt.getTime() : 0,
          createdText: createdAt ? createdAt.toLocaleDateString("vi-VN") : "—",
          orderCount,
          spent,
          lastOrderTs,
          lastOrderText: lastOrderTs
            ? new Date(lastOrderTs).toLocaleDateString("vi-VN")
            : "—",
          daysSince: lastOrderTs
            ? Math.floor((nowMs - lastOrderTs) / 86400000)
            : null,
          tier: getTier(orderCount, spent),
        };
      })
      .sort((a, b) => b.createdTs - a.createdTs);
  }, [rawUsers, orders]);

  /* ---------- 4 thẻ thống kê (theo ngày đã chọn) ---------- */
  const stats = useMemo(() => {
    const now = selectedDate.toDate();
    const sameDay = (d) => d && d.toDateString() === now.toDateString();
    const sameMonth = (d) =>
      d &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();

    let revenue = 0;
    let revenueMonth = 0;
    let todayOrders = 0;
    let todayRevenue = 0;
    let pending = 0;

    orders.forEach((o) => {
      const counts = countsRevenue(o.status);
      if (counts) {
        revenue += o.total;
        if (sameMonth(o.date)) revenueMonth += o.total;
      }
      if (sameDay(o.date)) {
        todayOrders += 1;
        if (counts) todayRevenue += o.total;
      }
      if (o.status === "waiting") pending += 1;
    });

    return {
      revenue,
      revenueMonth,
      todayOrders,
      todayRevenue,
      pending,
      newCustomers: customers.filter((c) => sameMonth(c.createdAt)).length,
    };
  }, [orders, customers, selectedDate]);

  const monthly = useMemo(() => {
    const arr = Array.from({ length: 12 }, (_, i) => ({
      short: `T${i + 1}`,
      label: `Tháng ${i + 1}/${year}`,
      isSelected: i === selectedDate.month(),
      revenue: 0,
      orders: 0,
    }));
    orders.forEach((o) => {
      if (o.date && o.date.getFullYear() === year) {
        const m = o.date.getMonth();
        arr[m].orders += 1;
        if (countsRevenue(o.status)) arr[m].revenue += o.total;
      }
    });
    return arr;
  }, [orders, year, selectedDate]);

  const [salesRange, setSalesRange] = useState("month"); // month | year | all
  const [salesMonth, setSalesMonth] = useState(() => dayjs());

  // chọn ngày ở đầu trang thì khối này cũng nhảy theo
  useEffect(() => {
    setSalesMonth(selectedDate);
  }, [selectedDate]);

  const salesRanges = [
    { value: "month", label: "Theo tháng" },
    { value: "year", label: "Theo năm" },
    { value: "all", label: "Tất cả" },
  ];

  const topProducts = useMemo(() => {
    const inRange = (d) => {
      if (salesRange === "all") return true;
      if (!d) return false;
      if (d.getFullYear() !== salesMonth.year()) return false;
      return salesRange === "year" || d.getMonth() === salesMonth.month();
    };

    const map = new Map();
    orders.forEach((o) => {
      if (!inRange(o.date) || !countsRevenue(o.status)) return;
      (o.raw.cartItems || []).forEach((item) => {
        const key = item?.id || item?.name;
        if (!key) return;
        const qty = Number(item.quantityOrder) || 0;
        const row = map.get(key) || {
          key,
          id: item.id,
          name: item.name,
          category: item.category,
          image: getFirstImage(item),
          qty: 0,
          revenue: 0,
          orders: 0,
        };
        row.qty += qty;
        row.revenue += toNumber(item.price) * qty;
        row.orders += 1;
        map.set(key, row);
      });
    });

    return [...map.values()]
      .sort((a, b) => b.qty - a.qty || b.revenue - a.revenue)
      .slice(0, 5);
  }, [orders, salesRange, salesMonth]);

  const yearRevenue = monthly.reduce((s, m) => s + m.revenue, 0);
  const yearOrders = monthly.reduce((s, m) => s + m.orders, 0);

  const axisColor = isDark ? "#9ca3af" : "#6b7280";
  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const axisTick = { fill: axisColor, fontSize: 12 };

  /* ---------- bảng đơn hàng ---------- */
  const dayOrders = useMemo(
    () =>
      orders.filter((o) => o.date && dayjs(o.date).isSame(selectedDate, "day")),
    [orders, selectedDate],
  );

  const baseOrders = onlySelectedDay ? dayOrders : orders;

  const statusCounts = useMemo(() => {
    const c = { all: baseOrders.length };
    STATUSES.forEach(
      (s) =>
        (c[s.value] = baseOrders.filter((o) => o.status === s.value).length),
    );
    return c;
  }, [baseOrders]);

  const filteredOrders =
    statusFilter === "all"
      ? baseOrders
      : baseOrders.filter((o) => o.status === statusFilter);

  // gọi hàm trong context, tự quản lý spinner theo từng dòng
  const updateOrderStatus = async (order, value) => {
    if (value === order.status || order.status === "delivered") {
      return false;
    }
    try {
      setUpdatingId(order.id);
      return await updateOrderStatusFunction(order.id, value);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleChangeStatus = async (order, value) => {
    if (order.status === "delivered" || value === order.status) return;

    // chuyển sang "Đã hoàn thành" thì hỏi xác nhận trước
    if (value === "delivered") {
      setPendingCompletion(order);
      return;
    }

    await updateOrderStatus(order, value);
  };

  // xác nhận hoàn thành đơn hàng
  const handleConfirmCompletion = async () => {
    if (!pendingCompletion) return;

    const success = await updateOrderStatus(pendingCompletion, "delivered");

    if (success) {
      setPendingCompletion(null);
    }
  };

  const orderColumns = [
    {
      title: "Mã đơn",
      dataIndex: "code",
      width: "12%",
      sortable: true,
      render: (code, r) => (
        <span
          title={r.id}
          className="inline-block rounded-md bg-primary/10 px-2 py-1 font-mono text-xs text-primary"
        >
          {code}
        </span>
      ),
    },
    {
      title: "Khách hàng",
      dataIndex: "customerName",
      sortable: true,
      render: (name, r) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-gray-700 dark:text-gray-100">
            {name}
          </p>
          <p className="truncate text-xs opacity-70">{r.email}</p>
        </div>
      ),
    },
    {
      title: "Ngày đặt",
      dataIndex: "dateOnly",
      hideOnMobile: true,
      sorter: (a, b) => a.ts - b.ts,
      render: (_, r) => (
        <div>
          <p>{r.dateOnly}</p>
          <p className="text-xs opacity-70">{r.timeOnly}</p>
        </div>
      ),
    },
    {
      title: "Sản phẩm",
      dataIndex: "itemCount",
      align: "center",
      hideOnMobile: true,
      sortable: true,
      render: (n) => `${n} sản phẩm`,
    },
    {
      title: "Tổng tiền",
      dataIndex: "total",
      align: "right",
      sortable: true,
      render: (v) => (
        <span className="font-bold text-primary">{fmt(v)} vnđ</span>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      align: "center",
      sorter: (a, b) =>
        STATUSES.findIndex((s) => s.value === a.status) -
        STATUSES.findIndex((s) => s.value === b.status),
      render: (status, r) => (
        <TooltipAntd
          title={
            status === "delivered"
              ? "Đơn hàng đã hoàn thành, không thể thay đổi!"
              : ""
          }
          placement="top"
        >
          <span className="inline-block">
            <SelectCustom
              variant="badge"
              options={STATUSES}
              value={status}
              loading={updatingId === r.id}
              disabled={status === "delivered"}
              menuTitle={
                status === "delivered"
                  ? "Đơn hàng đã hoàn thành"
                  : "Đổi trạng thái"
              }
              onChange={(v) => handleChangeStatus(r, v)}
            />
          </span>
        </TooltipAntd>
      ),
    },
    {
      title: "Hành động",
      key: "action",
      width: 150,
      align: "center",
      render: (_, r) => (
        <RowActions
          onView={() => {
            setViewId(r.id);
            setViewOpen(true);
          }}
          // sau này: onEdit={() => ...} onDelete={() => ...}
        />
      ),
    },
  ];

  const customerColumns = [
    {
      title: "Khách hàng",
      dataIndex: "email",
      width: "38%",
      sortable: true,
      render: (email) => (
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-sm font-bold uppercase text-white shadow-md shadow-primary/30">
            {email?.charAt(0) || "U"}
          </span>
          <span className="truncate font-semibold text-gray-700 dark:text-gray-100">
            {email}
          </span>
        </div>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdText",
      hideOnMobile: true,
      sorter: (a, b) => a.createdTs - b.createdTs,
    },
    {
      title: "Số đơn",
      dataIndex: "orderCount",
      align: "center",
      sortable: true,
      render: (n) => (
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
          {n}
        </span>
      ),
    },
    {
      title: "Phân hạng",
      dataIndex: "tier",
      align: "center",
      hideOnMobile: true,
      sorter: (a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier),
      render: (t) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${TIERS[t].badge}`}
        >
          {TIERS[t].label}
        </span>
      ),
    },
    {
      title: "Mua gần nhất",
      dataIndex: "lastOrderText",
      hideOnMobile: true,
      sorter: (a, b) => a.lastOrderTs - b.lastOrderTs,
    },
    {
      title: "Đã chi tiêu",
      dataIndex: "spent",
      align: "right",
      sortable: true,
      render: (v) => <span className="font-semibold">{fmt(v)} vnđ</span>,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <style>{`
        @keyframes dashFadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          [style*="dashFadeUp"] { animation: none !important; }
        }
        .recharts-wrapper:focus,
.recharts-wrapper:focus-visible,
.recharts-surface:focus,
.recharts-surface:focus-visible,
.recharts-sector:focus,
.recharts-sector:focus-visible {
  outline: none !important;
}
      `}</style>

      {/* tiêu đề + chọn ngày */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">
            Tổng quan
          </p>
          <h2 className="text-2xl font-extrabold text-gray-600 dark:text-gray-100">
            Tình hình cửa hàng
          </h2>
        </div>

        <DatePickerCustom value={selectedDate} onChange={setSelectedDate} />
      </div>

      {/* 4 thẻ thống kê */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          highlight
          Icon={LuWallet}
          label="Doanh thu"
          value={stats.revenue}
          suffix="vnđ"
          loading={loadingOrders}
          sub={`${monthLabel}: ${fmt(stats.revenueMonth)} vnđ`}
          delay={0}
        />
        <StatCard
          Icon={LuShoppingBag}
          label="Tổng đơn hàng"
          value={orders.length}
          loading={loadingOrders}
          sub={`${stats.pending} đơn đang chờ xử lý`}
          delay={80}
        />
        <StatCard
          Icon={LuUsers}
          label="Khách hàng"
          value={customers.length}
          loading={loadingUsers}
          sub={`${stats.newCustomers} khách mới trong ${monthLabel.toLowerCase()}`}
          delay={160}
        />
        <StatCard
          Icon={LuCalendarCheck}
          label={
            isToday
              ? "Đơn hàng hôm nay"
              : `Đơn hàng ngày ${selectedDate.format("DD/MM/YYYY")}`
          }
          value={stats.todayOrders}
          loading={loadingOrders}
          sub={`${isToday ? "Doanh thu hôm nay" : "Doanh thu ngày này"}: ${fmt(stats.todayRevenue)} vnđ`}
          delay={240}
        />
      </div>

      {/* chọn năm */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-gray-600 dark:text-gray-100">
          Thống kê theo tháng
        </h3>
        {/* <div className="flex flex-wrap gap-2">
          {years.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => handlePickYear(y)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-all duration-300 active:scale-95 ${
                y === year
                  ? "bg-gradient-to-r from-primary to-secondary text-white shadow-md shadow-primary/40"
                  : "border border-orange-200 bg-white text-gray-600 hover:-translate-y-0.5 hover:border-primary hover:text-primary dark:border-white/10 dark:bg-[#131a2a] dark:text-gray-200"
              }`}
            >
              {y}
            </button>
          ))}
        </div> */}
      </div>

      {/* 2 biểu đồ */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard
          title="Doanh thu theo tháng"
          value={`${fmt(yearRevenue)} vnđ`}
          empty={!loadingOrders && yearRevenue === 0}
          emptyText={`Chưa có doanh thu trong năm ${year}`}
          delay={0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={monthly}
              margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="dashRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLOR_PRIMARY} stopOpacity={1} />
                  <stop
                    offset="100%"
                    stopColor={COLOR_SECONDARY}
                    stopOpacity={0.55}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={gridColor}
              />
              <XAxis
                dataKey="short"
                tickLine={false}
                axisLine={false}
                tick={axisTick}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={axisTick}
                width={52}
                tickFormatter={formatCompact}
              />
              <Tooltip
                cursor={{
                  fill: isDark
                    ? "rgba(255,255,255,0.05)"
                    : "rgba(251,146,60,0.08)",
                }}
                content={<ChartTooltip money />}
              />
              <Bar
                dataKey="revenue"
                fill="url(#dashRevGrad)"
                radius={[8, 8, 0, 0]}
                maxBarSize={34}
                animationDuration={900}
              >
                {/* tháng đang chọn đậm hơn các tháng còn lại */}
                {monthly.map((m) => (
                  <Cell key={m.short} fillOpacity={m.isSelected ? 1 : 0.5} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Số lượng đơn hàng theo tháng"
          value={`${yearOrders} đơn`}
          empty={!loadingOrders && yearOrders === 0}
          emptyText={`Chưa có đơn hàng trong năm ${year}`}
          delay={100}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={monthly}
              margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="dashOrdGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={COLOR_PRIMARY}
                    stopOpacity={0.45}
                  />
                  <stop
                    offset="100%"
                    stopColor={COLOR_PRIMARY}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={gridColor}
              />
              <XAxis
                dataKey="short"
                tickLine={false}
                axisLine={false}
                tick={axisTick}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={axisTick}
                width={32}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ stroke: COLOR_PRIMARY, strokeOpacity: 0.4 }}
                content={<ChartTooltip />}
              />
              {/* đường kẻ đánh dấu tháng đang chọn */}
              <ReferenceLine
                x={`T${selectedDate.month() + 1}`}
                stroke={COLOR_PRIMARY}
                strokeDasharray="4 4"
                strokeOpacity={0.7}
              />
              <Area
                type="monotone"
                dataKey="orders"
                stroke={COLOR_PRIMARY}
                strokeWidth={3}
                fill="url(#dashOrdGrad)"
                dot={{ r: 3, fill: COLOR_PRIMARY, strokeWidth: 0 }}
                activeDot={{ r: 6 }}
                animationDuration={900}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* sản phẩm bán chạy + khách hàng tiềm năng */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <TopProductsCard
          products={topProducts}
          loading={loadingOrders}
          ranges={salesRanges}
          range={salesRange}
          onRangeChange={setSalesRange}
          monthValue={salesMonth}
          onMonthChange={setSalesMonth}
          delay={0}
        />
        <TopCustomersCard
          customers={customers}
          tiers={TIERS}
          inactiveDays={INACTIVE_DAYS}
          loading={loadingUsers || loadingOrders}
          delay={100}
        />
      </div>

      {/* bảng khách hàng */}
      <section>
        <DataTable
          columns={customerColumns}
          data={customers}
          rowKey="id"
          loading={loadingUsers}
          title="Quản Lý Khách Hàng"
          searchable
          searchPlaceholder="Tìm theo email..."
          searchKeys={["email"]}
          pagination={{ pageSize: 5 }}
          emptyText="Chưa có khách hàng nào"
        />
      </section>

      {/* bảng đơn hàng */}
      <section className="flex flex-col gap-3 mt-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {/* chip lọc theo ngày đã chọn */}
          {/* <button
            type="button"
            aria-pressed={onlySelectedDay}
            onClick={() => setOnlySelectedDay((v) => !v)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 active:scale-95 ${
              onlySelectedDay
                ? "bg-gradient-to-r from-primary to-secondary text-white shadow-md shadow-primary/40"
                : "border border-dashed border-primary/60 bg-white text-primary hover:-translate-y-0.5 hover:bg-primary/10 dark:bg-[#131a2a]"
            }`}
          >
            <LuCalendarCheck />
            Chỉ ngày {selectedDate.format("DD/MM/YYYY")}
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                onlySelectedDay
                  ? "bg-white/25 text-white"
                  : "bg-primary/10 text-primary"
              }`}
            >
              {dayOrders.length}
            </span>
          </button> */}

          {/* chip lọc theo trạng thái */}
          {[{ value: "all", label: "Tất cả" }, ...STATUSES].map((s) => {
            const active = statusFilter === s.value;
            return (
              <button
                key={s.value}
                type="button"
                onClick={() => setStatusFilter(s.value)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 active:scale-95 ${
                  active
                    ? "bg-gradient-to-r from-primary to-secondary text-white shadow-md shadow-primary/40"
                    : "border border-orange-200 bg-white text-gray-600 hover:-translate-y-0.5 hover:border-primary hover:text-primary dark:border-white/10 dark:bg-[#131a2a] dark:text-gray-200"
                }`}
              >
                {s.label}
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                    active
                      ? "bg-white/25 text-white"
                      : "bg-primary/10 text-primary"
                  }`}
                >
                  {statusCounts[s.value] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <DataTable
          key={`${statusFilter}-${onlySelectedDay}`}
          columns={orderColumns}
          data={filteredOrders}
          rowKey="id"
          loading={loadingOrders}
          title="Quản Lý Đơn Hàng"
          searchable
          searchPlaceholder="Tìm theo mã đơn, tên, email, số điện thoại..."
          searchKeys={["id", "code", "customerName", "email", "phone"]}
          pagination={{ pageSize: 5 }}
          rowHeight={76}
          emptyText={
            onlySelectedDay
              ? "Không có đơn hàng nào trong ngày này"
              : "Chưa có đơn hàng nào"
          }
          minWidth={980}
        />
      </section>

      <ConfirmModal
        isOpen={!!pendingCompletion}
        type="success"
        title="Xác nhận hoàn thành đơn hàng?"
        message={
          pendingCompletion
            ? `Bạn có chắc chắn muốn xác nhận đơn hàng ${pendingCompletion.code} đã hoàn thành? Sau khi xác nhận, bạn sẽ không thể thay đổi trạng thái đơn hàng này nữa.`
            : ""
        }
        confirmText="Xác nhận hoàn thành"
        cancelText="Hủy"
        loading={updatingId === pendingCompletion?.id}
        onConfirm={handleConfirmCompletion}
        onCancel={() => {
          if (!updatingId) setPendingCompletion(null);
        }}
      />

      <OrderDetailModal
        open={viewOpen}
        order={viewOrder}
        statusInfo={viewOrder ? STATUS_MAP[viewOrder.status] : null}
        onClose={() => setViewOpen(false)}
      />
    </div>
  );
}

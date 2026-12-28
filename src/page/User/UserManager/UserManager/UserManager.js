import { useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { HiClipboardDocumentList } from "react-icons/hi2";
import { IoMdLogOut } from "react-icons/io";
import { RiAccountCircleLine } from "react-icons/ri";
import { FaArrowRight, FaShieldAlt } from "react-icons/fa";
import myContext from "../../../../Context/MyContext";
import { signOut } from "firebase/auth";
import { auth } from "../../../../Firebase/FirebaseConfig";



const cardClass =
  "rounded-2xl bg-white dark:bg-[#131a2a] border border-orange-200 dark:border-white/10 shadow-sm";

function UserManager() {
  const { userOrderDetail } = useContext(myContext);
  const inforUser = JSON.parse(localStorage.getItem("user") || "null");
    const navigate = useNavigate();
  

  const orders = userOrderDetail || [];
  const processingCount = orders.filter((o) => o?.status === "waiting").length;
  const deliveredCount = orders.filter((o) => o?.status === "delivered").length;

  const stats = [
    { label: "Tổng số đơn", value: orders.length },
    { label: "Đang xử lý", value: processingCount },
    { label: "Đã giao hàng", value: deliveredCount },
  ];

  const actions = [
    {
      to: "/system-account/profile",
      Icon: RiAccountCircleLine,
      title: "Tài Khoản",
      desc: "Xem và cập nhật thông tin, đổi mật khẩu.",
    },
    {
      to: "/system-account/manager-order",
      Icon: HiClipboardDocumentList,
      title: "Đơn Hàng",
      desc: "Theo dõi trạng thái các đơn đã đặt.",
    },
  ];

    const handleLogout = async () => {
      try {
        await signOut(auth);
        localStorage.removeItem("user");
        navigate("/login");
      } catch (error) {
        console.error("Lỗi đăng xuất:", error);
      }
    };
  return (
    <div className="flex flex-col gap-6">
      <style>{`
        @keyframes umFadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* lời chào */}
      <div
        style={{ animation: "umFadeUp 0.45s ease-out both" }}
        className={`${cardClass} relative overflow-hidden p-5 sm:p-6`}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-primary/25 via-primary/10 to-transparent" />
        <div className="relative flex items-center gap-4 sm:gap-5">
          <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-white text-2xl sm:text-3xl font-bold uppercase shadow-lg shadow-primary/30 ring-4 ring-white dark:ring-[#131a2a]">
            {inforUser?.email?.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-sm text-gray-500 dark:text-gray-400">Xin chào</p>
            <h3 className="truncate text-lg sm:text-xl font-bold text-gray-600 dark:text-gray-100">
              {inforUser?.email}
            </h3>
            <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary">
              <FaShieldAlt size={10} />
              Tài khoản người dùng
            </span>
          </div>
        </div>
        <p className="relative mt-4 text-sm italic text-gray-600 dark:text-gray-200 opacity-80">
          Từ trang quản lý tài khoản bạn có thể xem đơn hàng, sửa mật khẩu và
          thông tin tài khoản của mình.
        </p>
      </div>

      {/* thống kê nhanh */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((s, i) => (
          <div
            key={s.label}
            style={{ animation: `umFadeUp 0.45s ease-out ${100 + i * 80}ms both` }}
            className={`${cardClass} p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/60`}
          >
            <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
            <p className="mt-1 text-3xl font-extrabold text-primary">{s.value}</p>
          </div>
        ))}
      </div>

      {/* lối tắt */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {actions.map(({ to, Icon, title, desc }, i) => (
          <NavLink
            key={to}
            to={to}
            style={{ animation: `umFadeUp 0.45s ease-out ${340 + i * 80}ms both` }}
            className={`group ${cardClass} flex items-center gap-4 p-5
              transition-all duration-300 hover:-translate-y-1 hover:border-primary/60
              hover:shadow-xl hover:shadow-primary/10 active:scale-95`}
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-2xl text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
              <Icon />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold text-gray-600 dark:text-gray-100">
                {title}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
            </div>
            <FaArrowRight
              size={14}
              className="shrink-0 text-gray-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary"
            />
          </NavLink>
        ))}

        <button
          type="button"
          onClick={handleLogout}
          style={{ animation: "umFadeUp 0.45s ease-out 500ms both" }}
          className={`group ${cardClass} flex items-center gap-4 p-5 text-left
            transition-all duration-300 hover:-translate-y-1 hover:border-red-500/60
            hover:shadow-xl hover:shadow-red-500/10 active:scale-95 md:col-span-2`}
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-2xl text-red-500 transition-colors duration-300 group-hover:bg-red-500 group-hover:text-white">
            <IoMdLogOut />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold text-gray-600 dark:text-gray-100">
              Đăng Xuất
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Thoát khỏi tài khoản trên thiết bị này.
            </p>
          </div>
        </button>
      </div>
    </div>
  );
}

export default UserManager;
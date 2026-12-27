import { Fragment, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LuLayoutDashboard,
  LuChevronsLeft,
  LuChevronsRight,
  LuExternalLink,
} from "react-icons/lu";
import { IoMenu, IoClose } from "react-icons/io5";
import { MdOutlineCategory } from "react-icons/md";
import { TiTags } from "react-icons/ti";
import { FaRegNewspaper } from "react-icons/fa";

import AdminAvatar from "../../Component/Admin/AdminAvatar/AdminAvatar";
import DarkMode from "../../Component/DarkMode/DarkMode";
import Lotus from "../../assest/website/lotus.png";

const MENU = [
  { to: "/admin/dashboard", label: "Trang Tổng Hợp", Icon: LuLayoutDashboard },
  {
    to: "/admin/category-mng",
    label: "Quản Lý Danh Mục",
    Icon: MdOutlineCategory,
  },
  { to: "/admin/product-mng", label: "Quản Lý Sản Phẩm", Icon: TiTags },
  { to: "/admin/post-mng", label: "Quản Lý Bài Viết", Icon: FaRegNewspaper },
];

function Brand({ collapsed }) {
  return (
    <div className="flex items-center gap-3 px-5 py-5">
      <img
        src={Lotus}
        alt="Logo"
        className="h-10 w-10 shrink-0 rounded-full object-cover"
      />
      <div
        className={`min-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 ${
          collapsed ? "max-w-0 opacity-0" : "max-w-[180px] opacity-100"
        }`}
      >
        <p className="text-lg font-semibold italic leading-tight text-gray-500 dark:text-orange-200">
          ShopTamLinh
        </p>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Trang Quản Lý
        </p>
      </div>
    </div>
  );
}

function SidebarNav({ collapsed, onNavigate }) {
  return (
    <nav className="flex flex-col gap-1.5 px-3">
      {MENU.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          title={collapsed ? label : undefined}
          className={({ isActive }) =>
            `group relative flex items-center gap-3 rounded-xl px-3 py-3 text-base font-semibold
             transition-all duration-300
             before:content-[''] before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2
             before:w-[3px] before:rounded-full before:bg-primary before:transition-all before:duration-300
             ${collapsed ? "justify-center" : ""}
             ${
               isActive
                 ? "bg-primary/10 text-primary shadow-md shadow-primary/10 before:h-6"
                 : "text-gray-600 dark:text-gray-200 before:h-0 hover:before:h-4 hover:bg-orange-50 hover:text-primary dark:hover:bg-white/5"
             }`
          }
        >
          <Icon className="shrink-0 text-xl transition-transform duration-300 group-hover:scale-110" />
          <span
            className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${
              collapsed ? "max-w-0 opacity-0" : "max-w-[200px] opacity-100"
            }`}
          >
            {label}
          </span>
        </NavLink>
      ))}
    </nav>
  );
}

function AdminTemplate({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { pathname } = useLocation();

  const showModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const current = MENU.find((m) => pathname.startsWith(m.to));

  return (
    <Fragment>
      <div className="flex min-h-screen bg-gray-100 text-gray-600 dark:bg-[#0b0f1a] dark:text-gray-200">
        {/* sidebar desktop */}
        <aside
          className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-orange-200 bg-white
            transition-[width] duration-300 dark:border-white/10 dark:bg-[#131a2a] md:flex
            ${collapsed ? "w-[84px]" : "w-[272px]"}`}
        >
          <Brand collapsed={collapsed} />
          <div className="mx-4 border-t border-orange-200 dark:border-white/10" />
          <div className="flex-1 overflow-y-auto py-4">
            <SidebarNav collapsed={collapsed} />
          </div>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
            className="m-3 flex items-center justify-center gap-2 rounded-xl border border-orange-200 py-2.5
              text-sm font-semibold text-gray-600 transition-all duration-300 hover:border-primary hover:text-primary
              active:scale-95 dark:border-white/10 dark:text-gray-200"
          >
            {collapsed ? (
              <LuChevronsRight className="text-lg" />
            ) : (
              <LuChevronsLeft className="text-lg" />
            )}
            {!collapsed && "Thu gọn"}
          </button>
        </aside>

        {/* khu vực chính */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header
            className="sticky top-0 z-30 border-b border-orange-200 bg-white/90
    px-3 py-2 backdrop-blur dark:border-white/10
    dark:bg-[#131a2a]/90 sm:px-6 md:h-16 md:py-0"
          >
            {/* Mobile */}
            <div className="flex flex-col gap-2 md:hidden">
              {/* Hàng 1: Menu + tên trang */}
              <div className="flex justify-between min-w-0  gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={showModal}
                    aria-label="Mở menu"
                    className="flex h-10 w-10 shrink-0 items-center justify-center
          rounded-full text-2xl text-gray-600 transition-all
          hover:bg-primary/10 hover:text-primary active:scale-90
          dark:text-gray-200"
                  >
                    <IoMenu />
                  </button>

                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
                      Quản trị
                    </p>
                    <h1 className="truncate text-sm font-bold text-gray-600 dark:text-gray-100">
                      {current?.label || "Trang Quản Lý"}
                    </h1>
                  </div>
                </div>
                <AdminAvatar />
              </div>

              {/* Hàng 2: Các chức năng */}
              <div className="flex items-center justify-start gap-3 border-t border-orange-100 pt-2 dark:border-white/10">
                <NavLink
                  to="/"
                  className="flex items-center gap-2 rounded-full bg-primary/10
          px-3 py-2 text-xs font-semibold text-primary
          transition-all hover:bg-primary hover:text-white"
                >
                  <LuExternalLink className="text-base" />
                  Xem cửa hàng
                </NavLink>

                <DarkMode />
              </div>
            </div>

            {/* Desktop */}
            <div className="hidden h-16 items-center justify-between gap-3 md:flex">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-primary">
                  Quản trị
                </p>
                <h1 className="truncate text-lg font-bold text-gray-600 dark:text-gray-100">
                  {current?.label || "Trang Quản Lý"}
                </h1>
              </div>

              <div className="flex shrink-0 items-center gap-3 sm:gap-4">
                <NavLink
                  to="/"
                  title="Xem cửa hàng"
                  className="flex items-center gap-2 rounded-full bg-primary/10
          px-4 py-2 text-sm font-semibold text-primary
          transition-all duration-300 hover:-translate-y-0.5
          hover:bg-primary hover:text-white hover:shadow-md
          hover:shadow-primary/30 active:scale-95"
                >
                  <LuExternalLink />
                  Xem cửa hàng
                </NavLink>

                <DarkMode />
                <AdminAvatar />
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
        </div>

        {/* drawer mobile */}
        <div
          onClick={closeModal}
          className={`fixed inset-0 z-50 bg-black/60 transition-opacity duration-300 md:hidden ${
            isModalOpen ? "visible opacity-100" : "invisible opacity-0"
          }`}
        />
        <div
          className={`fixed inset-y-0 left-0 z-[60] flex w-[280px] flex-col bg-white shadow-2xl
            transition-transform duration-300 ease-out dark:bg-[#131a2a] md:hidden ${
              isModalOpen ? "translate-x-0" : "-translate-x-full"
            }`}
        >
          <div className="flex items-center justify-between pr-3">
            <Brand collapsed={false} />
            <button
              type="button"
              onClick={closeModal}
              aria-label="Đóng menu"
              className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-gray-600
                transition-all duration-300 hover:bg-red-500/10 hover:text-red-500 dark:text-gray-200"
            >
              <IoClose />
            </button>
          </div>
          <div className="mx-4 border-t border-orange-200 dark:border-white/10" />
          <div className="flex-1 overflow-y-auto py-4">
            <SidebarNav collapsed={false} onNavigate={closeModal} />
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default AdminTemplate;

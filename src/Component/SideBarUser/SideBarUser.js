import { NavLink } from "react-router-dom";
import { useContext, useEffect } from "react";
import { FaSignOutAlt } from "react-icons/fa";

import { dataSideBarUser } from "../../utils/data/dataSideBarUser";
import myContext from "../../Context/MyContext";
import { Tooltip } from "antd";

function SideBarUser() {
  const { getOrderByUserDetailFunction, userOrderDetail } =
    useContext(myContext);
  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    const unsubscribe = getOrderByUserDetailFunction(user?.uid);
    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const orderCount = userOrderDetail?.length ?? 0;

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <aside
      className="lg:sticky lg:top-4 self-start rounded-2xl p-3 lg:p-4
        bg-white dark:bg-[#131a2a]
        border border-orange-200 dark:border-white/10 shadow-sm"
    >
      {/* thông tin người dùng */}
      <div
        className="flex items-center gap-3 px-2 pb-4 mb-3
          border-b border-orange-200 dark:border-white/10"
      >
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full
            bg-gradient-to-br from-primary to-secondary text-white text-lg font-bold uppercase
            shadow-lg shadow-primary/30"
        >
          {user?.email?.charAt(0)}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-gray-500 dark:text-gray-400">Xin chào</p>
        <Tooltip title={user?.email} placement="top">
          <p className="truncate text-sm font-semibold">{user?.email}</p>
        </Tooltip>
        </div>
      </div>

      {/* mobile: cuộn ngang, desktop: xếp dọc */}
      <nav className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible p-1 scrollbar-hide">
        {dataSideBarUser.map((menu) => {
          const Icon = menu?.icon; // không bắt buộc: thêm `icon` vào dataSideBarUser nếu muốn
          return (
            <NavLink
              to={menu?.path}
              id={menu?.id}
              key={menu?.id}
              className={({ isActive }) =>
                `group relative flex items-center justify-between gap-3 whitespace-nowrap
               rounded-xl px-4 py-2.5 text-base font-semibold cursor-pointer
               transition-all duration-300 ease-out
               before:content-[''] before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2
               before:w-[3px] before:rounded-full before:bg-primary before:transition-all before:duration-300
               hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20
               ${
                 isActive
                   ? "bg-primary/10 text-primary shadow-md shadow-primary/20 before:h-6"
                   : "text-gray-600 dark:text-gray-200 before:h-0 hover:before:h-4 hover:text-primary hover:bg-orange-50 dark:hover:bg-white/5"
               }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3 transition-transform duration-300 group-hover:translate-x-1">
                    {Icon && <Icon className="text-lg" />}
                    {menu.name}
                  </span>

                  {menu.name === "Quản Lý Đơn Hàng" && (
                    <span
                      className={`flex h-6 min-w-[24px] items-center justify-center rounded-full px-2
                      text-xs font-bold transition-all duration-300 group-hover:scale-110
                      ${
                        isActive
                          ? "bg-primary text-white shadow-md shadow-primary/40"
                          : "bg-primary/15 text-primary group-hover:bg-primary group-hover:text-white"
                      }`}
                    >
                      {orderCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

    
    </aside>
  );
}

export default SideBarUser;
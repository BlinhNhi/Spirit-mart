import { useContext, useEffect, useRef, useState } from "react";
import { RiAdminFill } from "react-icons/ri";
import { FaChevronDown, FaSignOutAlt, FaShieldAlt } from "react-icons/fa";
import myContext from "../../../Context/MyContext";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../../Firebase/FirebaseConfig";

export default function AdminAvatar() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const navigate = useNavigate();

  const { authUser, role } = useContext(myContext);
  const userLogin = {
    role: role,
    name: authUser?.email,
    email: authUser?.email,
  };

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target))
        setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem("user");
      navigate("/login");
    } catch (error) {
      console.error("Lỗi đăng xuất:", error);
    }
  };

  const avatar = (size) => (
    <div
      className={`${size} flex shrink-0 items-center justify-center rounded-full
        bg-gradient-to-br from-primary to-secondary text-white
        shadow-md shadow-primary/30`}
    >
      <RiAdminFill className="h-1/2 w-1/2" />
    </div>
  );

  return (
    <div ref={wrapRef} className="relative">
      {/* nút mở menu */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`group flex items-center gap-3 rounded-full border py-1.5 pl-1.5 pr-1.5 lg:pr-4
          transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20
          active:scale-95
          ${
            open
              ? "border-primary bg-primary/10"
              : "border-orange-200 dark:border-white/10 hover:border-primary/60"
          }`}
      >
        {avatar("h-9 w-9")}

        <div className="hidden min-w-0 flex-col items-start lg:flex">
          <span className="max-w-[120px] truncate text-sm font-bold leading-tight text-gray-600 dark:text-gray-100">
            {userLogin.name}
          </span>
          <span className="text-xs leading-tight text-gray-500 dark:text-gray-400">
            {userLogin.role}
          </span>
        </div>

        <FaChevronDown
          size={11}
          className={`hidden text-gray-400 transition-transform duration-300 group-hover:text-primary lg:block ${
            open ? "rotate-180 text-primary" : ""
          }`}
        />
      </button>

      {/* menu thả xuống */}
      <div
        role="menu"
        className={`absolute right-0 top-full z-50 mt-3 w-64 origin-top-right overflow-hidden rounded-2xl
          border border-orange-200 bg-white shadow-xl shadow-primary/10
          dark:border-white/10 dark:bg-[#131a2a]
          transition-all duration-200
          ${
            open
              ? "visible translate-y-0 scale-100 opacity-100"
              : "invisible -translate-y-2 scale-95 opacity-0"
          }`}
      >
        <div className="relative flex items-center gap-3 p-4">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-full bg-gradient-to-r from-primary/15 via-primary/5 to-transparent" />
          <div className="relative">{avatar("h-11 w-11")}</div>
          <div className="relative min-w-0">
            <p className="truncate text-sm font-bold text-gray-600 dark:text-gray-100">
              {userLogin.name}
            </p>
            <p
              title={userLogin.email}
              className="truncate text-xs text-gray-500 dark:text-gray-400"
            >
              {userLogin.email}
            </p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
              <FaShieldAlt size={9} />
              {userLogin.role}
            </span>
          </div>
        </div>

        <div className="border-t border-orange-200 p-2 dark:border-white/10">
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="group/logout relative flex w-full items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5
              text-sm font-semibold text-red-500 transition-all duration-300
              hover:-translate-y-0.5 hover:bg-red-500 hover:text-white
              hover:shadow-md hover:shadow-red-500/30 active:translate-y-0 active:scale-95"
          >
            {/* vệt sáng quét qua khi hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12
                bg-gradient-to-r from-transparent via-white/30 to-transparent
                transition-all duration-700 ease-out
                group-hover/logout:left-[150%]"
            />
            <FaSignOutAlt className="relative transition-transform duration-300 group-hover/logout:translate-x-1" />
            <span className="relative transition-transform duration-300 group-hover/logout:translate-x-1">
              Đăng xuất
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

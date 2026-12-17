import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { notification } from "antd";
import { useFormik } from "formik";
import { doc, getDoc } from "firebase/firestore";
import { signInWithEmailAndPassword } from "firebase/auth";
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaUserCircle } from "react-icons/fa";

import { auth, fireDB } from "../../Firebase/FirebaseConfig";
import myContext from "../../Context/MyContext";
import Button from "../../Component/Button";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ô nhập có icon bên trái, dùng chung cho email / mật khẩu */
function Field({
  label,
  name,
  type = "text",
  Icon,
  error,
  autoComplete,
  placeholder,
  value,
  onChange,
  onBlur,
  isPassword = false,
}) {
  const [show, setShow] = useState(false);

  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-200"
      >
        {label}
      </label>
      <div className="group relative">
        <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors duration-200 group-focus-within:text-primary" />
        <input
          id={name}
          name={name}
          type={isPassword ? (show ? "text" : "password") : type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          className={`w-full rounded-xl border py-3 pl-11 text-base
            ${isPassword ? "pr-12" : "pr-4"}
            text-gray-600 dark:text-gray-200 placeholder:text-gray-400
            bg-orange-50/50 dark:bg-[#0b0f1a]
            outline-none transition-all duration-200
            focus:border-primary focus:ring-4 focus:ring-primary/15
            ${
              error
                ? "border-red-500"
                : "border-orange-200 dark:border-white/10 hover:border-orange-300"
            }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors duration-200 hover:text-primary"
          >
            {show ? <FaEyeSlash /> : <FaEye />}
          </button>
        )}
      </div>
      {error && <p className="mt-1.5 text-sm text-red-500">{error}</p>}
    </div>
  );
}

function Login() {
  const { setLoading } = useContext(myContext);

  const formik = useFormik({
    initialValues: { email: "", password: "" },
    validate: (values) => {
      const errors = {};
      const email = values.email.trim();
      if (!email) errors.email = "Vui lòng nhập email!";
      else if (!EMAIL_REGEX.test(email)) errors.email = "E-mail không hợp lệ!";
      if (!values.password.trim()) errors.password = "Vui lòng nhập mật khẩu!";
      return errors;
    },
    onSubmit: async (values) => {
      const email = values.email.trim();
      const { password } = values;

      try {
        setLoading(true);

        const userCredential = await signInWithEmailAndPassword(
          auth,
          email,
          password,
        );
        const user = userCredential.user;

        const userSnapshot = await getDoc(doc(fireDB, "users", user.uid));
        if (!userSnapshot.exists()) {
          throw new Error("Người dùng không tồn tại trong Firestore");
        }

        const dataUser = userSnapshot.data();
        localStorage.setItem(
          "user",
          JSON.stringify({
            uid: user.uid,
            email: user.email,
            role: dataUser.role,
          }),
        );

        notification.success({ message: "Đăng nhập thành công" });

        window.location.href =
          dataUser.role === "admin" ? "/admin/category-mng" : "/";
      } catch (error) {
        console.error("Lỗi đăng nhập:", error);
        notification.error({
          message: "Đăng nhập thất bại",
          description: "Email hoặc mật khẩu không đúng.",
        });
      } finally {
        // trước đây các nhánh return sớm / lỗi có thể để loading mắc kẹt
        setLoading(false);
      }
    },
  });

  const err = (name) => formik.touched[name] && formik.errors[name];

  return (
    <div className="bg-gray-100 py-16 duration-200 dark:bg-gray-900 dark:text-white sm:py-20">
      <style>{`
        @keyframes loginFadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="container">
        <div className="flex items-center justify-center">
          <div
            style={{ animation: "loginFadeUp 0.45s ease-out both" }}
            className="relative w-full overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-xl shadow-primary/10
              dark:border-white/10 dark:bg-[#131a2a] sm:w-2/3 lg:w-[45%] xl:w-[34rem]"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-r from-primary/25 via-primary/10 to-transparent" />

            <div className="relative px-5 py-8 sm:px-10 sm:py-10">
              {/* tiêu đề */}
              <div className="mb-8 flex flex-col items-center gap-3 text-center">
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-full
                    bg-gradient-to-br from-primary to-secondary text-3xl text-white
                    shadow-lg shadow-primary/30 ring-4 ring-white dark:ring-[#131a2a]"
                >
                  <FaUserCircle />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-600 dark:text-gray-100">
                    Đăng Nhập
                  </h2>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Chào mừng bạn quay trở lại!
                  </p>
                </div>
              </div>

              <form
                onSubmit={formik.handleSubmit}
                noValidate
                className="flex flex-col gap-5"
              >
                <Field
                  label="Email"
                  name="email"
                  type="email"
                  Icon={FaEnvelope}
                  placeholder="Nhập email"
                  autoComplete="email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={err("email")}
                />

                <div>
                  <Field
                    label="Mật khẩu"
                    name="password"
                    Icon={FaLock}
                    isPassword
                    placeholder="Nhập mật khẩu"
                    autoComplete="current-password"
                    value={formik.values.password}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={err("password")}
                  />
                  <div className="mt-2 text-right">
                    <Link
                      to="/forgetpassword"
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      Quên mật khẩu?
                    </Link>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={formik.isSubmitting}
                  className="w-full !py-3 text-base hover:-translate-y-0.5 disabled:hover:translate-y-0"
                >
                  {formik.isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Đang đăng nhập...
                    </span>
                  ) : (
                    "Đăng Nhập"
                  )}
                </Button>
              </form>

              {/* chuyển sang đăng ký */}
              <div className="mt-6 flex items-center gap-3 text-xs text-gray-400">
                <div className="h-px flex-1 bg-orange-200 dark:bg-white/10" />
                hoặc
                <div className="h-px flex-1 bg-orange-200 dark:bg-white/10" />
              </div>

              <p className="mt-6 text-center text-base text-gray-600 dark:text-gray-200">
                Chưa có tài khoản?{" "}
                <Link
                  to="/signup"
                  className="font-bold text-primary transition-colors hover:text-primary/80 hover:underline"
                >
                  Đăng ký ngay
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { notification } from "antd";
import { useFormik } from "formik";
import { sendPasswordResetEmail } from "firebase/auth";
import { FaEnvelope, FaKey, FaArrowLeft } from "react-icons/fa";

import myContext from "../../Context/MyContext";
import { auth } from "../../Firebase/FirebaseConfig";
import Button from "../../Component/Button";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* đổi mã lỗi Firebase sang tiếng Việt cho người dùng dễ hiểu */
const getErrorMessage = (error) => {
  switch (error?.code) {
    case "auth/invalid-email":
      return "Địa chỉ email không hợp lệ.";
    case "auth/user-not-found":
      return "Không tìm thấy tài khoản với email này.";
    case "auth/too-many-requests":
      return "Bạn thao tác quá nhiều lần. Vui lòng thử lại sau ít phút.";
    case "auth/network-request-failed":
      return "Lỗi kết nối mạng. Vui lòng kiểm tra lại đường truyền.";
    default:
      return "Không thể gửi email khôi phục. Vui lòng thử lại.";
  }
};

function ForgetPassword() {
  const { setLoading } = useContext(myContext);
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: { email: "" },
    validate: (values) => {
      const errors = {};
      const email = values.email.trim();
      if (!email) errors.email = "Vui lòng nhập email!";
      else if (!EMAIL_REGEX.test(email)) errors.email = "E-mail không hợp lệ!";
      return errors;
    },
    onSubmit: async (values) => {
      try {
        setLoading(true);
        await sendPasswordResetEmail(auth, values.email.trim());
        notification.success({
          message: "Đã gửi email khôi phục",
          description: "Vui lòng kiểm tra hộp thư để đặt lại mật khẩu.",
        });
        navigate("/login");
      } catch (error) {
        console.error("Lỗi quên mật khẩu:", error);
        notification.error({
          message: "Lỗi",
          description: getErrorMessage(error),
        });
      } finally {
        setLoading(false);
      }
    },
  });

  const emailError = formik.touched.email && formik.errors.email;

  return (
    <div className="bg-gray-100 py-16 duration-200 dark:bg-gray-900 dark:text-white sm:py-20">
      <style>{`
        @keyframes forgetFadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="container">
        <div className="flex items-center justify-center">
          <div
            style={{ animation: "forgetFadeUp 0.45s ease-out both" }}
            className="relative w-full overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-xl shadow-primary/10
              dark:border-white/10 dark:bg-[#131a2a] sm:w-2/3 lg:w-[45%] xl:w-[34rem]"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-r from-primary/25 via-primary/10 to-transparent" />

            <div className="relative px-5 py-8 sm:px-10 sm:py-10">
              {/* tiêu đề */}
              <div className="mb-8 flex flex-col items-center gap-3 text-center">
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-full
                    bg-gradient-to-br from-primary to-secondary text-2xl text-white
                    shadow-lg shadow-primary/30 ring-4 ring-white dark:ring-[#131a2a]"
                >
                  <FaKey />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-600 dark:text-gray-100">
                    Quên Mật Khẩu
                  </h2>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Nhập email đã đăng ký, chúng tôi sẽ gửi liên kết để bạn đặt
                    lại mật khẩu.
                  </p>
                </div>
              </div>

              <form
                onSubmit={formik.handleSubmit}
                noValidate
                className="flex flex-col gap-5"
              >
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-200"
                  >
                    Email
                  </label>
                  <div className="group relative">
                    <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors duration-200 group-focus-within:text-primary" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="Nhập email của bạn"
                      value={formik.values.email}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      aria-invalid={!!emailError}
                      className={`w-full rounded-xl border py-3 pl-11 pr-4 text-base
                        text-gray-600 dark:text-gray-200 placeholder:text-gray-400
                        bg-orange-50/50 dark:bg-[#0b0f1a]
                        outline-none transition-all duration-200
                        focus:border-primary focus:ring-4 focus:ring-primary/15
                        ${
                          emailError
                            ? "border-red-500"
                            : "border-orange-200 dark:border-white/10 hover:border-orange-300"
                        }`}
                    />
                  </div>
                  {emailError && (
                    <p className="mt-1.5 text-sm text-red-500">{emailError}</p>
                  )}
                </div>

                <p className="rounded-xl bg-primary/10 px-4 py-3 text-sm text-primary">
                  Bạn sẽ nhận được một email chứa liên kết đặt lại mật khẩu. Nếu
                  chưa thấy, hãy kiểm tra cả mục thư rác (spam).
                </p>

                <Button
                  type="submit"
                  disabled={formik.isSubmitting}
                  className="w-full !py-3 text-base hover:-translate-y-0.5 disabled:hover:translate-y-0"
                >
                  {formik.isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Đang gửi...
                    </span>
                  ) : (
                    "Lấy Lại Mật Khẩu"
                  )}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <Link
                  to="/login"
                  className="group inline-flex items-center gap-2 text-base font-semibold text-primary transition-colors hover:text-primary/80"
                >
                  <FaArrowLeft
                    size={12}
                    className="transition-transform duration-300 group-hover:-translate-x-1"
                  />
                  Quay lại đăng nhập
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgetPassword;
import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { notification } from "antd";
import { useFormik } from "formik";
import emailjs from "emailjs-com";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { FaEnvelope, FaUserPlus, FaPaperPlane } from "react-icons/fa";

import { auth, fireDB } from "../../Firebase/FirebaseConfig";
import myContext from "../../Context/MyContext";
import Button from "../../Component/Button";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* mật khẩu ngẫu nhiên 10 ký tự, dùng crypto thay cho Math.random (khó đoán hơn) */
const generateRandomPassword = (length = 10) => {
  const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint32Array(length);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
};

const sendPasswordToEmail = async (email, password) => {
  const templateParams = {
    to_email: email,
    message: `Mật khẩu của bạn là: ${password}`,
  };

  await emailjs.send(
    "service_0rtfq7r",
    "template_zpvksbk",
    templateParams,
    "ZwzNxgtOmrwMthw9v",
  );
};

const getErrorMessage = (err) => {
  switch (err?.code) {
    case "auth/email-already-in-use":
      return "Mail này đã được đăng ký!";
    case "auth/invalid-email":
      return "Địa chỉ email không hợp lệ.";
    case "auth/network-request-failed":
      return "Lỗi kết nối mạng. Vui lòng kiểm tra lại đường truyền.";
    case "auth/too-many-requests":
      return "Bạn thao tác quá nhiều lần. Vui lòng thử lại sau ít phút.";
    default:
      return "Đăng ký thất bại. Vui lòng thử lại.";
  }
};

function SignUp() {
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
    onSubmit: async (values, { resetForm }) => {
      const email = values.email.trim();
      const plainPassword = generateRandomPassword();

      try {
        setLoading(true);

        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          plainPassword,
        );
        await sendPasswordToEmail(email, plainPassword);
        await setDoc(doc(fireDB, "users", userCredential.user.uid), {
          email,
          role: "user",
          createdAt: new Date(),
        });

        notification.success({
          message: "Đăng Ký Thành Công",
          description:
            "Mật khẩu được gửi về email bạn đăng ký. Vui lòng kiểm tra hộp thư!",
        });
        resetForm();
        navigate("/login");
      } catch (err) {
        console.error(err);
        notification.error({
          message: "Đăng Ký Thất Bại",
          description: getErrorMessage(err),
        });
        if (err?.code === "auth/email-already-in-use") resetForm();
      } finally {
        // trước đây nếu lỗi bất ngờ thì loading có thể bị kẹt
        setLoading(false);
      }
    },
  });

  const emailError = formik.touched.email && formik.errors.email;

  return (
    <div className="bg-gray-100 py-16 duration-200 dark:bg-gray-900 dark:text-white sm:py-20">
      <style>{`
        @keyframes signupFadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="container">
        <div className="flex items-center justify-center">
          <div
            style={{ animation: "signupFadeUp 0.45s ease-out both" }}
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
                  <FaUserPlus />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-600 dark:text-gray-100">
                    Đăng Ký
                  </h2>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Tạo tài khoản chỉ với một địa chỉ email.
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

                <div className="flex items-start gap-3 rounded-xl bg-primary/10 px-4 py-3 text-sm text-primary">
                  <FaPaperPlane className="mt-0.5 shrink-0" />
                  <p>
                    Mật khẩu sẽ được gửi đến địa chỉ email của bạn. Vui lòng
                    kiểm tra hộp thư (và cả mục thư rác) sau khi đăng ký.
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={formik.isSubmitting}
                  className="w-full !py-3 text-base hover:-translate-y-0.5 disabled:hover:translate-y-0"
                >
                  {formik.isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Đang đăng ký...
                    </span>
                  ) : (
                    "Đăng Ký"
                  )}
                </Button>
              </form>

              {/* chuyển sang đăng nhập */}
              <div className="mt-6 flex items-center gap-3 text-xs text-gray-400">
                <div className="h-px flex-1 bg-orange-200 dark:bg-white/10" />
                hoặc
                <div className="h-px flex-1 bg-orange-200 dark:bg-white/10" />
              </div>

              <p className="mt-6 text-center text-base text-gray-600 dark:text-gray-200">
                Đã có tài khoản?{" "}
                <Link
                  to="/login"
                  className="font-bold text-primary transition-colors hover:text-primary/80 hover:underline"
                >
                  Đăng nhập
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignUp;
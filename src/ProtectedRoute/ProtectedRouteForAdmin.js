import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, fireDB } from "../Firebase/FirebaseConfig";
import Loader from "../Component/Loader/Loader";

function ProtectedRouteForAdmin({ children }) {
  // loading: đang kiểm tra | admin: cho vào | guest: chưa đăng nhập | denied: không phải admin
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setStatus("guest");
        return;
      }
      try {
        // hỏi thẳng database, không tin localStorage
        const snap = await getDoc(doc(fireDB, "users", user.uid));
console.log(" snap.data().role: ",  snap.data().role);

        setStatus(snap.exists() && snap.data().role === "admin" ? "admin" : "denied");
      } catch (error) {
        setStatus("denied");
      }
    });
    return unsub;
  }, []);

  if (status === "loading") return <Loader fullScreen />;
  if (status === "guest") return <Navigate to="/login" replace />;
  if (status === "denied") return <Navigate to="/" replace />;
  return children;
}

export default ProtectedRouteForAdmin;
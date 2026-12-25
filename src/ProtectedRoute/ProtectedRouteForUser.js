import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../Firebase/FirebaseConfig";
import Loader from "../Component/Loader/Loader";

function ProtectedRouteForUser({ children }) {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setStatus(user ? "ok" : "guest");
    });
    return unsub;
  }, []);

  if (status === "loading") return <Loader fullScreen />;
  if (status === "guest") return <Navigate to="/login" replace />;
  return children;
}

export default ProtectedRouteForUser;
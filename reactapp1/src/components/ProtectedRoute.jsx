import { Navigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

// Wraps private pages. Unauthenticated users are sent to /login and the
// original URL is remembered so they can be returned after logging in.
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return children;
}

import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../contexts/AuthContext";

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { authState } = useAuth();

  if (authState.loading) {
    return <div style={{ padding: 24, textAlign: "center" }}>Cargando...</div>;
  }

  if (!authState.token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;

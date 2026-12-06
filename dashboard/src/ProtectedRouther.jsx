import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./contexto/authcontext";

function ProtectedRoute() {
  const { loading, isAuthenticated } = useAuth();
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center" style={{ background: '#2a2e30', color: 'white' }}>
        <h1 className="text-xl">Cargando...</h1>
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/" replace />;
  return <Outlet />;
}

export default ProtectedRoute;

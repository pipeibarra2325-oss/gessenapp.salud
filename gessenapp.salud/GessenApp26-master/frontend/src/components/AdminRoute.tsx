import { Navigate } from "react-router-dom";

export const AdminRoute = ({ user, loading, children }: any) => {
  // ⏳ Esperar a que cargue sesión
  if (loading) {
    return <div>Cargando...</div>;
  }

  // 🔥 DEBUG (PASO 3)
  console.log("ADMIN ROUTE USER:", user);

  const role = Number(user?.role);

  console.log("ROLE DETECTADO:", role);

  if (!user || role !== 1) {
    console.log("❌ NO ES ADMIN → REDIRIGIENDO");
    return <Navigate to="/" replace />;
  }

  console.log("✅ ES ADMIN → ACCESO PERMITIDO");

  return children;
};
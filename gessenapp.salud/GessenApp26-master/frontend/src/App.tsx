import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useState, useMemo, useEffect } from "react";
import { Toaster } from "sonner";
import { AdminRoute } from "./components/AdminRoute";

// Componentes públicos
import { Header } from "./components/Header";
import { HeroSection } from "./components/HeroSection";
import { RecipesSection } from "./components/RecipesSection";
import { TipsSection } from "./components/TipsSection";
import { DiabetesInfoSection } from "./components/DiabetesInfoSection";
import { Footer } from "./components/Footer";

// Componentes del Admin
import AdminLayout from "./admin/layout";
import AdminDashboard from "./admin/page";
import UsuariosPage from "./admin/usuarios/page";
import PlatillosPage from "./admin/platillos/page";
import ProgresoPage from "./admin/progreso/page";
import AdministradoresPage from "./admin/administradores/page";
import ConfiguracionPage from "./admin/configuracion/page";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ✅ Mantener sesión
  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");

    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);

      const fixedUser = {
        ...parsedUser,
        role: Number(parsedUser.role || parsedUser.id_rol),
      };

      setUser(fixedUser);

      console.log("USER DESDE SESSION:", fixedUser);

      setUser(fixedUser);
      setIsLoggedIn(true);
    }

    setLoading(false);
  }, []);

  // 🔄 Departamentos
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await fetch("http://127.0.0.1:5000/api/departamentos");
        const data = await res.json();
        setDepartments(data);
      } catch (error) {
        console.error("Error cargando departamentos:", error);
      }
    };
    fetchDepartments();
  }, []);

  // 🌎 Región
  const region = useMemo(() => {
    if (!user?.department) return null;
    const dept = departments.find(
      (d) => d.nombre_departamento === user.department,
    );
    return dept?.region || null;
  }, [user?.department, departments]);

  // 🔐 LOGIN
  const handleLogin = (userData: any) => {
    const fixedUser = {
      ...userData,
      role: Number(userData.id_rol), // 🔥 AQUÍ ESTÁ LA MAGIA
    };

    console.log("LOGIN FIXED:", fixedUser);

    setIsLoggedIn(true);
    setUser(fixedUser);

    sessionStorage.setItem("user", JSON.stringify(fixedUser));

    // 🔥 Redirección
    if (fixedUser.role === 1) {
      window.location.href = "/admin";
    } else {
      window.location.href = "/";
    }
  };

  // 🚪 LOGOUT
  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
    sessionStorage.removeItem("user");
  };

  return (
    <Router>
      <Toaster position="top-center" richColors />

      <Routes>
        {/* 🏠 HOME */}
        <Route
          path="/"
          element={
            <div className="min-h-screen bg-white">
              <Header
                isLoggedIn={isLoggedIn}
                user={user}
                onLogout={handleLogout}
                onLogin={handleLogin}
              />
              <HeroSection
                isLoggedIn={isLoggedIn}
                user={user}
                region={region}
              />
              <RecipesSection
                isLoggedIn={isLoggedIn}
                user={user}
                onLoginSuccess={handleLogin}
              />
              <TipsSection />
              <DiabetesInfoSection />
              <Footer />
            </div>
          }
        />

        {/* VISITANTE */}
        <Route
          path="/inicio"
          element={
            <div className="min-h-screen bg-white">
              <Header
                isLoggedIn={false}
                user={null}
                onLogout={handleLogout}
                onLogin={handleLogin}
              />
              <HeroSection isLoggedIn={false} user={null} region={null} />
              <RecipesSection
                isLoggedIn={false}
                user={null}
                onLoginSuccess={handleLogin}
              />
              <TipsSection />
              <DiabetesInfoSection />
              <Footer />
            </div>
          }
        />

        {/* 🛠️ ADMIN PROTEGIDO */}
        <Route
          path="/admin"
          element={
            <AdminRoute user={user} loading={loading}>
              <AdminLayout onLogout={handleLogout} />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="usuarios" element={<UsuariosPage />} />
          <Route path="platillos" element={<PlatillosPage />} />
          <Route path="progreso" element={<ProgresoPage />} />
          <Route path="administradores" element={<AdministradoresPage />} />
          <Route path="configuracion" element={<ConfiguracionPage />} />
        </Route>

        {/* 404 */}
        <Route
          path="*"
          element={<div className="p-8 text-center">Página no encontrada</div>}
        />
      </Routes>
    </Router>
  );
}

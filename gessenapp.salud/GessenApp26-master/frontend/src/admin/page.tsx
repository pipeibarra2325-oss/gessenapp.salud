import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Users, UserCheck, UtensilsCrossed } from "lucide-react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const getAuthHeaders = () => {
  const token = sessionStorage.getItem("token");

  console.log("🔑 Token en sessionStorage:", token ? `✅ EXISTE (${token.length} caracteres)` : "❌ UNDEFINED o vacío");

  if (!token) {
    console.warn("⚠️ No hay token en sessionStorage. Revisa el código de Login.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "",
  };
};

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [crecimiento, setCrecimiento] = useState<any[]>([]);

  const fetchDashboard = async () => {
    try {
      const res = await fetch(
        "http://127.0.0.1:5000/api/admin/dashboard",
        {
          headers: getAuthHeaders(),
        }
      );

      console.log("STATUS DASHBOARD:", res.status);

      if (res.status === 401) {
        alert("Sesión expirada. Por favor inicia sesión nuevamente.");
        sessionStorage.clear();
        window.location.href = "/login";
        return;
      }
      if (res.status === 403) {
        alert("No tienes permisos de administrador (debes tener id_rol = 1)");
        return;
      }
      if (!res.ok) {
        throw new Error("Error cargando dashboard");
      }

      const json = await res.json();
      setData(json);

    } catch (error) {
      console.error(error);
      alert("Error cargando dashboard");
    }
  };

  const fetchCrecimiento = async () => {
    try {
      const res = await fetch(
        "http://127.0.0.1:5000/api/admin/crecimiento-usuarios",
        {
          headers: getAuthHeaders(),
        }
      );

      console.log("STATUS CRECIMIENTO:", res.status);

      if (res.status === 401) {
        alert("Sesión expirada. Por favor inicia sesión nuevamente.");
        sessionStorage.clear();
        window.location.href = "/login";
        return;
      }
      if (res.status === 403) {
        console.error("Acceso denegado - No eres administrador");
        return;
      }
      if (!res.ok) throw new Error("Error crecimiento");

      const json = await res.json();

      const limpio = json.map((item: any) => ({
        mes: item.mes,
        total: Number(item.total),
      }));

      setCrecimiento(limpio);

    } catch (error) {
      console.error("Error crecimiento:", error);
    }
  };

  useEffect(() => {
    fetchDashboard();
    fetchCrecimiento();
  }, []);

  if (!data) {
    return <div className="p-10 text-center">Cargando dashboard...</div>;
  }

  // ✅ FILTRAR SOLO USUARIOS NORMALES (SI EL BACKEND ENVÍA LISTA)
  const usuariosNormales = data?.usuariosLista
    ? data.usuariosLista.filter((u: any) => u.id_rol === 2)
    : [];

  const usuariosActivosNormales = data?.usuariosLista
    ? data.usuariosLista.filter(
        (u: any) => u.id_rol === 2 && u.estado === "activo"
      )
    : [];

  const stats = [
    {
      title: "Total Usuarios",
      value: usuariosNormales.length || data.totalUsuarios, // ✅ CORREGIDO
      icon: Users,
      color: "text-emerald-600",
    },
    {
      title: "Usuarios Activos",
      value: usuariosActivosNormales.length || data.usuariosActivos, // ✅ CORREGIDO
      icon: UserCheck,
      color: "text-blue-600",
    },
    {
      title: "Administradores",
      value: data.totalAdmins,
      icon: Users,
      color: "text-purple-600",
    },
    {
      title: "Platillos",
      value: data.totalPlatillos,
      icon: UtensilsCrossed,
      color: "text-orange-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Panel de Administración</h1>
        <p className="text-muted-foreground">Datos en tiempo real</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </CardHeader>

            <CardContent>
              <div className="text-4xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <Card>
          <CardHeader>
            <CardTitle>Crecimiento de Usuarios</CardTitle>
          </CardHeader>
          <CardContent>
            {crecimiento.length > 0 ? (
              <LineChart width={500} height={300} data={crecimiento}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#3b82f6"
                  strokeWidth={3}
                />
              </LineChart>
            ) : (
              <p className="text-muted-foreground text-center">
                Sin datos aún
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Próximamente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 flex items-center justify-center border border-dashed rounded-xl">
              <p className="text-muted-foreground">Otra gráfica aquí</p>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
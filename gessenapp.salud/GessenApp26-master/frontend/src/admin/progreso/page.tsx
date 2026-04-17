import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { getAuthHeaders } from "../../utils/auth";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

export default function ProgresoPage() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState<any>(null);
  const [progreso, setProgreso] = useState<any[]>([]);

  const fetchUsuarios = async () => {
    try {
      const res = await fetch("http://127.0.0.1:5000/api/admin/usuarios", {
        headers: {
          ...getAuthHeaders(),
          role: "1",
        },
      });

      if (!res.ok) throw new Error("Error usuarios");

      const data = await res.json();

      const lista = Array.isArray(data)
        ? data.filter((u) => u.rol !== "Administrador")
        : [];

      setUsuarios(lista);

      if (lista.length > 0) {
        setUsuarioSeleccionado(lista[0]);
      }
    } catch (error) {
      console.error(error);
      setUsuarios([]);
    }
  };

  const fetchProgreso = async (id: number) => {
    try {
      const res = await fetch(
        `http://127.0.0.1:5000/api/admin/historial-consumo/${id}`,
        {
          headers: {
            ...getAuthHeaders(),
            role: "1",
          },
        },
      );

      if (!res.ok) throw new Error("Error progreso");

      const data = await res.json();

      setProgreso(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setProgreso([]);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  useEffect(() => {
    if (usuarioSeleccionado) {
      fetchProgreso(usuarioSeleccionado.id_usuario);
    }
  }, [usuarioSeleccionado]);

  // 🔥 TOTALES
  const totalCalorias = progreso.reduce(
    (acc, item) => acc + Number(item.calorias_consumidas || 0),
    0,
  );

  const totalCarbs = progreso.reduce(
    (acc, item) => acc + Number(item.carbs_consumidos || 0),
    0,
  );

  const totalProteina = progreso.reduce(
    (acc, item) => acc + Number(item.proteinas_consumidas || 0),
    0,
  );

  const totalFibra = progreso.reduce(
    (acc, item) => acc + Number(item.fibra_consumida || 0),
    0,
  );

  const promedio =
    progreso.length > 0 ? Math.round(totalCalorias / progreso.length) : 0;

  // 🔥 DATA GRÁFICAS
  const dataNutrientes = [
    { nombre: "Carbs", valor: totalCarbs },
    { nombre: "Proteína", valor: totalProteina },
    { nombre: "Fibra", valor: totalFibra },
  ];

  const dataCalorias = progreso.map((item, index) => ({
    nombre: `#${index + 1}`,
    calorias: Number(item.calorias_consumidas || 0),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Progreso de Usuarios</h1>
        <p className="text-muted-foreground">
          Visualiza el progreso nutricional real
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* USUARIOS */}
        <div className="lg:col-span-3 space-y-3">
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle className="text-lg">Usuarios</CardTitle>
            </CardHeader>

            <CardContent className="space-y-2">
              {usuarios.map((u) => {
                const inicial = u.nombre?.[0] + u.apellido?.[0];

                return (
                  <div
                    key={u.id_usuario}
                    onClick={() => setUsuarioSeleccionado(u)}
                    className={`p-3 rounded-2xl flex items-center gap-3 cursor-pointer transition-all ${
                      usuarioSeleccionado?.id_usuario === u.id_usuario
                        ? "bg-gradient-to-r from-emerald-200 to-emerald-100 shadow-md scale-105"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="w-8 h-8 bg-emerald-300 text-white rounded-full flex items-center justify-center font-bold shadow">
                      {inicial}
                    </div>

                    <div>
                      <p className="font-medium">
                        {u.nombre} {u.apellido}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {u.email}
                      </p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* CONTENIDO */}
        <div className="lg:col-span-9 space-y-6">
          {/* RESUMEN */}
          <Card className="shadow-xl">
            <CardHeader>
              {usuarioSeleccionado && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-400 text-white rounded-full flex items-center justify-center font-bold shadow-lg">
                    {usuarioSeleccionado.nombre?.[0]}
                  </div>

                  <div>
                    <h2 className="font-semibold">
                      {usuarioSeleccionado.nombre}{" "}
                      {usuarioSeleccionado.apellido}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Progreso nutricional
                    </p>
                  </div>
                </div>
              )}
            </CardHeader>

            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="p-4 rounded-xl bg-gradient-to-r from-yellow-200 to-orange-200 shadow">
                  <p className="text-2xl font-bold">{totalCalorias}</p>
                  <p className="text-xs">Calorías</p>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-r from-blue-200 to-indigo-200 shadow">
                  <p className="text-2xl font-bold">{progreso.length}</p>
                  <p className="text-xs">Registros</p>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-r from-pink-200 to-red-200 shadow">
                  <p className="text-2xl font-bold">{promedio}</p>
                  <p className="text-xs">Promedio</p>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-r from-green-200 to-emerald-200 shadow">
                  <p className="text-2xl font-bold">✔</p>
                  <p className="text-xs">Estado</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* GRÁFICA NUTRIENTES */}
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle>Nutrientes consumidos</CardTitle>
            </CardHeader>

            <CardContent style={{ height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={dataNutrientes}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="nombre" />
                  <YAxis />
                  <Tooltip />
                  <Bar
                    dataKey="valor"
                    fill="#34d399"
                    radius={[10, 10, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* GRÁFICA CALORÍAS */}
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle>Calorías por consumo</CardTitle>
            </CardHeader>

            <CardContent style={{ height: 300 }}>
              <ResponsiveContainer>
                <LineChart data={dataCalorias}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="nombre" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="calorias"
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* HISTORIAL */}
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle>Historial</CardTitle>
            </CardHeader>

            <CardContent>
              <div className="space-y-3">
                {progreso.map((item) => (
                  <div
                    key={item.id_historial}
                    className="flex justify-between items-center p-4 bg-muted/40 rounded-2xl shadow-sm"
                  >
                    <div>🍽️ {item.meal_time}</div>

                    <div className="text-sm text-muted-foreground">
                      {new Date(item.fecha_consumo).toLocaleDateString()} •{" "}
                      {item.calorias_consumidas} kcal
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Save, Shield, Database, Bell, Palette } from "lucide-react";
import { getAuthHeaders } from "../../utils/auth"; // ✅ AÑADIDO

export default function ConfiguracionPage() {
  const [form, setForm] = useState({
    appName: "GessenApp",
    idioma: "es",
    zona: "GMT-5 Colombia",
    password: "",
    confirmPassword: "",
    notiUsuarios: true,
    notiRecetas: true,
  });

  const handleGuardar = async () => { // ✅ async AÑADIDO
    if (form.password && form.password !== form.confirmPassword) {
      alert("Las contraseñas no coinciden");
      return;
    }

    try {
      const res = await fetch("http://127.0.0.1:5000/api/admin/configuracion", {
        method: "POST",
        headers: {
          ...getAuthHeaders(), // ✅ TOKEN
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const error = await res.text();
        console.error("ERROR BACKEND:", error);
        alert("Error guardando configuración");
        return;
      }

      console.log("Configuración guardada:", form);
      alert("Configuración guardada correctamente ✅");

    } catch (error) {
      console.error("ERROR FRONT:", error);
      alert("Error de conexión con el servidor");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Configuración</h1>
        <p className="text-muted-foreground">
          Administra las preferencias del sistema
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* 🌎 GENERAL */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5" />
              General
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            <div>
              <label className="text-sm font-medium block mb-2">
                Nombre de la Aplicación
              </label>
              <input
                value={form.appName}
                onChange={(e) =>
                  setForm({ ...form, appName: e.target.value })
                }
                className="w-full px-4 py-3 rounded-2xl border"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-2">
                  Idioma
                </label>
                <select
                  value={form.idioma}
                  onChange={(e) =>
                    setForm({ ...form, idioma: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-2xl border"
                >
                  <option value="es">Español</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">
                  Zona Horaria
                </label>
                <select
                  value={form.zona}
                  onChange={(e) =>
                    setForm({ ...form, zona: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-2xl border"
                >
                  <option value="GMT-5 Colombia">
                    GMT-5 (Colombia 🇨🇴)
                  </option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 🔐 SEGURIDAD */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Seguridad
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <input
              type="password"
              placeholder="Nueva contraseña"
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
              className="w-full px-4 py-3 rounded-2xl border"
            />

            <input
              type="password"
              placeholder="Confirmar contraseña"
              value={form.confirmPassword}
              onChange={(e) =>
                setForm({ ...form, confirmPassword: e.target.value })
              }
              className="w-full px-4 py-3 rounded-2xl border"
            />
          </CardContent>
        </Card>

        {/* 🔔 NOTIFICACIONES */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notificaciones
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span>Nuevos usuarios</span>
              <input
                type="checkbox"
                checked={form.notiUsuarios}
                onChange={(e) =>
                  setForm({ ...form, notiUsuarios: e.target.checked })
                }
              />
            </div>

            <div className="flex justify-between">
              <span>Nuevas recetas</span>
              <input
                type="checkbox"
                checked={form.notiRecetas}
                onChange={(e) =>
                  setForm({ ...form, notiRecetas: e.target.checked })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* 🗄️ BASE DE DATOS */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Base de Datos
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span>Tamaño de la base de datos</span>
                <span className="font-medium">2.54 GB</span>
              </div>

              <button
                onClick={() => alert("Backup creado ✅")}
                className="w-full border py-3 rounded-2xl"
              >
                Crear Backup Manual
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 💾 BOTONES */}
      <div className="flex justify-end gap-4">
        <button
          onClick={() => window.location.reload()}
          className="px-8 py-3 border rounded-2xl"
        >
          Cancelar
        </button>

        <button
          onClick={handleGuardar}
          className="px-8 py-3 bg-emerald-600 text-white rounded-2xl flex items-center gap-2"
        >
          <Save className="w-5 h-5" />
          Guardar Cambios
        </button>
      </div>
    </div>
  );
}
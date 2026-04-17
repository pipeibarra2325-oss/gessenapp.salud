import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Edit, Trash2, UserPlus } from "lucide-react";
import { getAuthHeaders } from "../../utils/auth";
interface Admin {
  id_usuario: number;
  nombre: string;
  apellido: string;
  email: string;
  departamento: string | null;
  fecha_registro: string;
}

export default function AdministradoresPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);

  const [openModal, setOpenModal] = useState(false);
  const [adminEditando, setAdminEditando] = useState<Admin | null>(null);

  // 🔥 NUEVO: MODAL CREAR ADMIN
  const [openCrear, setOpenCrear] = useState(false);
  const [nuevoAdmin, setNuevoAdmin] = useState({
    nombre: "",
    apellido: "",
    email: "",
    password: "",
  });

  // 🔄 OBTENER ADMINISTRADORES
  const fetchAdmins = async () => {
    try {
      const res = await fetch(
        "http://127.0.0.1:5000/api/admin/administradores",
        {
          headers: getAuthHeaders(), // 🔥 AÑADIDO
        },
      );
      const data = await res.json();
      setAdmins(data);
    } catch (error) {
      console.error(error);
      alert("Error cargando administradores");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  // 🗑️ QUITAR ADMIN
  const eliminarAdmin = async (id: number) => {
    if (!confirm("¿Quitar permisos de administrador?")) return;

    try {
      await fetch(`http://127.0.0.1:5000/api/admin/administradores/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(), // 🔥 AÑADIDO
      });

      fetchAdmins();
    } catch (error) {
      console.error(error);
    }
  };

  // ✏️ EDITAR
  const guardarCambios = async () => {
    try {
      await fetch(
        `http://127.0.0.1:5000/api/admin/administradores/${adminEditando?.id_usuario}`,
        {
          method: "PUT",
          headers: {
            ...getAuthHeaders(), // 🔥 AÑADIDO
            "Content-Type": "application/json",
          },
          body: JSON.stringify(adminEditando),
        },
      );

      setOpenModal(false);
      fetchAdmins();
    } catch (error) {
      console.error(error);
    }
  };

  // ➕ CREAR ADMIN
  const crearAdmin = async () => {
    try {
      const res = await fetch(
        "http://127.0.0.1:5000/api/admin/administradores",
        {
          method: "POST",
          headers: {
            ...getAuthHeaders(), // 🔥 AÑADIDO
            "Content-Type": "application/json",
          },
          body: JSON.stringify(nuevoAdmin),
        },
      );

      // 🔥 VER ERROR REAL DEL BACKEND
      if (!res.ok) {
        const errorData = await res.text(); // ← aquí está la clave
        console.error("ERROR BACKEND:", errorData);
        alert("Error del servidor: " + errorData);
        return;
      }

      const data = await res.json();

      console.log("Admin creado:", data);

      setOpenCrear(false);
      setNuevoAdmin({
        nombre: "",
        apellido: "",
        email: "",
        password: "",
      });

      fetchAdmins();
    } catch (error) {
      console.error("ERROR FRONT:", error);
      alert("Error al crear administrador");
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Administradores</h1>
          <p className="text-muted-foreground">Administra permisos y accesos</p>
        </div>

        {/* BOTÓN AGREGAR */}
        <button
          onClick={() => setOpenCrear(true)}
          className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-2xl"
        >
          <UserPlus className="w-5 h-5" />
          Agregar Administrador
        </button>
      </div>

      {/* TABLA */}
      <Card>
        <CardHeader>
          <CardTitle>Administradores ({admins.length})</CardTitle>
        </CardHeader>

        <CardContent>
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="p-4 text-left">Administrador</th>
                <th className="p-4 text-left">Correo</th>
                <th className="p-4 text-left">Departamento</th>
                <th className="p-4 text-left">Fecha</th>
                <th className="p-4 text-right">Acciones</th>
              </tr>
            </thead>

            <tbody>
              {admins.map((admin) => {
                const inicial = admin.nombre[0] + admin.apellido[0];

                return (
                  <tr key={admin.id_usuario} className="border-b">
                    <td className="p-4 flex items-center gap-3">
                      <div className="w-9 h-9 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center font-bold">
                        {inicial}
                      </div>
                      {admin.nombre} {admin.apellido}
                    </td>

                    <td className="p-4">{admin.email}</td>
                    <td className="p-4">{admin.departamento || "—"}</td>
                    <td className="p-4">
                      {new Date(admin.fecha_registro).toLocaleDateString()}
                    </td>

                    <td className="p-4 text-right space-x-3">
                      <button
                        onClick={() => {
                          setAdminEditando(admin);
                          setOpenModal(true);
                        }}
                        className="text-blue-600"
                      >
                        <Edit className="w-4 h-4 inline" />
                      </button>

                      <button
                        onClick={() => eliminarAdmin(admin.id_usuario)}
                        className="text-red-600"
                      >
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* MODAL CREAR ADMIN 🔥 */}
      {openCrear && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-2xl w-96 space-y-4">
            <h2 className="text-xl font-bold">Nuevo Administrador</h2>

            <input
              className="w-full border p-2 rounded"
              placeholder="Nombre"
              value={nuevoAdmin.nombre}
              onChange={(e) =>
                setNuevoAdmin({ ...nuevoAdmin, nombre: e.target.value })
              }
            />

            <input
              className="w-full border p-2 rounded"
              placeholder="Apellido"
              value={nuevoAdmin.apellido}
              onChange={(e) =>
                setNuevoAdmin({ ...nuevoAdmin, apellido: e.target.value })
              }
            />

            <input
              className="w-full border p-2 rounded"
              placeholder="Correo"
              value={nuevoAdmin.email}
              onChange={(e) =>
                setNuevoAdmin({ ...nuevoAdmin, email: e.target.value })
              }
            />

            <input
              type="password"
              className="w-full border p-2 rounded"
              placeholder="Contraseña"
              value={nuevoAdmin.password}
              onChange={(e) =>
                setNuevoAdmin({ ...nuevoAdmin, password: e.target.value })
              }
            />

            <div className="flex gap-3">
              <button
                onClick={() => setOpenCrear(false)}
                className="flex-1 border py-2 rounded-xl"
              >
                Cancelar
              </button>

              <button
                onClick={crearAdmin}
                className="flex-1 bg-primary text-white py-2 rounded-xl"
              >
                Crear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDITAR */}
      {openModal && adminEditando && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-2xl w-96 space-y-4">
            <h2 className="text-xl font-bold">Editar Administrador</h2>

            <input
              className="w-full border p-2 rounded"
              value={adminEditando.nombre}
              onChange={(e) =>
                setAdminEditando({
                  ...adminEditando,
                  nombre: e.target.value,
                })
              }
            />

            <input
              className="w-full border p-2 rounded"
              value={adminEditando.apellido}
              onChange={(e) =>
                setAdminEditando({
                  ...adminEditando,
                  apellido: e.target.value,
                })
              }
            />

            <div className="flex gap-3">
              <button
                onClick={() => setOpenModal(false)}
                className="flex-1 border py-2 rounded-xl"
              >
                Cancelar
              </button>

              <button
                onClick={guardarCambios}
                className="flex-1 bg-primary text-white py-2 rounded-xl"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

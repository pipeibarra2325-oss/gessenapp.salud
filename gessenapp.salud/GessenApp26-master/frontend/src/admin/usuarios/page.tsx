import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Edit, Trash2, UserPlus } from "lucide-react";
import { getAuthHeaders } from "../../utils/auth"; // ✅ AÑADIDO

interface Usuario {
  id_usuario: number;
  nombre: string;
  apellido: string;
  email: string;
  departamento: string | null;
  rol: string;
  fecha_registro: string;
  estado: string;
}

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getUser = () => JSON.parse(sessionStorage.getItem("user") || "{}");

  // 🔄 OBTENER USUARIOS (ADMIN)
  const fetchUsuarios = async () => {
    try {
      const user = getUser();

      const res = await fetch("http://127.0.0.1:5000/api/admin/usuarios", {
        headers: {
          ...getAuthHeaders(), // ✅ AÑADIDO
          role: String(user.role),
        },
      });

      if (!res.ok) throw new Error("Error del servidor");

      const data = await res.json();

      if (Array.isArray(data)) {
        // 🔥 FILTRO AÑADIDO (SOLO USUARIOS, NO ADMINS)
        const soloUsuarios = data.filter(
          (u) => u.rol?.toLowerCase() !== "administrador"
        );

        setUsuarios(soloUsuarios);
      } else {
        console.error("Respuesta inválida:", data);
        setUsuarios([]);
      }

    } catch (err) {
      console.error(err);
      setError("No se pudieron cargar los usuarios");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  // ➕ CREAR USUARIO
  const crearUsuario = async () => {
    const nombre = prompt("Nombre:");
    const apellido = prompt("Apellido:");
    const email = prompt("Email:");
    const password = prompt("Contraseña:");

    if (!nombre || !apellido || !email || !password) {
      alert("Todos los campos son obligatorios");
      return;
    }

    try {
      const res = await fetch("http://127.0.0.1:5000/api/usuarios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre,
          apellido,
          email,
          password,
        }),
      });

      if (!res.ok) throw new Error("Error al crear usuario");

      await fetchUsuarios();
      alert("Usuario creado correctamente");
    } catch (error) {
      console.error(error);
      alert("Error al crear usuario");
    }
  };

  // ✏️ EDITAR USUARIO (ADMIN)
  const editarUsuario = async (usuario: Usuario) => {
    const nuevoNombre = prompt("Nuevo nombre:", usuario.nombre);
    if (!nuevoNombre) return;

    try {
      const user = getUser();

      const res = await fetch(
        `http://127.0.0.1:5000/api/admin/usuarios/${usuario.id_usuario}`,
        {
          method: "PUT",
          headers: {
            ...getAuthHeaders(), // ✅ AÑADIDO
            "Content-Type": "application/json",
            role: String(user.role),
          },
          body: JSON.stringify({ nombre: nuevoNombre }),
        }
      );

      if (!res.ok) throw new Error("Error al actualizar");

      await fetchUsuarios();
      alert("Usuario actualizado");
    } catch (error) {
      console.error(error);
      alert("Error al editar");
    }
  };

  // 🗑️ ELIMINAR USUARIO (ADMIN)
  const eliminarUsuario = async (id: number) => {
    const confirmar = confirm("¿Seguro que quieres eliminar este usuario?");
    if (!confirmar) return;

    try {
      const user = getUser();

      const res = await fetch(
        `http://127.0.0.1:5000/api/admin/usuarios/${id}`,
        {
          method: "DELETE",
          headers: {
            ...getAuthHeaders(), // ✅ AÑADIDO
            role: String(user.role),
          },
        }
      );

      if (!res.ok) throw new Error("Error al eliminar");

      setUsuarios((prev) => prev.filter((u) => u.id_usuario !== id));
    } catch (error) {
      console.error(error);
      alert("Error al eliminar usuario");
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-lg">Cargando usuarios...</div>;
  }

  if (error) {
    return <div className="text-center py-12 text-red-600">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Usuarios</h1>
          <p className="text-muted-foreground">
            Administra los usuarios registrados
          </p>
        </div>

        <button
          onClick={crearUsuario}
          className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-2xl hover:bg-primary/90"
        >
          <UserPlus className="w-5 h-5" />
          Agregar Usuario
        </button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Usuarios ({usuarios.length})</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4">Usuario</th>
                  <th className="text-left p-4">Email</th>
                  <th className="text-left p-4">Departamento</th>
                  <th className="text-left p-4">Rol</th>
                  <th className="text-left p-4">Estado</th>
                  <th className="text-right p-4">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id_usuario} className="border-b hover:bg-gray-50">
                    <td className="p-4">
                      {u.nombre} {u.apellido}
                    </td>

                    <td className="p-4">{u.email}</td>

                    <td className="p-4">
                      {u.departamento || "No asignado"}
                    </td>

                    <td className="p-4">{u.rol}</td>

                    <td className="p-4">
                      <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs">
                        {u.estado}
                      </span>
                    </td>

                    <td className="p-4 text-right space-x-3">
                      <button
                        onClick={() => editarUsuario(u)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <Edit className="w-4 h-4 inline" />
                      </button>

                      <button
                        onClick={() => eliminarUsuario(u.id_usuario)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
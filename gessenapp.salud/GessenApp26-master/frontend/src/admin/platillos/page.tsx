import { useState, useEffect } from "react";
import { Card, CardContent } from "../../components/ui/card";
import { Edit, Trash2, Plus } from "lucide-react";
import { getAuthHeaders } from "../../utils/auth"; // ✅ AÑADIDO

interface Platillo {
  id_platillo: number;
  nombre_platillo: string;
  descripcion: string;
  nivel_glucemico: string;
  porcion_gramos: number;
  categoria: string;
  tiempo_preparacion: number;
  imagen_url: string;
}

export default function PlatillosPage() {
  const [platillos, setPlatillos] = useState<Platillo[]>([]);
  const [loading, setLoading] = useState(true);

  const [openModal, setOpenModal] = useState(false);
  const [modo, setModo] = useState<"crear" | "editar">("crear");
  const [platilloForm, setPlatilloForm] = useState<any>(null);
  const [imagenFile, setImagenFile] = useState<File | null>(null);

  // 🔄 OBTENER PLATILLOS
  const fetchPlatillos = async () => {
    try {
      const res = await fetch("http://127.0.0.1:5000/api/admin/platillos", {
        headers: {
          ...getAuthHeaders(), // ✅ AÑADIDO
          role: "1",
        },
      });

      if (!res.ok) throw new Error("Error cargando platillos");

      const data = await res.json();

      setPlatillos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setPlatillos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlatillos();
  }, []);

  // 🟢 CREAR
  const abrirCrear = () => {
    setModo("crear");
    setPlatilloForm({
      nombre_platillo: "",
      descripcion: "",
      nivel_glucemico: "",
      porcion_gramos: 0,
      categoria: "",
      tiempo_preparacion: 0,
      imagen_url: "",
    });
    setOpenModal(true);
  };

  // 🟡 EDITAR
  const abrirEditar = (platillo: Platillo) => {
    setModo("editar");
    setPlatilloForm(platillo);
    setOpenModal(true);
  };

  // 🗑️ ELIMINAR
  const eliminarPlatillo = async (id: number) => {
    if (!confirm("¿Eliminar este platillo?")) return;

    try {
      const res = await fetch(
        `http://127.0.0.1:5000/api/admin/platillos/${id}`,
        {
          method: "DELETE",
          headers: {
            ...getAuthHeaders(), // ✅ AÑADIDO
            role: "1",
          },
        }
      );

      if (!res.ok) throw new Error("Error eliminando");

      setPlatillos((prev) => prev.filter((p) => p.id_platillo !== id));
    } catch (error) {
      console.error(error);
      alert("Error al eliminar");
    }
  };

  // 💾 GUARDAR
  const guardarPlatillo = async () => {
    try {
      let imagenUrl = platilloForm.imagen_url;

      if (imagenFile) {
        imagenUrl = URL.createObjectURL(imagenFile);
      }

      const url =
        modo === "crear"
          ? "http://127.0.0.1:5000/api/platillos"
          : `http://127.0.0.1:5000/api/admin/platillos/${platilloForm.id_platillo}`;

      const method = modo === "crear" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: {
          ...getAuthHeaders(), // ✅ AÑADIDO
          "Content-Type": "application/json",
          role: "1",
        },
        body: JSON.stringify({
          ...platilloForm,
          imagen_url: imagenUrl,
        }),
      });

      if (!res.ok) throw new Error("Error guardando");

      await fetchPlatillos();
      setOpenModal(false);
    } catch (error) {
      console.error(error);
      alert("Error al guardar");
    }
  };

  if (loading)
    return <div className="text-center py-12">Cargando recetas...</div>;

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Gestión de Recetas</h1>

        <button
          onClick={abrirCrear}
          className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-2xl"
        >
          <Plus className="w-5 h-5" />
          Añadir Receta
        </button>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.isArray(platillos) &&
          platillos.map((p) => (
            <Card key={p.id_platillo}>
              <img
                src={p.imagen_url || "https://via.placeholder.com/400"}
                className="w-full h-52 object-cover"
              />

              <CardContent className="p-4 space-y-2">
                <h3 className="font-bold">{p.nombre_platillo}</h3>
                <p className="text-sm">{p.descripcion}</p>

                <div className="flex gap-2">
                  <button
                    onClick={() => abrirEditar(p)}
                    className="flex-1 border py-2 rounded-xl"
                  >
                    <Edit className="w-4 h-4 inline" /> Editar
                  </button>

                  <button
                    onClick={() => eliminarPlatillo(p.id_platillo)}
                    className="flex-1 text-red-600 border py-2 rounded-xl"
                  >
                    <Trash2 className="w-4 h-4 inline" /> Eliminar
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>

      {/* MODAL */}
      {openModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-2xl w-full max-w-lg space-y-4">
            <h2 className="text-xl font-bold">
              {modo === "crear" ? "Nueva Receta" : "Editar Receta"}
            </h2>

            <input
              placeholder="Nombre"
              className="w-full border p-2 rounded"
              value={platilloForm.nombre_platillo}
              onChange={(e) =>
                setPlatilloForm({
                  ...platilloForm,
                  nombre_platillo: e.target.value,
                })
              }
            />

            <textarea
              placeholder="Descripción"
              className="w-full border p-2 rounded"
              value={platilloForm.descripcion}
              onChange={(e) =>
                setPlatilloForm({
                  ...platilloForm,
                  descripcion: e.target.value,
                })
              }
            />

            <input
              placeholder="Nivel glucémico"
              className="w-full border p-2 rounded"
              value={platilloForm.nivel_glucemico}
              onChange={(e) =>
                setPlatilloForm({
                  ...platilloForm,
                  nivel_glucemico: e.target.value,
                })
              }
            />

            <input
              type="number"
              placeholder="Porción (g)"
              className="w-full border p-2 rounded"
              value={platilloForm.porcion_gramos}
              onChange={(e) =>
                setPlatilloForm({
                  ...platilloForm,
                  porcion_gramos: Number(e.target.value),
                })
              }
            />

            <input
              placeholder="Categoría"
              className="w-full border p-2 rounded"
              value={platilloForm.categoria}
              onChange={(e) =>
                setPlatilloForm({
                  ...platilloForm,
                  categoria: e.target.value,
                })
              }
            />

            <input
              type="number"
              placeholder="Tiempo preparación"
              className="w-full border p-2 rounded"
              value={platilloForm.tiempo_preparacion}
              onChange={(e) =>
                setPlatilloForm({
                  ...platilloForm,
                  tiempo_preparacion: Number(e.target.value),
                })
              }
            />

            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setImagenFile(e.target.files ? e.target.files[0] : null)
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
                onClick={guardarPlatillo}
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
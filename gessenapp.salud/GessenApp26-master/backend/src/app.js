import express from "express";
import cors from "cors";

import usuariosRoutes from "./routes/usuarios.routes.js";
import departamentosRoutes from "./routes/departamentos.routes.js";
import platillosRoutes from "./routes/platillos.routes.js";
import adminRoutes from "./routes/admin.js";        // ← Aquí lo importamos

const app = express();

app.use(cors());
app.use(express.json());

// Rutas
app.use("/api", departamentosRoutes);
app.use("/api", usuariosRoutes);
app.use("/api", platillosRoutes);
app.use("/api/admin", adminRoutes);   // ← Nueva ruta para admin

app.get("/", (req, res) => {
    res.send("Backend funcionando ✅");
});

app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

app.listen(5000, () => {
  console.log("🚀 Servidor corriendo en http://localhost:5000");
});
import express from "express";
import authAdmin from "../middlewares/authAdmin.js";
const router = express.Router();
import pool from "../config/database.js";

console.log("✅ RUTAS ADMIN CARGADAS");
console.log("📊 Ruta /dashboard cargada");

// =============================
// 👤 USUARIOS
// =============================

// 🔹 OBTENER USUARIOS
router.get("/usuarios",authAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        u.id_usuario,
        u.nombre,
        u.apellido,
        u.email,
        d.nombre_departamento as departamento,
        r.nombre_rol as rol,
        u.fecha_registro,
        CASE 
          WHEN u.fecha_registro > NOW() - INTERVAL '30 days' THEN 'Activo' 
          ELSE 'Inactivo' 
        END as estado
      FROM usuarios u
      LEFT JOIN departamentos d ON u.id_departamento = d.id_departamento
      LEFT JOIN roles r ON u.id_rol = r.id_rol
      ORDER BY u.fecha_registro DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener usuarios" });
  }
});

// 🗑️ ELIMINAR USUARIO
router.delete("/usuarios/:id", authAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      "DELETE FROM usuarios WHERE id_usuario = $1",
      [id]
    );

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al eliminar usuario" });
  }
});

// ✏️ EDITAR USUARIO
router.put("/usuarios/:id", authAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, apellido } = req.body;

    await pool.query(
      "UPDATE usuarios SET nombre = $1, apellido = $2 WHERE id_usuario = $3",
      [nombre, apellido, id]
    );

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al actualizar usuario" });
  }
});

// =============================
// 🍽️ PLATILLOS
// =============================

router.get("/platillos", authAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        id_platillo,
        nombre_platillo,
        descripcion,
        nivel_glucemico,
        porcion_gramos,
        categoria,
        tiempo_preparacion,
        imagen_url
      FROM platillos 
      ORDER BY fecha_creacion DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener platillos" });
  }
});

// ✏️ EDITAR PLATILLO
router.put("/platillos/:id", authAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nombre_platillo,
      descripcion,
      nivel_glucemico,
      porcion_gramos,
      categoria,
      tiempo_preparacion,
      imagen_url
    } = req.body;

    await pool.query(
      `UPDATE platillos SET 
        nombre_platillo = $1,
        descripcion = $2,
        nivel_glucemico = $3,
        porcion_gramos = $4,
        categoria = $5,
        tiempo_preparacion = $6,
        imagen_url = $7
       WHERE id_platillo = $8`,
      [
        nombre_platillo,
        descripcion,
        nivel_glucemico,
        porcion_gramos,
        categoria,
        tiempo_preparacion,
        imagen_url,
        id
      ]
    );

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al actualizar platillo" });
  }
});

// 🗑️ ELIMINAR PLATILLO
router.delete("/platillos/:id", authAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      "DELETE FROM platillos WHERE id_platillo = $1",
      [id]
    );

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al eliminar platillo" });
  }
});

// =============================
// 🛡️ ADMINISTRADORES
// =============================

router.get("/administradores", authAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        u.id_usuario,
        u.nombre,
        u.apellido,
        u.email,
        d.nombre_departamento as departamento,
        u.fecha_registro
      FROM usuarios u
      LEFT JOIN departamentos d ON u.id_departamento = d.id_departamento
      WHERE u.id_rol = 1
      ORDER BY u.fecha_registro DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener administradores" });
  }
});

// ➕ CREAR ADMIN
router.post("/administradores", authAdmin, async (req, res) => {
  try {
    const { nombre, apellido, email, password } = req.body;

    if (!nombre || !apellido || !email || !password) {
      return res.status(400).json({
        error: "Todos los campos son obligatorios"
      });
    }

    const existe = await pool.query(
      "SELECT * FROM usuarios WHERE email = $1",
      [email]
    );

    if (existe.rows.length > 0) {
      return res.status(400).json({
        error: "El usuario ya existe"
      });
    }

    await pool.query(
      `INSERT INTO usuarios 
      (nombre, apellido, email, password, id_rol, fecha_registro)
      VALUES ($1, $2, $3, $4, 1, NOW())`,
      [nombre, apellido, email, password]
    );

    res.json({
      success: true,
      message: "Administrador creado correctamente"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Error al crear administrador"
    });
  }
});

// ✏️ EDITAR ADMIN
router.put("/administradores/:id", authAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, apellido } = req.body;

    await pool.query(
      "UPDATE usuarios SET nombre = $1, apellido = $2 WHERE id_usuario = $3",
      [nombre, apellido, id]
    );

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al actualizar administrador" });
  }
});

// 🗑️ QUITAR ADMIN
router.delete("/administradores/:id", authAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      "UPDATE usuarios SET id_rol = 2 WHERE id_usuario = $1",
      [id]
    );

    res.json({
      success: true,
      message: "Administrador ahora es usuario normal"
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al cambiar rol" });
  }
});

// =============================
// 📊 DASHBOARD (CORREGIDO 🔥)
// =============================

router.get("/dashboard", async (req, res) => {
  try {
    // 🔥 SOLO USUARIOS NORMALES
    const usuarios = await pool.query(
      "SELECT COUNT(*) FROM usuarios WHERE id_rol = 2"
    );

    const administradores = await pool.query(
      "SELECT COUNT(*) FROM usuarios WHERE id_rol = 1"
    );

    const platillos = await pool.query(
      "SELECT COUNT(*) FROM platillos"
    );

    // 🔥 SOLO USUARIOS NORMALES ACTIVOS
    const activos = await pool.query(`
      SELECT COUNT(*) FROM usuarios
      WHERE id_rol = 2
      AND fecha_registro > NOW() - INTERVAL '30 days'
    `);

    res.json({
      totalUsuarios: usuarios.rows[0].count,
      totalAdmins: administradores.rows[0].count,
      totalPlatillos: platillos.rows[0].count,
      usuariosActivos: activos.rows[0].count,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error en dashboard" });
  }
});

// 📈 CRECIMIENTO (CORREGIDO 🔥)
router.get("/crecimiento-usuarios", authAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        TO_CHAR(fecha_registro, 'Mon') as mes,
        COUNT(*) as total
      FROM usuarios
      WHERE id_rol = 2
      GROUP BY mes
      ORDER BY MIN(fecha_registro)
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error obteniendo crecimiento" });
  }
});

// =============================
// 📊 PROGRESO
// =============================

router.post("/progreso", async (req, res) => {
  try {
    const { id_usuario, calorias } = req.body;

    await pool.query(
      "INSERT INTO progreso (id_usuario, calorias) VALUES ($1, $2)",
      [id_usuario, calorias]
    );

    res.json({ success: true });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error guardando progreso" });
  }
});

router.get("/progreso/:id", authAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT 
        calorias_consumidas,
        carbs_consumidos,
        proteinas_consumidas,
        fibra_consumida
      FROM historial_consumo
      WHERE id_usuario = $1`,
      [id]
    );

    const consumos = result.rows;

    if (consumos.length === 0) {
      return res.json({
        calorias: 0,
        registros: 0,
        promedio: 0,
        metricas: null
      });
    }

    // 🔥 TOTALES
    const totalCalorias = consumos.reduce(
      (acc, c) => acc + Number(c.calorias_consumidas || 0),
      0
    );

    const totalCarbs = consumos.reduce(
      (acc, c) => acc + Number(c.carbs_consumidos || 0),
      0
    );

    const totalProteina = consumos.reduce(
      (acc, c) => acc + Number(c.proteinas_consumidas || 0),
      0
    );

    const totalFibra = consumos.reduce(
      (acc, c) => acc + Number(c.fibra_consumida || 0),
      0
    );

    const registros = consumos.length;

    res.json({
      calorias: totalCalorias,
      registros,
      promedio: totalCalorias / registros,
      metricas: {
        carbohidratos: totalCarbs,
        proteina: totalProteina,
        fibra: totalFibra
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error obteniendo progreso" });
  }
});
router.post("/historial-consumo", async (req, res) => {
  try {
    const {
      id_usuario,
      id_platillo,
      meal_time,
      porcion,
      calorias,
      carbs,
      proteina,
      fibra
    } = req.body;

    const result = await pool.query(
      `INSERT INTO historial_consumo
      (
        id_usuario,
        id_platillo,
        fecha_consumo,
        porcion_consumida,
        meal_time,
        calorias_consumidas,
        carbs_consumidos,
        proteinas_consumidas,
        fibra_consumida
      )
      VALUES ($1,$2,NOW(),$3,$4,$5,$6,$7,$8)
      RETURNING id_historial`,
      [
        id_usuario,
        id_platillo,
        porcion,
        meal_time,
        calorias,
        carbs,
        proteina,
        fibra
      ]
    );

    res.json({ 
      success: true,
      id: result.rows[0].id_historial // 🔥 CLAVE
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error guardando consumo" });
  }
});
// ❌ ELIMINAR CONSUMO
router.delete("/historial-consumo/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      "DELETE FROM historial_consumo WHERE id_historial = $1",
      [id]
    );

    res.json({ success: true });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error eliminando consumo" });
  }
});
router.get("/historial-consumo/:id", authAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    console.log("ID QUE LLEGA:", id); // 👈 AQUI

    const result = await pool.query(
      `SELECT * FROM historial_consumo WHERE id_usuario = $1`,
      [id]
    );

    console.log("DATOS DB:", result.rows); // 👈 AQUI

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error obteniendo historial" });
  }
});
export default router;
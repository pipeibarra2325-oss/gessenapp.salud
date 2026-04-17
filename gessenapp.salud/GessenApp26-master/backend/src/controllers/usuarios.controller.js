import pool from "../config/database.js";
import jwt from "jsonwebtoken";   // ← Import correcto para ES Modules

export const obtenerUsuarios = async (req, res) => {
  try {
    const resultado = await pool.query("SELECT * FROM usuarios");
    res.json(resultado.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error en la base de datos" });
  }
};

export const crearUsuario = async (req, res) => {
  try {
    const {
      nombre,
      apellido,
      email,
      password,
      genero,
      telefono,
      fecha_nacimiento,
      estatura,
      peso,
      id_departamento
    } = req.body;

    console.log("🔥 CREANDO USUARIO NUEVO");

    // Limpiar email
    const emailLimpio = email.trim().toLowerCase();

    // Determinar si es administrador
    const esAdmin = emailLimpio.endsWith("@gessenapp.salud.co");

    // ✅ ROL CORRECTO según tu base de datos:
    // id_rol 1 = Administrador
    // id_rol 2 = Usuario normal
    const id_rol = esAdmin ? 1 : 2;

    console.log("EMAIL:", emailLimpio);
    console.log("ES ADMIN:", esAdmin);
    console.log("ROL ASIGNADO:", id_rol, esAdmin ? "(Administrador)" : "(Usuario normal)");

    const query = `
      INSERT INTO usuarios (
        nombre,
        apellido,
        email,
        password,
        genero,
        telefono,
        fecha_nacimiento,
        estatura,
        peso,
        id_departamento,
        id_rol,
        fecha_registro
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
      RETURNING *;
    `;

    const valores = [
      nombre,
      apellido,
      emailLimpio,
      password,
      genero,
      telefono,
      fecha_nacimiento,
      estatura,
      peso,
      id_departamento,
      id_rol
    ];

    const resultado = await pool.query(query, valores);

    res.status(201).json({
      success: true,
      message: "Usuario creado exitosamente",
      usuario: resultado.rows[0]
    });

  } catch (error) {
    console.error("Error al crear usuario:", error);

    if (error.code === '23505' && error.detail?.includes('email')) {
      return res.status(409).json({
        error: "El correo electrónico ya está registrado",
        message: "Por favor usa otro correo electrónico"
      });
    }

    res.status(500).json({
      error: "Error al registrar usuario. Inténtalo de nuevo."
    });
  }
};

export const loginUsuario = async (req, res) => {
  try {
    let { email, password } = req.body;

    // Limpiar email
    email = email.trim().toLowerCase();

    if (!email || !password) {
      return res.status(400).json({ 
        error: "Email y contraseña son obligatorios" 
      });
    }

    const query = `
      SELECT 
        u.id_usuario, 
        u.nombre, 
        u.apellido, 
        u.email, 
        u.telefono, 
        u.genero,
        u.estatura, 
        u.peso, 
        u.fecha_nacimiento,
        u.id_rol,
        d.nombre_departamento as departamento
      FROM usuarios u
      LEFT JOIN departamentos d 
        ON u.id_departamento = d.id_departamento
      WHERE u.email = $1 AND u.password = $2;
    `;

    const resultado = await pool.query(query, [email, password]);

    if (resultado.rows.length === 0) {
      return res.status(401).json({
        error: "Credenciales incorrectas",
        message: "El email o la contraseña son incorrectos"
      });
    }

    const usuario = resultado.rows[0];

    // 🔥 GENERAR TOKEN JWT
    const token = jwt.sign(
      {
        id_usuario: usuario.id_usuario,
        email: usuario.email,
        id_rol: usuario.id_rol,           // ← Necesario para el middleware authAdmin
        nombre: usuario.nombre
      },
      "tu_secreto",                       // ← **CAMBIAR** por el mismo secreto que usas en authAdmin.js
      { expiresIn: "8h" }
    );

    console.log(`✅ Login exitoso → ${usuario.email} | Rol: ${usuario.id_rol} | Token generado`);

    // ✅ RESPUESTA COMPLETA QUE ESPERA EL FRONTEND
    res.status(200).json({
      success: true,
      token: token,                       // ← Este campo es OBLIGATORIO
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        telefono: usuario.telefono,
        genero: usuario.genero,
        estatura: usuario.estatura,
        peso: usuario.peso,
        fecha_nacimiento: usuario.fecha_nacimiento,
        id_rol: usuario.id_rol,
        departamento: usuario.departamento
      }
    });

  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ 
      error: "Error interno del servidor" 
    });
  }
};
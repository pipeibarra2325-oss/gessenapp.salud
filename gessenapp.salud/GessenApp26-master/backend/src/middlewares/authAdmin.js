import jwt from "jsonwebtoken";

export default function authAdmin(req, res, next) {
  try {
    const authHeader = req.headers["authorization"];

    console.log("🔐 HEADER recibido:", authHeader);

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ 
        error: "No autorizado - Token no proporcionado o formato inválido" 
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, "tu_secreto"); // ← Debe ser el MISMO secreto que usas en login

    console.log("✅ TOKEN DECODIFICADO:", decoded);

    // 🔥 CORREGIDO: usa id_rol (como está en tu base de datos)
    if (decoded.id_rol !== 1) {
      return res.status(403).json({ 
        error: "Acceso denegado: se requiere rol de administrador (id_rol = 1)" 
      });
    }

    req.user = decoded;
    next();

  } catch (error) {
    console.error("❌ Error en authAdmin:", error.message);
    
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token expirado" });
    }
    
    res.status(401).json({ error: "Token inválido o expirado" });
  }
}
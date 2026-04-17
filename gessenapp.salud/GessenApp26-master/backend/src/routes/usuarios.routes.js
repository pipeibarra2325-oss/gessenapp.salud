import express from "express";
import { obtenerUsuarios, crearUsuario, loginUsuario } from "../controllers/usuarios.controller.js";

const router = express.Router();

router.get("/usuarios", obtenerUsuarios);
router.post("/usuarios", crearUsuario);
router.post("/login", loginUsuario);

export default router;
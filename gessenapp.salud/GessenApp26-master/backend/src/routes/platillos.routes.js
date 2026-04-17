import express from "express";
import { obtenerPlatillos } from "../controllers/platillos.controller.js";

const router = express.Router();

router.get("/platillos", obtenerPlatillos);

export default router;
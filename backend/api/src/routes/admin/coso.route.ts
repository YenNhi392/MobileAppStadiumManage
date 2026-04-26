import { Router } from "express";
// Import controller
import * as cosoController from "../../controllers/admin/coso.controller";

const router = Router();

// Dinh nghia cac API cho co so
router.get("/", cosoController.getDanhSach);
router.post("/", cosoController.themCoso);
router.put("/:id", cosoController.suaCoso);
router.delete("/:id", cosoController.xoaCoso);

export default router;

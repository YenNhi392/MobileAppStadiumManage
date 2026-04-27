import { Router } from "express";
// Import controller
import * as cosoController from "../../controllers/superadmin/coso.controller";

const router = Router();

// Dinh nghia API lay danh sach co so
router.get("/", cosoController.getDanhSach);

// Dinh nghia API them moi co so
router.post("/", cosoController.themCoso);

// Dinh nghia API cap nhat thong tin co so
router.put("/:id", cosoController.suaCoso);

// Dinh nghia API xoa co so
router.delete("/:id", cosoController.xoaCoso);

export default router;

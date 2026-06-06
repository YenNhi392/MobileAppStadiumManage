import { Router } from "express";
import * as sanController from "../../controllers/manager/san.controller";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(requireAuth);

// Dinh nghia API lay danh sach san
router.get("/", sanController.getDanhSach);

// Dinh nghia API lay thong ke
router.get("/thong-ke", sanController.getThongKe);

// Dinh nghia API lay chi tiet 1 san theo masan
router.get("/:id", sanController.getChiTiet);

// Dinh nghia API them moi san
router.post("/", sanController.themSan);

// Dinh nghia API cap nhat san
router.put("/:id", sanController.suaSan);

// Dinh nghia API xoa san
router.delete("/:id", sanController.xoaSan);

export default router;

import { Router } from "express";
// Import controller
import * as cosoController from "../../controllers/superadmin/coso.controller";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(requireAuth);

// Dinh nghia API lay danh sach co so
router.get("/", cosoController.getDanhSach);

router.get("/sports", cosoController.getDanhSachLoaiTheThao);
router.get("/facility-sports", cosoController.getDanhSachLoaiTheThaoTheoCoSo);
router.get("/:id/courts", cosoController.getDanhSachSanTheoCoSo);
router.get("/:id", cosoController.getChiTiet);
router.post("/", cosoController.themCoso);

// Dinh nghia API cap nhat thong tin co so
router.put("/:id", cosoController.suaCoso);

// Dinh nghia API xoa co so
router.delete("/:id", cosoController.xoaCoso);

router.post('/search-availability', cosoController.searchSanTrong);

export default router;

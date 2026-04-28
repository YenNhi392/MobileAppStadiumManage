import { Router } from "express";
// Import controller
import * as cosoController from "../../controllers/superadmin/coso.controller";

const router = Router();

// Dinh nghia cac API cho co so
router.get("/", cosoController.getDanhSach);
router.get("/sports", cosoController.getDanhSachLoaiTheThao);
router.get("/facility-sports", cosoController.getDanhSachLoaiTheThaoTheoCoSo);
router.get("/:id/courts", cosoController.getDanhSachSanTheoCoSo);
router.post("/", cosoController.themCoso);
router.put("/:id", cosoController.suaCoso);
router.delete("/:id", cosoController.xoaCoso);

export default router;

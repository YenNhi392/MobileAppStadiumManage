import express from "express";
import * as hangkhachhangController from "../../controllers/superadmin/hangkhachhang.controller";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", hangkhachhangController.layDanhSachHang);
router.get("/:id", hangkhachhangController.layChiTietHang);
router.post("/", hangkhachhangController.themHangMoi);
router.put("/:id", hangkhachhangController.capNhatHang);
router.delete("/:id", hangkhachhangController.xoaHang);

export default router;

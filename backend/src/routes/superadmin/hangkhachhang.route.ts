import express from "express";
import * as hangkhachhangController from "../../controllers/superadmin/hangkhachhang.controller";

const router = express.Router();

router.get("/", hangkhachhangController.layDanhSachHang);
router.get("/:id", hangkhachhangController.layChiTietHang);
router.post("/", hangkhachhangController.themHangMoi);
router.put("/:id", hangkhachhangController.capNhatHang);
router.delete("/:id", hangkhachhangController.xoaHang);

export default router;

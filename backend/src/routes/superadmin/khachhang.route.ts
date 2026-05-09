import express from "express";
import * as khachhangController from "../../controllers/superadmin/khachhang.controller";

const router = express.Router();

router.get("/", khachhangController.layDanhSachKhachHang);
router.get("/:id", khachhangController.layChiTietKhachHang);
router.post("/", khachhangController.themKhachHang);
router.put("/:id", khachhangController.capNhatKhachHang);
router.delete("/:id", khachhangController.xoaKhachHang);

export default router;

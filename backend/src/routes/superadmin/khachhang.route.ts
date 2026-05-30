import express from "express";
import * as khachhangController from "../../controllers/superadmin/khachhang.controller";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

//router.post("/dong-bo", khachhangController.dongBoTatCaKhachHang);
router.get("/", khachhangController.layDanhSachKhachHang);
router.get("/:id", khachhangController.layChiTietKhachHang);
router.post("/", khachhangController.themKhachHang);
router.put("/:id", khachhangController.capNhatKhachHang);
router.delete("/:id", khachhangController.xoaKhachHang);
router.post("/:id/tich-luy", khachhangController.tichLuyVaXetHang);

export default router;

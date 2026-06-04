import { Router } from "express";
import * as hoatdongController from "../../controllers/admin/hoatdong.controller";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/", hoatdongController.getHoatDong);
router.get("/:id", hoatdongController.getChiTietPhieuThue);
router.post("/:id/cho-thue-dungcu", hoatdongController.choThueDungCu);
router.post("/:id/tra-dungcu", hoatdongController.traDungCu);
router.post("/:id/thanh-toan-phat-sinh", hoatdongController.thanhToanPhatSinh);

export default router;

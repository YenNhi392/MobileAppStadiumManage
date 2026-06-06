import { Router } from "express";
import * as hoatdongController from "../../controllers/manager/hoatdong.controller";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/", hoatdongController.getHoatDong);
router.get("/:id", hoatdongController.getChiTietPhieuThue);
router.post("/:id/cho-thue-dungcu", hoatdongController.choThueDungCu);
router.post("/:id/tra-dungcu", hoatdongController.traDungCu);
router.post("/:id/thanh-toan-phat-sinh", hoatdongController.thanhToanPhatSinh);
router.post("/:id/thanh-toan-phat-sinh/payment", hoatdongController.taoThanhToanPhatSinh);
router.get("/:id/thanh-toan-phat-sinh/payment-status", hoatdongController.getTrangThaiThanhToanPhatSinh);
router.post("/:id/thanh-toan-phat-sinh/payment/recreate", hoatdongController.taoLaiThanhToanPhatSinh);

export default router;

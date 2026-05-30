import { Router } from "express";
import * as doanhthuController from "../../controllers/superadmin/doanhthu.controller";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/", doanhthuController.getTongQuan);
router.get("/hoadon", doanhthuController.getDanhSachHoaDon);
router.get("/hoadon/:id", doanhthuController.getChiTietHoaDon);

export default router;

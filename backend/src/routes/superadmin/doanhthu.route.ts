import { Router } from "express";
import * as doanhthuController from "../../controllers/superadmin/doanhthu.controller";
import * as baocaoController from "../../controllers/baocao.controller";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/", doanhthuController.getTongQuan);
router.get("/hoadon", doanhthuController.getDanhSachHoaDon);
router.get("/hoadon/:id", doanhthuController.getChiTietHoaDon);

// Báo cáo doanh thu
router.get("/baocao", baocaoController.getAll);
router.get("/baocao/preview", baocaoController.preview);
router.post("/baocao/lap", baocaoController.lapBaoCao);
router.delete("/baocao/:id", baocaoController.xoaBaoCao);

export default router;

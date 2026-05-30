import { Router } from "express";
import * as sanController from "../../controllers/admin/san.controller";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(requireAuth);

// SuperAdmin reuses admin san controllers — same CRUD, guarded by auth
router.get("/", sanController.getDanhSach);
router.get("/thong-ke", sanController.getThongKe);
router.get("/:id", sanController.getChiTiet);
router.post("/", sanController.themSan);
router.put("/:id", sanController.suaSan);
router.delete("/:id", sanController.xoaSan);

export default router;

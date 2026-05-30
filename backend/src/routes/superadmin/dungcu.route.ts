import { Router } from "express";
import * as dungcuController from "../../controllers/superadmin/dungcu.controller";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/", dungcuController.getDanhSach);
router.get("/:id", dungcuController.getChiTiet);
router.post("/", dungcuController.themDungCu);
router.put("/:id", dungcuController.capNhatDungCu);
router.delete("/:id", dungcuController.xoaDungCu);

export default router;

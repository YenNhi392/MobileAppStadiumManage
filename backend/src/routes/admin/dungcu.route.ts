import { Router } from "express";
import * as dungcuController from "../../controllers/admin/dungcu.controller";

const router = Router();

router.get("/thong-ke", dungcuController.getThongKeDungCu);
router.get("/loai", dungcuController.getAllLoaiDungCu);
router.get("/", dungcuController.getAllDungCu);
router.get("/:id", dungcuController.getDungCuById);
router.post("/", dungcuController.createDungCu);
router.put("/:id", dungcuController.updateDungCu);
router.patch("/:id", dungcuController.updateDungCu);
router.delete("/:id", dungcuController.deleteDungCu);

export default router;

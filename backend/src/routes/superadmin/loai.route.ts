import { Router } from "express";
import * as loaiController from "../../controllers/superadmin/loai.controller";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const loaiTheThaoRouter = Router();
loaiTheThaoRouter.use(requireAuth);
loaiTheThaoRouter.get("/", loaiController.getLoaiTheThao);
loaiTheThaoRouter.post("/", loaiController.themLoaiTheThao);
loaiTheThaoRouter.put("/:id", loaiController.capNhatLoaiTheThao);
loaiTheThaoRouter.delete("/:id", loaiController.xoaLoaiTheThao);

const loaiDungCuRouter = Router();
loaiDungCuRouter.use(requireAuth);
loaiDungCuRouter.get("/", loaiController.getLoaiDungCu);
loaiDungCuRouter.post("/", loaiController.themLoaiDungCu);
loaiDungCuRouter.put("/:id", loaiController.capNhatLoaiDungCu);
loaiDungCuRouter.delete("/:id", loaiController.xoaLoaiDungCu);

export { loaiTheThaoRouter, loaiDungCuRouter };

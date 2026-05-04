import { Router } from "express";
import * as datSanController from "../../controllers/customer/datsan.controller";

const router = Router();

// Lấy tất cả sân cho 1 ngày
router.get("/tat-ca-san", datSanController.layToanBoSanVaKhungGio);

// Lấy sân theo từng khung giờ cụ thể
router.get("/:masan/khunggio", datSanController.layDanhSachKhungGio);

export default router;

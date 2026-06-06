import { Router } from 'express';
import * as phieuTraController from '../../controllers/manager/phieutra.controller';
import { requireAuth } from '../../middlewares/auth.middleware.js';

const router = Router();

router.use(requireAuth);

// Chỉ xem (read-only): không có POST / PUT / DELETE
router.get('/', phieuTraController.getDanhSach);
router.get('/:id', phieuTraController.getChiTiet);

export default router;

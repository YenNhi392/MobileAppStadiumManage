import { Router } from 'express';
import * as phieuNhapController from '../../controllers/manager/phieunhap.controller';
import { requireAuth } from '../../middlewares/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', phieuNhapController.getDanhSach);
router.get('/:id', phieuNhapController.getChiTiet);
router.post('/', phieuNhapController.themPhieuNhap);
router.delete('/:id', phieuNhapController.xoaPhieuNhap);

export default router;

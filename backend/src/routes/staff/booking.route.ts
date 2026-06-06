import express from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import {
  createPhieuThueByStaff,
  getPaymentStatusByStaff,
  recreatePaymentByStaff,
  timKhachHang,
} from '../../controllers/staff/booking.controller.js';

const router = express.Router();

router.use(requireAuth);
router.get('/khachhang', timKhachHang);
router.post('/', createPhieuThueByStaff);
router.get('/:maphieuthue/payment-status', getPaymentStatusByStaff);
router.post('/:maphieuthue/payment/recreate', recreatePaymentByStaff);

export default router;

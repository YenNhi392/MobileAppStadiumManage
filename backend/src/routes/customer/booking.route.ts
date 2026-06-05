import express from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import {
  cancelBooking,
  createPhieuThue,
  getDetail,
  getHistory,
  getPaymentStatus,
  recreatePayment,
} from '../../controllers/customer/booking.controller.js';

const router = express.Router();

router.use(requireAuth);
router.post('/', createPhieuThue);
router.get('/history', getHistory);
router.get('/:maphieuthue/payment-status', getPaymentStatus);
router.post('/:maphieuthue/payment/recreate', recreatePayment);
router.get('/:maphieuthue', getDetail);
router.put('/:maphieuthue/cancel', cancelBooking);

export default router;

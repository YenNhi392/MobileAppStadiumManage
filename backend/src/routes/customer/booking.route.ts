import express from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import {
  createPhieuThue,
  getHistory,
  getDetail,
  cancelBooking,
} from '../../controllers/customer/booking.controller.js';

const router = express.Router();

router.use(requireAuth);

router.post('/', createPhieuThue);
router.get('/history', getHistory);
router.get('/:maphieuthue', getDetail);
router.put('/:maphieuthue/cancel', cancelBooking);

export default router;

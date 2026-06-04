import express from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import {
  createPhieuThueByStaff,
  timKhachHang,
} from '../../controllers/staff/booking.controller.js';

const router = express.Router();

router.use(requireAuth);

// GET /staff/booking/khachhang?q=... — tra khách theo SĐT hoặc tên
router.get('/khachhang', timKhachHang);

// POST /staff/booking — staff tạo phiếu thuê hộ khách
router.post('/', createPhieuThueByStaff);

export default router;

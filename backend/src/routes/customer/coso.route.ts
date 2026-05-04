import express from 'express';
import { layDanhSachCoSo } from '../../controllers/customer/coso.controller';

const router = express.Router();

// Định nghĩa đường dẫn GET /
router.get('/', layDanhSachCoSo);

export default router;
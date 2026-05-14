import express from 'express';
import { layDanhSachCoSo, timKiemCoSo } from '../../controllers/customer/coso.controller';

const router = express.Router();

router.get('/', layDanhSachCoSo);
router.get('/search', timKiemCoSo);

export default router;
import express from 'express';
import { layDanhSachDungCu } from '../../controllers/customer/dungcu.controller';

const router = express.Router();

router.get('/', layDanhSachDungCu);

export default router;
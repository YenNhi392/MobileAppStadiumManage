import express from 'express';
import * as loaithethaoController from '../../controllers/admin/loaithethao.controller';

const router = express.Router();

router.get('/', loaithethaoController.layDanhSachLoaiTheThao);
router.get('/:id', loaithethaoController.layChiTietLoaiTheThao);
router.post('/', loaithethaoController.themLoaiTheThao);
router.put('/:id', loaithethaoController.capNhatLoaiTheThao);
router.delete('/:id', loaithethaoController.xoaLoaiTheThao);

export default router;
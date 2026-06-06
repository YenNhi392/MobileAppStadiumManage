import express from 'express';
import {
  payosCancelPage,
  payosReturnPage,
} from '../../controllers/general/payment.controller.js';

const router = express.Router();

router.get('/payos/return', payosReturnPage);
router.get('/payos/cancel', payosCancelPage);

export default router;

import express from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { getDungCu } from '../../controllers/customer/dungcu.controller.js';

const router = express.Router();

router.use(requireAuth);
router.get('/', getDungCu);

export default router;

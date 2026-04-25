import { Router } from 'express';
import { loginController, meController } from '../../controllers/general/auth.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';

export const authRoutes = Router();

authRoutes.post('/login', loginController);
authRoutes.get('/me', requireAuth, meController);

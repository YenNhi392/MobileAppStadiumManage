import { Router } from 'express';
import {
  changeMyPasswordController,
  loginController,
  meController,
  registerController,
  updateMeController,
} from '../../controllers/general/auth.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';

export const authRoutes = Router();

authRoutes.post('/register', registerController);
authRoutes.post('/login', loginController);
authRoutes.get('/me', requireAuth, meController);
authRoutes.patch('/me', requireAuth, updateMeController);
authRoutes.patch('/me/change-password', requireAuth, changeMyPasswordController);

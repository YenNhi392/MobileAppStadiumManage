import { Router } from 'express';
import {
  createAdminAccountController,
  deleteAdminAccountController,
  getAdminAccountDetailController,
  listAdminAccountsController,
  updateAdminAccountController,
} from '../../controllers/admin/adminaccount.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';

export const adminAccountRoutes = Router();

adminAccountRoutes.use(requireAuth);
adminAccountRoutes.post('/', createAdminAccountController);
adminAccountRoutes.get('/', listAdminAccountsController);
adminAccountRoutes.get('/:userid', getAdminAccountDetailController);
adminAccountRoutes.patch('/:userid', updateAdminAccountController);
adminAccountRoutes.delete('/:userid', deleteAdminAccountController);

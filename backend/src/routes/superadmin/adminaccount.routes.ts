import { Router } from 'express';
import {
  createAdminAccountController,
  deleteAdminAccountController,
  getAdminAccountDetailController,
  listAdminAccountsController,
  updateAdminAccountController,
} from '../../controllers/superadmin/adminaccount.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';

export const superAdminAdminAccountRoutes = Router();

superAdminAdminAccountRoutes.use(requireAuth);
superAdminAdminAccountRoutes.post('/', createAdminAccountController);
superAdminAdminAccountRoutes.get('/', listAdminAccountsController);
superAdminAdminAccountRoutes.get('/:userid', getAdminAccountDetailController);
superAdminAdminAccountRoutes.patch('/:userid', updateAdminAccountController);
superAdminAdminAccountRoutes.delete('/:userid', deleteAdminAccountController);

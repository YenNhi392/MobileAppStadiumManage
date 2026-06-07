import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { getThamSo, updateThamSo } from '../../controllers/admin/thamso.controller.js';

const requireRole = (roles: string[]) => (req: Request, res: Response, next: NextFunction) => {
  if (!req.authUser || !roles.includes(req.authUser.role || '')) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  next();
};

const thamsoRouter = Router();

thamsoRouter.get('/', requireAuth, getThamSo);
thamsoRouter.post('/', requireAuth, requireRole(['superadmin', 'admin']), updateThamSo);

export default thamsoRouter;

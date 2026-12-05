import { Router } from 'express';
import {
  getAdminOverview,
  listAdminProofs,
  listAdminUsers,
  listEmailAuditLog,
  verifyProof,
} from '../controllers/adminController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, requireRoles('admin'));

router.get('/overview', getAdminOverview);
router.get('/proofs', listAdminProofs);
router.patch('/proofs/:id/verify', verifyProof);
router.get('/users', listAdminUsers);
router.get('/emails', listEmailAuditLog);

export default router;

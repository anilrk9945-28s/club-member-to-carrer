import { Router } from 'express';
import {
  createPosition,
  deletePosition,
  expressPositionInterest,
  listPositions,
  updatePosition,
} from '../controllers/positionController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', listPositions);
router.post('/', authenticate, requireRoles('admin', 'club_head'), createPosition);
router.put('/:id', authenticate, requireRoles('admin', 'club_head'), updatePosition);
router.delete('/:id', authenticate, requireRoles('admin', 'club_head'), deletePosition);
router.post('/:id/interest', authenticate, requireRoles('student'), expressPositionInterest);

export default router;

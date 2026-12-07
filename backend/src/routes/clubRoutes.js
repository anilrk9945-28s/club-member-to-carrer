import { Router } from 'express';
import {
  createClub,
  deleteClub,
  getClubById,
  listClubs,
  updateClub,
} from '../controllers/clubController.js';
import { authenticate, optionalAuthenticate, requireRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuthenticate, listClubs);
router.get('/:id', optionalAuthenticate, getClubById);
router.post('/', authenticate, requireRoles('admin'), createClub);
router.put('/:id', authenticate, requireRoles('admin', 'club_head'), updateClub);
router.delete('/:id', authenticate, requireRoles('admin'), deleteClub);

export default router;

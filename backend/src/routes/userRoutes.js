import { Router } from 'express';
import {
  getUserAvatar,
  listUsers,
  toggleMySkill,
  updateMyProfile,
  uploadMyAvatar,
} from '../controllers/userController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';
import { uploadAvatarMiddleware } from '../middleware/upload.js';

const router = Router();

router.get('/', authenticate, requireRoles('admin', 'club_head'), listUsers);
router.patch('/me', authenticate, updateMyProfile);
router.put('/me/skills', authenticate, toggleMySkill);
router.post('/me/avatar', authenticate, uploadAvatarMiddleware.single('avatar'), uploadMyAvatar);
router.get('/:id/avatar', getUserAvatar);

export default router;

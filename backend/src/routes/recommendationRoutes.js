import { Router } from 'express';
import {
  getClubRecommendations,
  getMyRecommendations,
  markStudentReviewed,
  updateRecommendationStatus,
} from '../controllers/recommendationController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

const router = Router();

router.get('/me', authenticate, requireRoles('student'), getMyRecommendations);
router.get('/club/:clubId', authenticate, requireRoles('club_head', 'admin'), getClubRecommendations);
router.patch('/status', authenticate, requireRoles('club_head', 'admin'), updateRecommendationStatus);
router.post('/review', authenticate, requireRoles('club_head', 'admin'), markStudentReviewed);

export default router;

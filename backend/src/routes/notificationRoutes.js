import { Router } from 'express';
import {
  clearReadNotifications,
  listMyActivities,
  listMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../controllers/notificationController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, listMyNotifications);
router.patch('/read-all', authenticate, markAllNotificationsRead);
router.delete('/clear-read', authenticate, clearReadNotifications);
router.patch('/:id/read', authenticate, markNotificationRead);
router.get('/activities', authenticate, listMyActivities);

export default router;

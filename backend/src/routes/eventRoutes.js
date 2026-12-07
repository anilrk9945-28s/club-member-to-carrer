import { Router } from 'express';
import {
  createEvent,
  deleteEvent,
  listEvents,
  toggleEventRegistration,
  updateEvent,
} from '../controllers/eventController.js';
import { authenticate, optionalAuthenticate, requireRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuthenticate, listEvents);
router.post('/', authenticate, requireRoles('admin'), createEvent);
router.put('/:id', authenticate, requireRoles('admin'), updateEvent);
router.delete('/:id', authenticate, requireRoles('admin'), deleteEvent);
router.post('/:id/register', authenticate, requireRoles('student'), toggleEventRegistration);

export default router;

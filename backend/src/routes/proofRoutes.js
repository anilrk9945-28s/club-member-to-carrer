import { Router } from 'express';
import {
  deleteProof,
  getProtectedProofFile,
  listProofs,
  listStudentProofs,
  uploadProof,
} from '../controllers/proofController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';
import { uploadProofMiddleware } from '../middleware/upload.js';

const router = Router();

router.get('/', authenticate, listProofs);
router.get('/student/:studentId', authenticate, listStudentProofs);
router.post(
  '/',
  authenticate,
  requireRoles('student'),
  uploadProofMiddleware.single('file'),
  uploadProof
);
router.get('/:id/file', authenticate, getProtectedProofFile);
router.delete('/:id', authenticate, deleteProof);

export default router;

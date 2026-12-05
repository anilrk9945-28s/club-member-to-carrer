import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import { env } from '../config/env.js';
import { Activity } from '../models/Activity.js';
import { Club } from '../models/Club.js';
import { Notification } from '../models/Notification.js';
import { TalentProof } from '../models/TalentProof.js';
import { User } from '../models/User.js';
import { sendEmailAlert } from '../services/emailService.js';
import { canViewerAccessProof } from '../services/recommendationService.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { PROOF_TYPES, SKILL_TAGS } from '../utils/constants.js';

const createProofSchema = z.object({
  type: z.enum(PROOF_TYPES),
  title: z.string().trim().min(2, 'Proof title is required.'),
  skillTag: z.enum(SKILL_TAGS),
  organization: z.string().trim().optional(),
  description: z.string().trim().optional(),
  fileName: z.string().trim().optional(),
  fileMime: z.string().trim().optional(),
});

export const listProofs = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = {};
  if (status && status !== 'all') {
    query.status = status;
  }

  if (req.user.role === 'admin') {
    const proofs = await TalentProof.find(query).sort({ createdAt: -1 });
    return res.json({ ok: true, data: { proofs } });
  }

  if (req.user.role === 'student') {
    query.userId = req.user.id;
    const proofs = await TalentProof.find(query).sort({ createdAt: -1 });
    return res.json({ ok: true, data: { proofs } });
  }

  if (req.user.role === 'club_head') {
    if (!req.user.managedClubId) {
      return res.json({ ok: true, data: { proofs: [] } });
    }
    const club = await Club.findOne({ id: req.user.managedClubId });
    if (!club) {
      return res.json({ ok: true, data: { proofs: [] } });
    }
    query.skillTag = { $in: club.tags };
    const proofs = await TalentProof.find(query).sort({ createdAt: -1 });
    return res.json({ ok: true, data: { proofs } });
  }

  throw new AppError(403, 'Unauthorized role.');
});

export const listStudentProofs = asyncHandler(async (req, res) => {
  const { studentId } = req.params;

  // Students can only view their own proofs, never another student's proofs
  if (req.user.role === 'student' && req.user.id !== studentId) {
    throw new AppError(
      403,
      'Privacy rule: students cannot access another student’s uploaded talent proofs.'
    );
  }

  const allStudentProofs = await TalentProof.find({ userId: studentId }).sort({ createdAt: -1 });
  const clubs = await Club.find({});

  const authorized = allStudentProofs.filter((proof) =>
    canViewerAccessProof(req.user, proof, clubs)
  );

  res.json({
    ok: true,
    data: {
      proofs: authorized,
      hiddenCount: Math.max(0, allStudentProofs.length - authorized.length),
    },
  });
});

export const uploadProof = asyncHandler(async (req, res) => {
  const input = createProofSchema.parse(req.body);
  const file = req.file;

  if (!file && !input.fileName) {
    throw new AppError(400, 'Please attach a certificate, video, or audio file.');
  }

  const proofId = `proof-${Date.now()}`;
  const resolvedFileName = file ? file.originalname : input.fileName;
  const resolvedMime = file ? file.mimetype : input.fileMime || 'application/octet-stream';

  const proof = await TalentProof.create({
    id: proofId,
    userId: req.user.id,
    type: input.type,
    title: input.title,
    skillTag: input.skillTag,
    organization: input.organization,
    description: input.description,
    fileName: resolvedFileName,
    storedFileName: file ? file.filename : undefined,
    fileUrl: `/api/proofs/${proofId}/file`,
    fileMime: resolvedMime,
    fileSize: file ? file.size : undefined,
    uploadedAt: new Date().toISOString().slice(0, 10),
    status: 'pending',
  });

  // Automatically add skillTag to student's skills & interests if missing
  if (!req.user.skills.includes(input.skillTag)) {
    req.user.skills.push(input.skillTag);
    if (!req.user.interests.includes(input.skillTag)) {
      req.user.interests.push(input.skillTag);
    }
    await req.user.save();
  }

  const label =
    input.type === 'certificate'
      ? 'Certificate'
      : input.type === 'video'
        ? 'Talent video'
        : 'Voice recording';

  await Activity.create({
    id: `act-${Date.now()}`,
    userId: req.user.id,
    title: `${label} uploaded`,
    detail: `"${proof.title}" (${input.skillTag}) submitted for Admin verification.`,
    timestamp: 'Just now',
    category: 'proof',
  });

  const admins = await User.find({ role: 'admin' });
  if (admins.length > 0) {
    await Notification.insertMany(
      admins.map((admin) => ({
        id: `notif-admin-${Date.now()}-${admin.id}`,
        userId: admin.id,
        type: 'new_submission',
        title: 'New talent proof submitted',
        message: `${req.user.name} uploaded "${proof.title}" under ${input.skillTag}.`,
        createdAt: 'Just now',
        isRead: false,
        targetPage: 'admin_verify',
      }))
    );

    await Promise.all(
      admins.map((admin) =>
        sendEmailAlert({
          to: admin.email,
          subject: `New Talent Proof Pending Verification: ${proof.title}`,
          text: `${req.user.name} submitted a ${input.type} (${input.skillTag}) titled "${proof.title}" for admin verification.`,
        })
      )
    );
  }

  res.status(201).json({
    ok: true,
    data: { proof: proof.toJSON(), user: req.user.toJSON() },
  });
});

export const getProtectedProofFile = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const proof = await TalentProof.findOne({ id }).select('+storedFileName');
  if (!proof) {
    throw new AppError(404, 'Talent proof not found.');
  }

  const clubs = await Club.find({});
  const allowed = canViewerAccessProof(req.user, proof, clubs);
  if (!allowed) {
    throw new AppError(
      403,
      'Access denied: only the proof owner, Campus Admin, or an authorized Club Head matching this skill tag may access this file.'
    );
  }

  res.setHeader('Cache-Control', 'private, no-store');

  if (proof.storedFileName) {
    const filePath = path.join(env.uploadsDir, proof.storedFileName);
    if (!fs.existsSync(filePath)) {
      throw new AppError(404, 'Uploaded file missing from protected storage.');
    }
    res.setHeader('Content-Type', proof.fileMime || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${proof.fileName}"`);
    return res.sendFile(filePath);
  }

  // Fallback for seeded demo proofs referencing bundled static preview assets
  if (proof.fileUrl && proof.fileUrl.startsWith('/src/assets/')) {
    const assetPath = path.resolve(env.uploadsDir, '..', '..', proof.fileUrl.replace(/^\//, ''));
    if (fs.existsSync(assetPath)) {
      res.setHeader('Content-Type', proof.fileMime || 'image/jpeg');
      res.setHeader('Content-Disposition', `inline; filename="${proof.fileName}"`);
      return res.sendFile(assetPath);
    }
  }

  // Seeded audio/document without binary file on disk: return clean JSON metadata so RBAC still governs access
  res.json({
    ok: true,
    data: {
      id: proof.id,
      fileName: proof.fileName,
      fileMime: proof.fileMime,
      message: 'Authorized metadata access verified.',
    },
  });
});

export const deleteProof = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const proof = await TalentProof.findOne({ id }).select('+storedFileName');
  if (!proof) {
    throw new AppError(404, 'Talent proof not found.');
  }

  if (req.user.role !== 'admin' && proof.userId !== req.user.id) {
    throw new AppError(403, 'You can only delete your own talent proofs.');
  }

  if (proof.storedFileName) {
    const filePath = path.join(env.uploadsDir, proof.storedFileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  await TalentProof.deleteOne({ id });
  res.json({ ok: true, data: { deletedId: id } });
});

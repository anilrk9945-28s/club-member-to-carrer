import { z } from 'zod';
import { Activity } from '../models/Activity.js';
import { CampusEvent } from '../models/CampusEvent.js';
import { Club } from '../models/Club.js';
import { Notification } from '../models/Notification.js';
import { TalentProof } from '../models/TalentProof.js';
import { User } from '../models/User.js';
import { getRecentEmailAlerts, sendEmailAlert } from '../services/emailService.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

const verifySchema = z.object({
  status: z.enum(['verified', 'rejected']),
  rejectionReason: z.string().trim().optional(),
});

export const getAdminOverview = asyncHandler(async (_req, res) => {
  const [totalStudents, totalClubs, totalClubHeads, pendingVerifications, totalEvents, pendingProofs] =
    await Promise.all([
      User.countDocuments({ role: 'student' }),
      Club.countDocuments(),
      User.countDocuments({ role: 'club_head' }),
      TalentProof.countDocuments({ status: 'pending' }),
      CampusEvent.countDocuments(),
      TalentProof.find({ status: 'pending' }).sort({ createdAt: -1 }),
    ]);

  res.json({
    ok: true,
    data: {
      stats: {
        totalStudents,
        totalClubs,
        totalClubHeads,
        pendingVerifications,
        totalEvents,
      },
      pendingProofs,
    },
  });
});

export const listAdminProofs = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = status && status !== 'all' ? { status } : {};
  const proofs = await TalentProof.find(query).sort({ createdAt: -1 });
  res.json({ ok: true, data: { proofs } });
});

export const verifyProof = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, rejectionReason } = verifySchema.parse(req.body);

  const proof = await TalentProof.findOne({ id });
  if (!proof) throw new AppError(404, 'Talent proof not found.');

  proof.status = status;
  proof.reviewedBy = req.user.id;
  proof.reviewedAt = new Date();
  if (status === 'rejected' && rejectionReason) {
    proof.rejectionReason = rejectionReason;
  }
  await proof.save();

  const student = await User.findOne({ id: proof.userId });

  await Notification.create({
    id: `notif-ver-${Date.now()}`,
    userId: proof.userId,
    type: status === 'verified' ? 'certificate_verified' : 'certificate_rejected',
    title: status === 'verified' ? 'Talent proof verified' : 'Talent proof rejected',
    message:
      status === 'verified'
        ? `"${proof.title}" (${proof.skillTag}) is now verified and adds +2 points to matching clubs.`
        : `"${proof.title}" could not be verified by Admin. Please re-upload a clearer document.`,
    createdAt: 'Just now',
    isRead: false,
    targetPage: 'student_profile',
  });

  await Activity.create({
    id: `act-ver-${Date.now()}`,
    userId: proof.userId,
    title: status === 'verified' ? 'Certificate verified' : 'Submission declined',
    detail: `"${proof.title}" marked as ${status} by Admin.`,
    timestamp: 'Just now',
    category: 'status',
  });

  if (student) {
    await sendEmailAlert({
      to: student.email,
      subject:
        status === 'verified'
          ? `Talent Proof Verified: ${proof.title}`
          : `Talent Proof Needs Attention: ${proof.title}`,
      text:
        status === 'verified'
          ? `Hi ${student.name}, your "${proof.title}" (${proof.skillTag}) has been verified by Campus Admin and now adds +2 points to matching club recommendations.`
          : `Hi ${student.name}, your "${proof.title}" could not be verified by Campus Admin. Please upload a clearer document.`,
    });
  }

  res.json({ ok: true, data: { proof } });
});

export const listAdminUsers = asyncHandler(async (req, res) => {
  const { role } = req.query;
  const query = role && role !== 'all' ? { role } : {};
  const [users, verifiedProofs] = await Promise.all([
    User.find(query).sort({ createdAt: 1 }),
    TalentProof.find({ status: 'verified' }),
  ]);

  const counts = {};
  for (const p of verifiedProofs) {
    counts[p.userId] = (counts[p.userId] || 0) + 1;
  }

  const enriched = users.map((u) => ({
    ...u.toJSON(),
    verifiedProofsCount: counts[u.id] || 0,
  }));

  res.json({ ok: true, data: { users: enriched } });
});

export const listEmailAuditLog = asyncHandler(async (_req, res) => {
  res.json({ ok: true, data: { emails: getRecentEmailAlerts() } });
});

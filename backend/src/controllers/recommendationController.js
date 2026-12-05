import { z } from 'zod';
import { Activity } from '../models/Activity.js';
import { Club } from '../models/Club.js';
import { ClubPosition } from '../models/ClubPosition.js';
import { Notification } from '../models/Notification.js';
import { RecommendationStatusModel } from '../models/RecommendationStatus.js';
import { TalentProof } from '../models/TalentProof.js';
import { User } from '../models/User.js';
import { sendEmailAlert } from '../services/emailService.js';
import {
  getClubRecommendedStudents,
  getStudentRecommendations,
} from '../services/recommendationService.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { RECOMMENDATION_STATUSES } from '../utils/constants.js';

const statusUpdateSchema = z.object({
  studentId: z.string().trim().min(1),
  clubId: z.string().trim().min(1),
  status: z.enum(RECOMMENDATION_STATUSES),
});

const reviewSchema = z.object({
  studentId: z.string().trim().min(1),
  clubId: z.string().trim().min(1),
});

async function buildStatusMap(filter = {}) {
  const docs = await RecommendationStatusModel.find(filter);
  return Object.fromEntries(docs.map((d) => [`${d.studentId}_${d.clubId}`, d.status]));
}

export const getMyRecommendations = asyncHandler(async (req, res) => {
  const [clubs, myProofs, positions, statusMap] = await Promise.all([
    Club.find({}),
    TalentProof.find({ userId: req.user.id }),
    ClubPosition.find({}),
    buildStatusMap({ studentId: req.user.id }),
  ]);

  const recommendations = getStudentRecommendations(
    req.user,
    clubs,
    myProofs,
    positions,
    statusMap
  );

  res.json({ ok: true, data: { recommendations } });
});

export const getClubRecommendations = asyncHandler(async (req, res) => {
  const { clubId } = req.params;
  const club = await Club.findOne({ id: clubId });
  if (!club) throw new AppError(404, 'Club not found.');

  if (req.user.role === 'club_head' && req.user.managedClubId !== club.id) {
    throw new AppError(403, 'You can only inspect recommendations for your own club.');
  }

  const [students, matchingProofs, positions, statusMap] = await Promise.all([
    User.find({ role: 'student' }),
    TalentProof.find({ skillTag: { $in: club.tags } }),
    ClubPosition.find({ clubId: club.id }),
    buildStatusMap({ clubId: club.id }),
  ]);

  const studentsRanked = getClubRecommendedStudents(
    club,
    students,
    matchingProofs,
    positions,
    statusMap
  );

  res.json({ ok: true, data: { club, recommendations: studentsRanked } });
});

export const updateRecommendationStatus = asyncHandler(async (req, res) => {
  const { studentId, clubId, status } = statusUpdateSchema.parse(req.body);

  if (req.user.role === 'club_head' && req.user.managedClubId !== clubId) {
    throw new AppError(403, 'You can only shortlist or reject students for your own club.');
  }

  const [club, student] = await Promise.all([
    Club.findOne({ id: clubId }),
    User.findOne({ id: studentId, role: 'student' }),
  ]);
  if (!club) throw new AppError(404, 'Club not found.');
  if (!student) throw new AppError(404, 'Student not found.');

  await RecommendationStatusModel.findOneAndUpdate(
    { studentId, clubId },
    { studentId, clubId, status, updatedBy: req.user.id },
    { upsert: true, new: true }
  );

  if (!req.user.reviewedStudentIds.includes(studentId)) {
    req.user.reviewedStudentIds.push(studentId);
    await req.user.save();
  }

  if (status === 'shortlisted' || status === 'rejected') {
    await Notification.create({
      id: `notif-status-${Date.now()}`,
      userId: studentId,
      type: status,
      title:
        status === 'shortlisted'
          ? `Shortlisted by ${club.name}`
          : `Application update from ${club.name}`,
      message:
        status === 'shortlisted'
          ? `${club.headName} shortlisted your profile for open roles in ${club.name}.`
          : `${club.headName} did not move forward with your profile for ${club.name} this cycle.`,
      createdAt: 'Just now',
      isRead: false,
      targetPage: 'recommendations',
      targetId: clubId,
    });

    await Activity.create({
      id: `act-st-${Date.now()}`,
      userId: studentId,
      title: status === 'shortlisted' ? 'Application shortlisted' : 'Application status updated',
      detail: `${club.name} marked your recommendation as ${status}.`,
      timestamp: 'Just now',
      category: 'status',
    });

    await sendEmailAlert({
      to: student.email,
      subject:
        status === 'shortlisted'
          ? `Congratulations! Shortlisted by ${club.name}`
          : `Club Connect Update from ${club.name}`,
      text:
        status === 'shortlisted'
          ? `Hi ${student.name}, ${club.headName} shortlisted your profile for ${club.name}. Log in to Club Connect for next steps.`
          : `Hi ${student.name}, thank you for your interest in ${club.name}. Your profile was not selected in this cycle.`,
    });
  }

  res.json({
    ok: true,
    data: {
      key: `${studentId}_${clubId}`,
      studentId,
      clubId,
      status,
      reviewedStudentIds: req.user.reviewedStudentIds,
    },
  });
});

export const markStudentReviewed = asyncHandler(async (req, res) => {
  const { studentId, clubId } = reviewSchema.parse(req.body);

  if (req.user.role === 'club_head' && req.user.managedClubId !== clubId) {
    throw new AppError(403, 'You can only review candidates for your own club.');
  }

  const club = await Club.findOne({ id: clubId });
  if (!club) throw new AppError(404, 'Club not found.');

  let newlyReviewed = false;
  if (!req.user.reviewedStudentIds.includes(studentId)) {
    req.user.reviewedStudentIds.push(studentId);
    await req.user.save();
    newlyReviewed = true;

    await Notification.create({
      id: `notif-view-${Date.now()}`,
      userId: studentId,
      type: 'profile_view',
      title: 'Club head viewed your profile',
      message: `${club.headName} (${club.name}) reviewed your profile and matching talent proofs.`,
      createdAt: 'Just now',
      isRead: false,
      targetPage: 'club_detail',
      targetId: clubId,
    });
  }

  res.json({
    ok: true,
    data: {
      newlyReviewed,
      reviewedStudentIds: req.user.reviewedStudentIds,
    },
  });
});

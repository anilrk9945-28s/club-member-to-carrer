import { Activity } from '../models/Activity.js';
import { CampusEvent } from '../models/CampusEvent.js';
import { Club } from '../models/Club.js';
import { ClubPosition } from '../models/ClubPosition.js';
import { Notification } from '../models/Notification.js';
import { RecommendationStatusModel } from '../models/RecommendationStatus.js';
import { TalentProof } from '../models/TalentProof.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../utils/AppError.js';

export const getBootstrapData = asyncHandler(async (req, res) => {
  const [clubs, positions, events] = await Promise.all([
    Club.find({}).sort({ createdAt: -1 }),
    ClubPosition.find({}).sort({ createdAt: -1 }),
    CampusEvent.find({}),
  ]);

  if (!req.user) {
    return res.json({
      ok: true,
      data: {
        currentUser: null,
        clubs,
        positions,
        events,
        users: [],
        proofs: [],
        notifications: [],
        activities: [],
        recommendationStatuses: {},
        reviewedStudentIds: [],
        hiddenProofCountsByStudent: {},
      },
    });
  }

  const viewer = req.user;
  let users = [];
  let proofs = [];
  let statusDocs = [];
  const hiddenProofCountsByStudent = {};

  if (viewer.role === 'admin') {
    [users, proofs, statusDocs] = await Promise.all([
      User.find({}).sort({ createdAt: 1 }),
      TalentProof.find({}).sort({ createdAt: -1 }),
      RecommendationStatusModel.find({}),
    ]);
  } else if (viewer.role === 'club_head') {
    const managedClub = clubs.find((c) => c.id === viewer.managedClubId);
    const allowedTags = managedClub ? managedClub.tags : [];

    const [clubUsers, allProofsForCounts, clubStatuses] = await Promise.all([
      User.find({ $or: [{ role: 'student' }, { id: viewer.id }] }).sort({ createdAt: 1 }),
      TalentProof.find({}).sort({ createdAt: -1 }),
      RecommendationStatusModel.find(
        managedClub ? { clubId: managedClub.id } : { clubId: '__none__' }
      ),
    ]);

    users = clubUsers;
    statusDocs = clubStatuses;

    // Enforce RBAC: only return proofs whose skillTag matches the club head's managed club
    proofs = allProofsForCounts.filter((p) => {
      const allowed = allowedTags.includes(p.skillTag);
      if (!allowed) {
        hiddenProofCountsByStudent[p.userId] =
          (hiddenProofCountsByStudent[p.userId] || 0) + 1;
      }
      return allowed;
    });
  } else {
    // Student: strictly own profile, own proofs, own recommendation statuses
    users = [viewer];
    [proofs, statusDocs] = await Promise.all([
      TalentProof.find({ userId: viewer.id }).sort({ createdAt: -1 }),
      RecommendationStatusModel.find({ studentId: viewer.id }),
    ]);
  }

  const [notifications, activities] = await Promise.all([
    Notification.find({ userId: viewer.id }).sort({ createdTimestamp: -1 }),
    Activity.find({ userId: viewer.id }).sort({ createdAt: -1 }),
  ]);

  const recommendationStatuses = Object.fromEntries(
    statusDocs.map((s) => [`${s.studentId}_${s.clubId}`, s.status])
  );

  res.json({
    ok: true,
    data: {
      currentUser: viewer.toJSON(),
      clubs,
      positions,
      events,
      users: users.map((u) => (typeof u.toJSON === 'function' ? u.toJSON() : u)),
      proofs,
      notifications,
      activities,
      recommendationStatuses,
      reviewedStudentIds: viewer.reviewedStudentIds || [],
      hiddenProofCountsByStudent,
    },
  });
});

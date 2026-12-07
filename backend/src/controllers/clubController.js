import { z } from 'zod';
import { Club } from '../models/Club.js';
import { ClubPosition } from '../models/ClubPosition.js';
import { RecommendationStatusModel } from '../models/RecommendationStatus.js';
import { TalentProof } from '../models/TalentProof.js';
import { User } from '../models/User.js';
import { getClubRecommendedStudents } from '../services/recommendationService.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { CLUB_CATEGORIES, SKILL_TAGS } from '../utils/constants.js';

const clubSchema = z.object({
  name: z.string().trim().min(2, 'Club name is required.'),
  category: z.enum(CLUB_CATEGORIES),
  description: z.string().trim().min(5, 'Club description is required.'),
  longDescription: z.string().trim().optional(),
  tags: z.array(z.enum(SKILL_TAGS)).min(1, 'At least one skill tag is required.'),
  headName: z.string().trim().min(2, 'Club head name is required.'),
  headEmail: z.string().trim().email().optional().default('head@campus.edu'),
  coverImage: z.string().trim().optional(),
  meetingSchedule: z.string().trim().optional(),
  location: z.string().trim().optional(),
});

export const listClubs = asyncHandler(async (req, res) => {
  const { category, skill, search, onlyOpenPositions } = req.query;

  const query = {};
  if (category && category !== 'All') query.category = category;
  if (skill && skill !== 'All') query.tags = skill;

  let clubs = await Club.find(query).sort({ createdAt: -1 });
  const positions = await ClubPosition.find({});

  if (onlyOpenPositions === 'true') {
    const clubIdsWithOpen = new Set(
      positions.filter((p) => p.status === 'open').map((p) => p.clubId)
    );
    clubs = clubs.filter((c) => clubIdsWithOpen.has(c.id));
  }

  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    clubs = clubs.filter((c) => {
      const hay = `${c.name} ${c.description} ${c.category} ${c.headName} ${c.tags.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }

  res.json({ ok: true, data: { clubs } });
});

export const getClubById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const club = await Club.findOne({ id });
  if (!club) throw new AppError(404, 'Club not found.');

  const positions = await ClubPosition.find({ clubId: id });
  let matchingStudents = undefined;

  if (
    req.user &&
    (req.user.role === 'admin' ||
      (req.user.role === 'club_head' && req.user.managedClubId === club.id))
  ) {
    const [students, proofs, statuses] = await Promise.all([
      User.find({ role: 'student' }),
      TalentProof.find({ skillTag: { $in: club.tags } }),
      RecommendationStatusModel.find({ clubId: club.id }),
    ]);

    const statusMap = Object.fromEntries(
      statuses.map((s) => [`${s.studentId}_${s.clubId}`, s.status])
    );
    matchingStudents = getClubRecommendedStudents(
      club,
      students,
      proofs,
      positions,
      statusMap
    );
  }

  res.json({
    ok: true,
    data: {
      club,
      positions,
      ...(matchingStudents !== undefined ? { matchingStudents } : {}),
    },
  });
});

export const createClub = asyncHandler(async (req, res) => {
  const input = clubSchema.parse(req.body);
  const id = `club-${Date.now()}`;

  const club = await Club.create({
    id,
    name: input.name,
    category: input.category,
    description: input.description,
    longDescription: input.longDescription || input.description,
    tags: input.tags,
    headId: `head-${Date.now()}`,
    headName: input.headName,
    headEmail: input.headEmail.toLowerCase(),
    memberCount: 18,
    coverImage: input.coverImage,
    accentGradient: 'from-[#0b8a78]/45 via-[#044e3b]/45 to-[#0284c7]/30',
    meetingSchedule: input.meetingSchedule || 'Thu · 5:30 PM – 7:30 PM',
    location: input.location || 'Student Activities Center',
  });

  res.status(201).json({ ok: true, data: { club } });
});

export const updateClub = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const club = await Club.findOne({ id });
  if (!club) throw new AppError(404, 'Club not found.');

  if (req.user.role === 'club_head' && req.user.managedClubId !== club.id) {
    throw new AppError(403, 'You can only update your own managed club.');
  }

  const input = clubSchema.partial().parse(req.body);
  Object.assign(club, input);
  if (input.description && !input.longDescription) {
    club.longDescription = input.description;
  }
  await club.save();

  res.json({ ok: true, data: { club } });
});

export const deleteClub = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const club = await Club.findOne({ id });
  if (!club) throw new AppError(404, 'Club not found.');

  await Promise.all([
    Club.deleteOne({ id }),
    ClubPosition.deleteMany({ clubId: id }),
    RecommendationStatusModel.deleteMany({ clubId: id }),
  ]);

  res.json({ ok: true, data: { deletedId: id } });
});

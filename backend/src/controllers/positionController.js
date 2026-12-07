import { z } from 'zod';
import { Club } from '../models/Club.js';
import { ClubPosition } from '../models/ClubPosition.js';
import { Notification } from '../models/Notification.js';
import { PositionInterest } from '../models/PositionInterest.js';
import { User } from '../models/User.js';
import { sendEmailAlert } from '../services/emailService.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { POSITION_STATUSES } from '../utils/constants.js';

const positionSchema = z.object({
  clubId: z.string().trim().min(1, 'Club ID is required.'),
  title: z.string().trim().min(2, 'Position title is required.'),
  description: z.string().trim().min(4, 'Position description is required.'),
  status: z.enum(POSITION_STATUSES).default('open'),
});

export const listPositions = asyncHandler(async (req, res) => {
  const { clubId, status } = req.query;
  const query = {};
  if (clubId) query.clubId = clubId;
  if (status) query.status = status;

  const positions = await ClubPosition.find(query).sort({ createdAt: -1 });
  res.json({ ok: true, data: { positions } });
});

export const createPosition = asyncHandler(async (req, res) => {
  const input = positionSchema.parse(req.body);
  const club = await Club.findOne({ id: input.clubId });
  if (!club) throw new AppError(404, 'Club not found.');

  if (req.user.role === 'club_head' && req.user.managedClubId !== club.id) {
    throw new AppError(403, 'You can only manage positions for your own club.');
  }

  const position = await ClubPosition.create({
    id: `pos-${Date.now()}`,
    ...input,
  });

  res.status(201).json({ ok: true, data: { position } });
});

export const updatePosition = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const position = await ClubPosition.findOne({ id });
  if (!position) throw new AppError(404, 'Position not found.');

  if (req.user.role === 'club_head' && req.user.managedClubId !== position.clubId) {
    throw new AppError(403, 'You can only manage positions for your own club.');
  }

  const input = positionSchema.partial().parse(req.body);
  Object.assign(position, input);
  await position.save();

  res.json({ ok: true, data: { position } });
});

export const deletePosition = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const position = await ClubPosition.findOne({ id });
  if (!position) throw new AppError(404, 'Position not found.');

  if (req.user.role === 'club_head' && req.user.managedClubId !== position.clubId) {
    throw new AppError(403, 'You can only delete positions for your own club.');
  }

  await ClubPosition.deleteOne({ id });
  await PositionInterest.deleteMany({ positionId: id });
  res.json({ ok: true, data: { deletedId: id } });
});

export const expressPositionInterest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const position = await ClubPosition.findOne({ id });
  if (!position) throw new AppError(404, 'Position not found.');
  if (position.status !== 'open') {
    throw new AppError(400, 'This position is currently filled.');
  }

  const club = await Club.findOne({ id: position.clubId });
  if (!club) throw new AppError(404, 'Associated club not found.');

  await PositionInterest.findOneAndUpdate(
    { studentId: req.user.id, positionId: position.id },
    { studentId: req.user.id, clubId: club.id, positionId: position.id },
    { upsert: true, new: true }
  );

  const clubHead = await User.findOne({ id: club.headId });
  if (clubHead) {
    await Notification.create({
      id: `notif-interest-${Date.now()}`,
      userId: clubHead.id,
      type: 'recommendation',
      title: `Interest in ${position.title}`,
      message: `${req.user.name} expressed interest in the open ${position.title} position for ${club.name}.`,
      createdAt: 'Just now',
      isRead: false,
      targetPage: 'head_profiles',
      targetId: req.user.id,
    });

    await sendEmailAlert({
      to: clubHead.email,
      subject: `${req.user.name} applied for ${position.title} (${club.name})`,
      text: `${req.user.name} expressed interest in ${position.title}. Sign in to Club Connect to review their authorized portfolio.`,
    });
  }

  res.status(201).json({
    ok: true,
    data: {
      message: `Interest expressed for ${position.title} in ${club.name}.`,
    },
  });
});

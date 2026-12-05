import { z } from 'zod';
import { Activity } from '../models/Activity.js';
import { CampusEvent } from '../models/CampusEvent.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { sendEmailAlert } from '../services/emailService.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { EVENT_TYPES, SKILL_TAGS } from '../utils/constants.js';

const eventSchema = z.object({
  title: z.string().trim().min(2, 'Event title is required.'),
  description: z.string().trim().min(5, 'Event description is required.'),
  skillTag: z.enum(SKILL_TAGS),
  eventType: z.enum(EVENT_TYPES),
  date: z.string().trim().min(4),
  deadline: z.string().trim().min(4),
  mode: z.enum(['Online', 'Offline']),
  location: z.string().trim().optional(),
  registrationUrl: z.string().trim().optional(),
  bannerImage: z.string().trim().optional(),
  organizer: z.string().trim().optional(),
});

export const listEvents = asyncHandler(async (req, res) => {
  const { skillTag, eventType, search, sortBy } = req.query;
  const query = {};
  if (skillTag && skillTag !== 'All') query.skillTag = skillTag;
  if (eventType && eventType !== 'All') query.eventType = eventType;

  let events = await CampusEvent.find(query);

  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    events = events.filter((ev) => {
      const hay = `${ev.title} ${ev.description} ${ev.skillTag} ${ev.eventType} ${ev.organizer}`.toLowerCase();
      return hay.includes(q);
    });
  }

  events.sort((a, b) => {
    if (sortBy === 'recommended' && req.user) {
      const aMatch = req.user.skills.includes(a.skillTag) ? 1 : 0;
      const bMatch = req.user.skills.includes(b.skillTag) ? 1 : 0;
      if (bMatch !== aMatch) return bMatch - aMatch;
    }
    if (sortBy === 'deadline') return a.deadline.localeCompare(b.deadline);
    return a.date.localeCompare(b.date);
  });

  res.json({ ok: true, data: { events } });
});

export const createEvent = asyncHandler(async (req, res) => {
  const input = eventSchema.parse(req.body);
  const event = await CampusEvent.create({
    id: `evt-${Date.now()}`,
    ...input,
    location:
      input.location || (input.mode === 'Online' ? 'Virtual Event Room' : 'Main Campus Auditorium'),
    registrationUrl: input.registrationUrl || '#register-event',
    organizer: input.organizer || 'Office of Student Affairs',
    accentGradient: 'from-[#0b8a78]/45 to-[#0284c7]/35',
    registeredUserIds: [],
  });

  const matchingStudents = await User.find({
    role: 'student',
    skills: input.skillTag,
  });

  if (matchingStudents.length > 0) {
    await Notification.insertMany(
      matchingStudents.map((stu) => ({
        id: `notif-opp-${Date.now()}-${stu.id}`,
        userId: stu.id,
        type: 'opportunity',
        title: 'New matching opportunity',
        message: `${event.title} (${event.date}) matches your ${event.skillTag} skill.`,
        createdAt: 'Just now',
        isRead: false,
        targetPage: 'opportunities',
      }))
    );

    await Promise.all(
      matchingStudents.map((stu) =>
        sendEmailAlert({
          to: stu.email,
          subject: `New ${event.skillTag} Opportunity: ${event.title}`,
          text: `Hi ${stu.name}, "${event.title}" (${event.eventType}) on ${event.date} matches your ${event.skillTag} skill. Registration deadline: ${event.deadline}.`,
        })
      )
    );
  }

  res.status(201).json({ ok: true, data: { event } });
});

export const updateEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const event = await CampusEvent.findOne({ id });
  if (!event) throw new AppError(404, 'Event not found.');

  const input = eventSchema.partial().parse(req.body);
  Object.assign(event, input);
  await event.save();

  res.json({ ok: true, data: { event } });
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const event = await CampusEvent.findOne({ id });
  if (!event) throw new AppError(404, 'Event not found.');

  await CampusEvent.deleteOne({ id });
  res.json({ ok: true, data: { deletedId: id } });
});

export const toggleEventRegistration = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const event = await CampusEvent.findOne({ id });
  if (!event) throw new AppError(404, 'Event not found.');

  const already = event.registeredUserIds.includes(req.user.id);
  if (already) {
    event.registeredUserIds = event.registeredUserIds.filter((uid) => uid !== req.user.id);
  } else {
    event.registeredUserIds.push(req.user.id);
    await Activity.create({
      id: `act-evt-${Date.now()}`,
      userId: req.user.id,
      title: 'Registered for event',
      detail: `Signed up for ${event.title} (${event.date}).`,
      timestamp: 'Just now',
      category: 'event',
    });

    await sendEmailAlert({
      to: req.user.email,
      subject: `Registration Confirmed: ${event.title}`,
      text: `Hi ${req.user.name}, you are registered for ${event.title} on ${event.date} (${event.location}).`,
    });
  }

  await event.save();
  res.json({
    ok: true,
    data: {
      event,
      registered: !already,
    },
  });
});

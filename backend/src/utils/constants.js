export const USER_ROLES = ['student', 'club_head', 'admin'];

export const SKILL_TAGS = [
  'Dance',
  'Singing',
  'Coding',
  'Web Development',
  'Artificial Intelligence',
  'Machine Learning',
  'Photography',
  'Video Editing',
  'Sports',
  'Public Speaking',
  'Designing',
  'Leadership',
];

export const CLUB_CATEGORIES = [
  'Technology',
  'Cultural',
  'Sports',
  'Music',
  'Dance',
  'Photography',
  'Entrepreneurship',
  'Social Service',
];

export const PROOF_TYPES = ['certificate', 'video', 'audio'];
export const VERIFICATION_STATUSES = ['pending', 'verified', 'rejected'];
export const POSITION_STATUSES = ['open', 'filled'];
export const RECOMMENDATION_STATUSES = ['recommended', 'shortlisted', 'rejected'];
export const EVENT_TYPES = [
  'Hackathon',
  'Competition',
  'Workshop',
  'Cultural Event',
  'Technical Event',
  'Online Webinar',
];

export const NOTIFICATION_TYPES = [
  'recommendation',
  'profile_view',
  'shortlisted',
  'rejected',
  'certificate_verified',
  'certificate_rejected',
  'opportunity',
  'new_submission',
];

export function makeInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

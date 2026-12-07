export type UserRole = 'student' | 'club_head' | 'admin';

export type SkillTag =
  | 'Dance'
  | 'Singing'
  | 'Coding'
  | 'Web Development'
  | 'Artificial Intelligence'
  | 'Machine Learning'
  | 'Photography'
  | 'Video Editing'
  | 'Sports'
  | 'Public Speaking'
  | 'Designing'
  | 'Leadership';

export type ClubCategory =
  | 'Technology'
  | 'Cultural'
  | 'Sports'
  | 'Music'
  | 'Dance'
  | 'Photography'
  | 'Entrepreneurship'
  | 'Social Service';

export type ProofType = 'certificate' | 'video' | 'audio';
export type VerificationStatus = 'pending' | 'verified' | 'rejected';
export type PositionStatus = 'open' | 'filled';
export type RecommendationStatus = 'recommended' | 'shortlisted' | 'rejected';
export type EventType =
  | 'Hackathon'
  | 'Competition'
  | 'Workshop'
  | 'Cultural Event'
  | 'Technical Event'
  | 'Online Webinar';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  year?: string;
  department?: string;
  college?: string;
  bio?: string;
  avatarInitials: string;
  avatarAccent: string;
  avatarUrl?: string;
  skills: SkillTag[];
  interests: SkillTag[];
  managedClubId?: string;
}

export interface TalentProof {
  id: string;
  userId: string;
  type: ProofType;
  title: string;
  skillTag: SkillTag;
  organization?: string;
  description?: string;
  fileName: string;
  fileUrl?: string;
  fileMime?: string;
  uploadedAt: string;
  status: VerificationStatus;
}

export interface ClubPosition {
  id: string;
  clubId: string;
  title: string;
  description: string;
  status: PositionStatus;
}

export interface Club {
  id: string;
  name: string;
  category: ClubCategory;
  description: string;
  longDescription: string;
  tags: SkillTag[];
  headId: string;
  headName: string;
  headEmail: string;
  memberCount: number;
  coverImage?: string;
  accentGradient: string;
  meetingSchedule: string;
  location: string;
}

export interface ComputedRecommendation {
  studentId: string;
  clubId: string;
  club: Club;
  interestScore: number;
  proofScore: number;
  totalScore: number;
  maxPossibleScore: number;
  matchPercentage: number;
  matchingInterests: SkillTag[];
  verifiedMatchingProofs: TalentProof[];
  allMatchingProofs: TalentProof[];
  openPositions: ClubPosition[];
  status: RecommendationStatus;
  explanation: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  description: string;
  skillTag: SkillTag;
  eventType: EventType;
  date: string;
  deadline: string;
  mode: 'Online' | 'Offline';
  location: string;
  registrationUrl: string;
  bannerImage?: string;
  accentGradient: string;
  organizer: string;
  registeredUserIds: string[];
}

export type NotificationType =
  | 'recommendation'
  | 'profile_view'
  | 'shortlisted'
  | 'rejected'
  | 'certificate_verified'
  | 'certificate_rejected'
  | 'opportunity'
  | 'new_submission';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  targetPage: AppPage;
  targetId?: string;
}

export interface ActivityItem {
  id: string;
  userId: string;
  title: string;
  detail: string;
  timestamp: string;
  category: 'proof' | 'recommendation' | 'status' | 'event';
}

export type AppPage =
  | 'landing'
  | 'auth'
  // Student pages
  | 'student_dashboard'
  | 'club_directory'
  | 'club_detail'
  | 'student_profile'
  | 'upload_proof'
  | 'recommendations'
  | 'opportunities'
  | 'notifications'
  // Club Head pages
  | 'head_dashboard'
  | 'head_recommended'
  | 'head_profiles'
  | 'head_shortlisted'
  | 'head_club_details'
  // Admin pages
  | 'admin_overview'
  | 'admin_clubs'
  | 'admin_positions'
  | 'admin_events'
  | 'admin_verify'
  | 'admin_users';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

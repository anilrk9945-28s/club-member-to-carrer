import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_CLUBS,
  INITIAL_EVENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSITIONS,
  INITIAL_PROOFS,
  INITIAL_RECOMMENDATION_STATUSES,
  INITIAL_USERS,
} from '../data/mockData';
import {
  canViewerAccessProof,
  getClubRecommendedStudents,
  getStudentRecommendations,
} from '../services/recommendationEngine';
import {
  ActivityItem,
  AppNotification,
  AppPage,
  CampusEvent,
  Club,
  ClubCategory,
  ClubPosition,
  PositionStatus,
  ProofType,
  RecommendationStatus,
  SkillTag,
  TalentProof,
  ToastMessage,
  User,
  UserRole,
  VerificationStatus,
} from '../types';

interface SignupInput {
  name: string;
  email: string;
  role: UserRole;
  year?: string;
  department?: string;
  college?: string;
}

interface UploadProofInput {
  type: ProofType;
  title: string;
  skillTag: SkillTag;
  organization?: string;
  description?: string;
  fileName: string;
  fileUrl?: string;
  fileMime?: string;
}

interface ClubInput {
  name: string;
  category: ClubCategory;
  description: string;
  longDescription: string;
  tags: SkillTag[];
  headName: string;
  headEmail: string;
  coverImage?: string;
  meetingSchedule: string;
  location: string;
}

interface EventInput {
  title: string;
  description: string;
  skillTag: SkillTag;
  eventType: CampusEvent['eventType'];
  date: string;
  deadline: string;
  mode: 'Online' | 'Offline';
  location: string;
  registrationUrl: string;
  bannerImage?: string;
  organizer: string;
}

interface AppContextValue {
  currentUser: User | null;
  page: AppPage;
  selectedClubId: string | null;
  selectedStudentId: string | null;
  globalSearch: string;
  users: User[];
  clubs: Club[];
  positions: ClubPosition[];
  proofs: TalentProof[];
  events: CampusEvent[];
  notifications: AppNotification[];
  activities: ActivityItem[];
  recommendationStatuses: Record<string, RecommendationStatus>;
  reviewedStudentIds: string[];
  toasts: ToastMessage[];
  setGlobalSearch: (q: string) => void;
  navigate: (page: AppPage, opts?: { clubId?: string; studentId?: string }) => void;
  loginAsDemo: (role: UserRole, specificUserId?: string) => void;
  loginWithEmail: (email: string) => { ok: boolean; error?: string };
  signupUser: (input: SignupInput) => { ok: boolean; error?: string };
  logout: () => void;
  updateCurrentUserProfile: (patch: Partial<User>) => void;
  toggleSkillTag: (skill: SkillTag) => void;
  uploadProof: (input: UploadProofInput) => void;
  deleteProof: (proofId: string) => void;
  verifyProof: (proofId: string, status: VerificationStatus) => void;
  updateRecommendationStatus: (
    studentId: string,
    clubId: string,
    status: RecommendationStatus
  ) => void;
  markStudentReviewed: (studentId: string, clubId: string) => void;
  toggleEventRegistration: (eventId: string) => void;
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  clearReadNotifications: () => void;
  // Admin CRUD
  saveClub: (input: ClubInput, editClubId?: string) => void;
  deleteClub: (clubId: string) => void;
  savePosition: (
    clubId: string,
    title: string,
    description: string,
    status: PositionStatus,
    editPositionId?: string
  ) => void;
  deletePosition: (positionId: string) => void;
  saveEvent: (input: EventInput, editEventId?: string) => void;
  deleteEvent: (eventId: string) => void;
  // Privacy-safe proof getter
  getAuthorizedProofsForStudent: (studentId: string) => TalentProof[];
  // Toast
  pushToast: (type: ToastMessage['type'], message: string) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [page, setPage] = useState<AppPage>('landing');
  const [selectedClubId, setSelectedClubId] = useState<string | null>('club-dance');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');

  const [clubs, setClubs] = useState<Club[]>(INITIAL_CLUBS);
  const [positions, setPositions] = useState<ClubPosition[]>(INITIAL_POSITIONS);
  const [proofs, setProofs] = useState<TalentProof[]>(INITIAL_PROOFS);
  const [events, setEvents] = useState<CampusEvent[]>(INITIAL_EVENTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [recommendationStatuses, setRecommendationStatuses] = useState<
    Record<string, RecommendationStatus>
  >(INITIAL_RECOMMENDATION_STATUSES);
  const [reviewedStudentIds, setReviewedStudentIds] = useState<string[]>(['stu-2']);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  const pushToast = (type: ToastMessage['type'], message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const defaultDashboardForRole = (role: UserRole): AppPage => {
    if (role === 'student') return 'student_dashboard';
    if (role === 'club_head') return 'head_dashboard';
    return 'admin_overview';
  };

  const navigate = (nextPage: AppPage, opts?: { clubId?: string; studentId?: string }) => {
    if (opts?.clubId) setSelectedClubId(opts.clubId);
    if (opts?.studentId) setSelectedStudentId(opts.studentId);
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginAsDemo = (role: UserRole, specificUserId?: string) => {
    const target = specificUserId
      ? users.find((u) => u.id === specificUserId)
      : users.find((u) => u.role === role);
    if (!target) return;
    setCurrentUserId(target.id);
    setPage(defaultDashboardForRole(target.role));
    setGlobalSearch('');
    pushToast('success', `Signed in as ${target.name} (${role.replace('_', ' ')})`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginWithEmail = (email: string) => {
    const normalized = email.trim().toLowerCase();
    const matched = users.find((u) => u.email.toLowerCase() === normalized);
    if (!matched) {
      return {
        ok: false,
        error:
          'No demo account matches that email. Try aarav.mehta@campus.edu, riya.dance@campus.edu, admin@campus.edu, or click a Demo Account button below.',
      };
    }
    setCurrentUserId(matched.id);
    setPage(defaultDashboardForRole(matched.role));
    setGlobalSearch('');
    pushToast('success', `Welcome back, ${matched.name}!`);
    return { ok: true };
  };

  const signupUser = (input: SignupInput) => {
    const normalized = input.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'An account with this email already exists. Please log in instead.' };
    }
    const newId = `${input.role === 'student' ? 'stu' : input.role === 'club_head' ? 'head' : 'admin'}-${Date.now()}`;
    const newUser: User = {
      id: newId,
      name: input.name.trim(),
      email: normalized,
      role: input.role,
      year: input.role === 'student' ? input.year || '1st Year' : undefined,
      department: input.department || 'Computer Science & Engineering',
      college: input.college || 'Pacific Institute of Technology',
      bio:
        input.role === 'student'
          ? 'New student on Club Connect exploring campus clubs and opportunities.'
          : 'Campus organization leader on Club Connect.',
      avatarInitials: makeInitials(input.name),
      avatarAccent: 'from-[#0b8a78] to-[#0284c7]',
      skills: input.role === 'student' ? ['Coding', 'Leadership'] : ['Leadership'],
      interests: input.role === 'student' ? ['Coding', 'Leadership'] : ['Leadership'],
      managedClubId: input.role === 'club_head' ? 'club-dance' : undefined,
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUserId(newId);
    setNotifications((prev) => [
      {
        id: `notif-welcome-${Date.now()}`,
        userId: newId,
        type: 'recommendation',
        title: 'Welcome to Club Connect',
        message:
          input.role === 'student'
            ? 'Add your skills and upload verified talent proofs to unlock accurate club match scores.'
            : 'Your campus portal is ready. Review incoming matches and manage your workspace.',
        createdAt: 'Just now',
        isRead: false,
        targetPage: input.role === 'student' ? 'student_profile' : defaultDashboardForRole(input.role),
      },
      ...prev,
    ]);
    setPage(defaultDashboardForRole(input.role));
    pushToast('success', `Account created for ${newUser.name}`);
    return { ok: true };
  };

  const logout = () => {
    setCurrentUserId(null);
    setPage('landing');
    setGlobalSearch('');
    pushToast('info', 'You have been signed out.');
  };

  const updateCurrentUserProfile = (patch: Partial<User>) => {
    if (!currentUserId) return;
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== currentUserId) return u;
        const nextName = patch.name ?? u.name;
        return {
          ...u,
          ...patch,
          avatarInitials: patch.name ? makeInitials(nextName) : u.avatarInitials,
        };
      })
    );
    pushToast('success', 'Profile details saved.');
  };

  const toggleSkillTag = (skill: SkillTag) => {
    if (!currentUserId) return;
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== currentUserId) return u;
        const exists = u.skills.includes(skill);
        const nextSkills = exists ? u.skills.filter((s) => s !== skill) : [...u.skills, skill];
        return { ...u, skills: nextSkills, interests: nextSkills };
      })
    );
  };

  const uploadProof = (input: UploadProofInput) => {
    if (!currentUser) return;
    const newProof: TalentProof = {
      id: `proof-${Date.now()}`,
      userId: currentUser.id,
      type: input.type,
      title: input.title.trim(),
      skillTag: input.skillTag,
      organization: input.organization?.trim(),
      description: input.description?.trim(),
      fileName: input.fileName,
      fileUrl: input.fileUrl,
      fileMime: input.fileMime,
      uploadedAt: new Date().toISOString().slice(0, 10),
      status: 'pending',
    };
    setProofs((prev) => [newProof, ...prev]);

    // Ensure student has the skill added if not already present
    if (!currentUser.skills.includes(input.skillTag)) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                skills: [...u.skills, input.skillTag],
                interests: [...u.interests, input.skillTag],
              }
            : u
        )
      );
    }

    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        userId: currentUser.id,
        title: `${input.type === 'certificate' ? 'Certificate' : input.type === 'video' ? 'Talent video' : 'Voice recording'} uploaded`,
        detail: `"${newProof.title}" (${input.skillTag}) submitted for Admin verification.`,
        timestamp: 'Just now',
        category: 'proof',
      },
      ...prev,
    ]);

    // Notify admin of new submission
    const admins = users.filter((u) => u.role === 'admin');
    if (admins.length > 0) {
      setNotifications((prev) => [
        ...admins.map((admin) => ({
          id: `notif-admin-${Date.now()}-${admin.id}`,
          userId: admin.id,
          type: 'new_submission' as const,
          title: 'New talent proof submitted',
          message: `${currentUser.name} uploaded "${newProof.title}" under ${input.skillTag}.`,
          createdAt: 'Just now',
          isRead: false,
          targetPage: 'admin_verify' as AppPage,
        })),
        ...prev,
      ]);
    }

    pushToast('success', `"${newProof.title}" uploaded and queued for Admin verification.`);
  };

  const deleteProof = (proofId: string) => {
    setProofs((prev) => prev.filter((p) => p.id !== proofId));
    pushToast('info', 'Talent proof removed from your portfolio.');
  };

  const verifyProof = (proofId: string, status: VerificationStatus) => {
    const target = proofs.find((p) => p.id === proofId);
    if (!target) return;
    setProofs((prev) => prev.map((p) => (p.id === proofId ? { ...p, status } : p)));

    setNotifications((prev) => [
      {
        id: `notif-ver-${Date.now()}`,
        userId: target.userId,
        type: status === 'verified' ? 'certificate_verified' : 'certificate_rejected',
        title: status === 'verified' ? 'Talent proof verified' : 'Talent proof rejected',
        message:
          status === 'verified'
            ? `"${target.title}" (${target.skillTag}) is now verified and adds +2 points to matching clubs.`
            : `"${target.title}" could not be verified by Admin. Please re-upload a clearer document.`,
        createdAt: 'Just now',
        isRead: false,
        targetPage: 'student_profile',
      },
      ...prev,
    ]);

    setActivities((prev) => [
      {
        id: `act-ver-${Date.now()}`,
        userId: target.userId,
        title: status === 'verified' ? 'Certificate verified' : 'Submission declined',
        detail: `"${target.title}" marked as ${status} by Admin.`,
        timestamp: 'Just now',
        category: 'status',
      },
      ...prev,
    ]);

    pushToast(
      status === 'verified' ? 'success' : 'info',
      status === 'verified'
        ? `Verified "${target.title}". Student recommendation scores updated automatically.`
        : `Marked "${target.title}" as rejected.`
    );
  };

  const updateRecommendationStatus = (
    studentId: string,
    clubId: string,
    status: RecommendationStatus
  ) => {
    const club = clubs.find((c) => c.id === clubId);
    const student = users.find((u) => u.id === studentId);
    if (!club || !student) return;

    const key = `${studentId}_${clubId}`;
    setRecommendationStatuses((prev) => ({ ...prev, [key]: status }));
    if (!reviewedStudentIds.includes(studentId)) {
      setReviewedStudentIds((prev) => [...prev, studentId]);
    }

    if (status === 'shortlisted' || status === 'rejected') {
      setNotifications((prev) => [
        {
          id: `notif-status-${Date.now()}`,
          userId: studentId,
          type: status === 'shortlisted' ? 'shortlisted' : 'rejected',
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
        },
        ...prev,
      ]);

      setActivities((prev) => [
        {
          id: `act-st-${Date.now()}`,
          userId: studentId,
          title: status === 'shortlisted' ? 'Application shortlisted' : 'Application status updated',
          detail: `${club.name} marked your recommendation as ${status}.`,
          timestamp: 'Just now',
          category: 'status',
        },
        ...prev,
      ]);
    }

    pushToast(
      status === 'shortlisted' ? 'success' : 'info',
      status === 'shortlisted'
        ? `${student.name} shortlisted for ${club.name}. Student notified.`
        : `${student.name} marked as rejected for ${club.name}. Student notified.`
    );
  };

  const markStudentReviewed = (studentId: string, clubId: string) => {
    if (!reviewedStudentIds.includes(studentId)) {
      setReviewedStudentIds((prev) => [...prev, studentId]);
      const club = clubs.find((c) => c.id === clubId);
      if (club) {
        setNotifications((prev) => [
          {
            id: `notif-view-${Date.now()}`,
            userId: studentId,
            type: 'profile_view',
            title: 'Club head viewed your profile',
            message: `${club.headName} (${club.name}) reviewed your profile and matching talent proofs.`,
            createdAt: 'Just now',
            isRead: false,
            targetPage: 'club_detail',
            targetId: clubId,
          },
          ...prev,
        ]);
      }
    }
  };

  const toggleEventRegistration = (eventId: string) => {
    if (!currentUser) return;
    const ev = events.find((e) => e.id === eventId);
    if (!ev) return;
    const already = ev.registeredUserIds.includes(currentUser.id);
    setEvents((prev) =>
      prev.map((item) =>
        item.id === eventId
          ? {
              ...item,
              registeredUserIds: already
                ? item.registeredUserIds.filter((id) => id !== currentUser.id)
                : [...item.registeredUserIds, currentUser.id],
            }
          : item
      )
    );
    if (!already) {
      setActivities((prev) => [
        {
          id: `act-evt-${Date.now()}`,
          userId: currentUser.id,
          title: 'Registered for event',
          detail: `Signed up for ${ev.title} (${ev.date}).`,
          timestamp: 'Just now',
          category: 'event',
        },
        ...prev,
      ]);
      pushToast('success', `Registered for ${ev.title}!`);
    } else {
      pushToast('info', `Cancelled registration for ${ev.title}.`);
    }
  };

  const markNotificationRead = (notifId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    setNotifications((prev) =>
      prev.map((n) => (n.userId === currentUser.id ? { ...n, isRead: true } : n))
    );
    pushToast('info', 'All notifications marked as read.');
  };

  const clearReadNotifications = () => {
    if (!currentUser) return;
    setNotifications((prev) =>
      prev.filter((n) => !(n.userId === currentUser.id && n.isRead))
    );
    pushToast('info', 'Cleared read notifications.');
  };

  const saveClub = (input: ClubInput, editClubId?: string) => {
    if (editClubId) {
      setClubs((prev) =>
        prev.map((c) =>
          c.id === editClubId
            ? {
                ...c,
                ...input,
              }
            : c
        )
      );
      pushToast('success', `Updated ${input.name}.`);
    } else {
      const newClub: Club = {
        id: `club-${Date.now()}`,
        ...input,
        headId: `head-${Date.now()}`,
        memberCount: 18,
        accentGradient: 'from-[#0b8a78]/45 via-[#044e3b]/45 to-[#0284c7]/30',
      };
      setClubs((prev) => [newClub, ...prev]);
      pushToast('success', `Added ${input.name} to the campus directory.`);
    }
  };

  const deleteClub = (clubId: string) => {
    const club = clubs.find((c) => c.id === clubId);
    setClubs((prev) => prev.filter((c) => c.id !== clubId));
    setPositions((prev) => prev.filter((p) => p.clubId !== clubId));
    pushToast('info', `Removed ${club?.name ?? 'club'} from directory.`);
  };

  const savePosition = (
    clubId: string,
    title: string,
    description: string,
    status: PositionStatus,
    editPositionId?: string
  ) => {
    if (editPositionId) {
      setPositions((prev) =>
        prev.map((p) =>
          p.id === editPositionId ? { ...p, clubId, title, description, status } : p
        )
      );
      pushToast('success', `Updated position "${title}".`);
    } else {
      setPositions((prev) => [
        {
          id: `pos-${Date.now()}`,
          clubId,
          title,
          description,
          status,
        },
        ...prev,
      ]);
      pushToast('success', `Added position "${title}".`);
    }
  };

  const deletePosition = (positionId: string) => {
    setPositions((prev) => prev.filter((p) => p.id !== positionId));
    pushToast('info', 'Position removed.');
  };

  const saveEvent = (input: EventInput, editEventId?: string) => {
    if (editEventId) {
      setEvents((prev) =>
        prev.map((ev) => (ev.id === editEventId ? { ...ev, ...input } : ev))
      );
      pushToast('success', `Updated event "${input.title}".`);
    } else {
      const newEvent: CampusEvent = {
        id: `evt-${Date.now()}`,
        ...input,
        accentGradient: 'from-[#0b8a78]/45 to-[#0284c7]/35',
        registeredUserIds: [],
      };
      setEvents((prev) => [newEvent, ...prev]);

      // Notify students whose skills match this newly added opportunity
      const matchingStudents = users.filter(
        (u) => u.role === 'student' && u.skills.includes(input.skillTag)
      );
      if (matchingStudents.length > 0) {
        setNotifications((prev) => [
          ...matchingStudents.map((stu) => ({
            id: `notif-opp-${Date.now()}-${stu.id}`,
            userId: stu.id,
            type: 'opportunity' as const,
            title: 'New matching opportunity',
            message: `${input.title} (${input.date}) matches your ${input.skillTag} skill.`,
            createdAt: 'Just now',
            isRead: false,
            targetPage: 'opportunities' as AppPage,
          })),
          ...prev,
        ]);
      }

      pushToast('success', `Published "${input.title}" and notified matching students.`);
    }
  };

  const deleteEvent = (eventId: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    pushToast('info', 'Event removed.');
  };

  const getAuthorizedProofsForStudent = (studentId: string): TalentProof[] => {
    return proofs.filter(
      (p) => p.userId === studentId && canViewerAccessProof(currentUser, p, clubs)
    );
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        page,
        selectedClubId,
        selectedStudentId,
        globalSearch,
        users,
        clubs,
        positions,
        proofs,
        events,
        notifications,
        activities,
        recommendationStatuses,
        reviewedStudentIds,
        toasts,
        setGlobalSearch,
        navigate,
        loginAsDemo,
        loginWithEmail,
        signupUser,
        logout,
        updateCurrentUserProfile,
        toggleSkillTag,
        uploadProof,
        deleteProof,
        verifyProof,
        updateRecommendationStatus,
        markStudentReviewed,
        toggleEventRegistration,
        markNotificationRead,
        markAllNotificationsRead,
        clearReadNotifications,
        saveClub,
        deleteClub,
        savePosition,
        deletePosition,
        saveEvent,
        deleteEvent,
        getAuthorizedProofsForStudent,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export { getStudentRecommendations, getClubRecommendedStudents };

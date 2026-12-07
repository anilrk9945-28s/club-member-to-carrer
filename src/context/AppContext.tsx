import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
  backendApi,
  clearProtectedBlobCache,
  fetchProtectedBlobUrl,
  getAuthToken,
  setAuthToken,
} from '../services/api';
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
  password?: string;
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
  file?: File;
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
  loginAsDemo: (role: UserRole, specificUserId?: string) => Promise<void>;
  loginWithEmail: (
    email: string,
    password?: string,
    rememberMe?: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  signupUser: (input: SignupInput) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateCurrentUserProfile: (patch: Partial<User> & { avatarFile?: File }) => Promise<void>;
  toggleSkillTag: (skill: SkillTag) => Promise<void>;
  uploadProof: (input: UploadProofInput) => Promise<void>;
  deleteProof: (proofId: string) => Promise<void>;
  verifyProof: (proofId: string, status: VerificationStatus) => Promise<void>;
  updateRecommendationStatus: (
    studentId: string,
    clubId: string,
    status: RecommendationStatus
  ) => Promise<void>;
  markStudentReviewed: (studentId: string, clubId: string) => Promise<void>;
  toggleEventRegistration: (eventId: string) => Promise<void>;
  markNotificationRead: (notifId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  clearReadNotifications: () => Promise<void>;
  saveClub: (input: ClubInput, editClubId?: string) => Promise<void>;
  deleteClub: (clubId: string) => Promise<void>;
  savePosition: (
    clubId: string,
    title: string,
    description: string,
    status: PositionStatus,
    editPositionId?: string
  ) => Promise<void>;
  deletePosition: (positionId: string) => Promise<void>;
  saveEvent: (input: EventInput, editEventId?: string) => Promise<void>;
  deleteEvent: (eventId: string) => Promise<void>;
  getAuthorizedProofsForStudent: (studentId: string) => TalentProof[];
  expressPositionInterest: (positionId: string) => Promise<void>;
  pushToast: (type: ToastMessage['type'], message: string) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

async function resolveProtectedProofUrls(proofList: TalentProof[]): Promise<TalentProof[]> {
  return Promise.all(
    proofList.map(async (p) => {
      if (p.fileUrl && p.fileUrl.startsWith('/api/proofs/')) {
        const blobUrl = await fetchProtectedBlobUrl(p.fileUrl);
        return blobUrl ? { ...p, fileUrl: blobUrl } : p;
      }
      return p;
    })
  );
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

  const syncFromBackend = useCallback(async (navigateToDashboard = false) => {
    const res = await backendApi.getBootstrap();
    if (!res.ok || !res.data) return false;

    const data = res.data;
    setClubs(data.clubs);
    setPositions(data.positions);
    setEvents(data.events);

    if (data.currentUser) {
      setUsers(data.users.length > 0 ? data.users : [data.currentUser]);
      setCurrentUserId(data.currentUser.id);
      const resolvedProofs = await resolveProtectedProofUrls(data.proofs);
      setProofs(resolvedProofs);
      setNotifications(data.notifications);
      setActivities(data.activities);
      setRecommendationStatuses(data.recommendationStatuses);
      setReviewedStudentIds(data.reviewedStudentIds);
      if (navigateToDashboard) {
        setPage(defaultDashboardForRole(data.currentUser.role));
      }
    } else if (getAuthToken()) {
      setAuthToken(null);
      setCurrentUserId(null);
    }
    return true;
  }, []);

  useEffect(() => {
    syncFromBackend(Boolean(getAuthToken()));
  }, [syncFromBackend]);

  const navigate = (nextPage: AppPage, opts?: { clubId?: string; studentId?: string }) => {
    if (opts?.clubId) setSelectedClubId(opts.clubId);
    if (opts?.studentId) setSelectedStudentId(opts.studentId);
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginAsDemo = async (role: UserRole, specificUserId?: string) => {
    clearProtectedBlobCache();
    const res = await backendApi.demoLogin(role, specificUserId);
    if (!res.ok || !res.data) {
      pushToast('error', res.error || 'Could not sign into demo account.');
      return;
    }
    setAuthToken(res.data.token, true);
    await syncFromBackend(true);
    setGlobalSearch('');
    pushToast('success', `Signed in as ${res.data.user.name} (${role.replace('_', ' ')})`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginWithEmail = async (
    email: string,
    password = '',
    rememberMe = true
  ): Promise<{ ok: boolean; error?: string }> => {
    clearProtectedBlobCache();
    const res = await backendApi.login(email.trim().toLowerCase(), password);
    if (!res.ok || !res.data) {
      return { ok: false, error: res.error || 'Invalid email or password.' };
    }
    setAuthToken(res.data.token, rememberMe);
    await syncFromBackend(true);
    setGlobalSearch('');
    pushToast('success', `Welcome back, ${res.data.user.name}!`);
    return { ok: true };
  };

  const signupUser = async (input: SignupInput): Promise<{ ok: boolean; error?: string }> => {
    clearProtectedBlobCache();
    const res = await backendApi.register({
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      password: input.password || 'campus2026',
      role: input.role,
      year: input.year,
      department: input.department,
      college: input.college,
    });
    if (!res.ok || !res.data) {
      return { ok: false, error: res.error || 'Could not create account.' };
    }
    setAuthToken(res.data.token, true);
    await syncFromBackend(true);
    pushToast('success', `Account created for ${res.data.user.name}`);
    return { ok: true };
  };

  const logout = () => {
    setAuthToken(null);
    clearProtectedBlobCache();
    setCurrentUserId(null);
    setPage('landing');
    setGlobalSearch('');
    pushToast('info', 'You have been signed out.');
  };

  const updateCurrentUserProfile = async (patch: Partial<User> & { avatarFile?: File }) => {
    if (!currentUserId) return;
    if (patch.avatarFile) {
      const avatarRes = await backendApi.uploadAvatar(patch.avatarFile);
      if (!avatarRes.ok || !avatarRes.data) {
        pushToast('error', avatarRes.error || 'Failed to upload profile photo.');
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === currentUserId ? avatarRes.data!.user : u))
      );
      pushToast('success', 'Profile photo updated.');
      return;
    }

    const res = await backendApi.updateProfile(patch);
    if (!res.ok || !res.data) {
      pushToast('error', res.error || 'Failed to save profile details.');
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === currentUserId ? res.data!.user : u)));
    pushToast('success', 'Profile details saved.');
  };

  const toggleSkillTag = async (skill: SkillTag) => {
    if (!currentUserId) return;
    const res = await backendApi.toggleSkill(skill);
    if (!res.ok || !res.data) {
      pushToast('error', res.error || 'Failed to update skill.');
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === currentUserId ? res.data!.user : u)));
  };

  const uploadProof = async (input: UploadProofInput) => {
    if (!currentUser) return;
    const res = await backendApi.uploadProof({
      type: input.type,
      title: input.title.trim(),
      skillTag: input.skillTag,
      organization: input.organization?.trim(),
      description: input.description?.trim(),
      fileName: input.fileName,
      fileMime: input.fileMime,
      file: input.file,
    });

    if (!res.ok || !res.data) {
      pushToast('error', res.error || 'Failed to upload talent proof.');
      return;
    }

    const uploaded = res.data.proof;
    const displayProof: TalentProof = {
      ...uploaded,
      fileUrl: input.fileUrl || (await fetchProtectedBlobUrl(uploaded.fileUrl)) || uploaded.fileUrl,
    };

    setProofs((prev) => [displayProof, ...prev]);
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? res.data!.user : u))
    );
    await syncFromBackend(false);
    pushToast('success', `"${uploaded.title}" uploaded and queued for Admin verification.`);
  };

  const deleteProof = async (proofId: string) => {
    const res = await backendApi.deleteProof(proofId);
    if (!res.ok) {
      pushToast('error', res.error || 'Could not remove proof.');
      return;
    }
    setProofs((prev) => prev.filter((p) => p.id !== proofId));
    pushToast('info', 'Talent proof removed from your portfolio.');
  };

  const verifyProof = async (proofId: string, status: VerificationStatus) => {
    const res = await backendApi.verifyProof(proofId, status);
    if (!res.ok || !res.data) {
      pushToast('error', res.error || 'Verification update failed.');
      return;
    }
    const updated = res.data.proof;
    setProofs((prev) =>
      prev.map((p) => (p.id === proofId ? { ...p, status: updated.status } : p))
    );
    pushToast(
      status === 'verified' ? 'success' : 'info',
      status === 'verified'
        ? `Verified "${updated.title}". Student recommendation scores updated automatically.`
        : `Marked "${updated.title}" as rejected.`
    );
  };

  const updateRecommendationStatus = async (
    studentId: string,
    clubId: string,
    status: RecommendationStatus
  ) => {
    const club = clubs.find((c) => c.id === clubId);
    const student = users.find((u) => u.id === studentId);
    if (!club || !student) return;

    const res = await backendApi.updateRecommendationStatus(studentId, clubId, status);
    if (!res.ok || !res.data) {
      pushToast('error', res.error || 'Could not update recommendation status.');
      return;
    }

    setRecommendationStatuses((prev) => ({
      ...prev,
      [res.data!.key]: res.data!.status,
    }));
    setReviewedStudentIds(res.data.reviewedStudentIds);

    pushToast(
      status === 'shortlisted' ? 'success' : 'info',
      status === 'shortlisted'
        ? `${student.name} shortlisted for ${club.name}. Student notified.`
        : `${student.name} marked as rejected for ${club.name}. Student notified.`
    );
  };

  const markStudentReviewed = async (studentId: string, clubId: string) => {
    const res = await backendApi.markStudentReviewed(studentId, clubId);
    if (res.ok && res.data) {
      setReviewedStudentIds(res.data.reviewedStudentIds);
    }
  };

  const toggleEventRegistration = async (eventId: string) => {
    if (!currentUser) return;
    const res = await backendApi.toggleEventRegistration(eventId);
    if (!res.ok || !res.data) {
      pushToast('error', res.error || 'Could not update event registration.');
      return;
    }
    setEvents((prev) =>
      prev.map((item) => (item.id === eventId ? res.data!.event : item))
    );
    await syncFromBackend(false);
    if (res.data.registered) {
      pushToast('success', `Registered for ${res.data.event.title}!`);
    } else {
      pushToast('info', `Cancelled registration for ${res.data.event.title}.`);
    }
  };

  const markNotificationRead = async (notifId: string) => {
    await backendApi.markNotificationRead(notifId);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsRead = async () => {
    if (!currentUser) return;
    await backendApi.markAllNotificationsRead();
    setNotifications((prev) =>
      prev.map((n) => (n.userId === currentUser.id ? { ...n, isRead: true } : n))
    );
    pushToast('info', 'All notifications marked as read.');
  };

  const clearReadNotifications = async () => {
    if (!currentUser) return;
    await backendApi.clearReadNotifications();
    setNotifications((prev) =>
      prev.filter((n) => !(n.userId === currentUser.id && n.isRead))
    );
    pushToast('info', 'Cleared read notifications.');
  };

  const saveClub = async (input: ClubInput, editClubId?: string) => {
    const res = await backendApi.saveClub(input, editClubId);
    if (!res.ok || !res.data) {
      pushToast('error', res.error || 'Failed to save club.');
      return;
    }
    const saved = res.data.club;
    if (editClubId) {
      setClubs((prev) => prev.map((c) => (c.id === editClubId ? saved : c)));
      pushToast('success', `Updated ${saved.name}.`);
    } else {
      setClubs((prev) => [saved, ...prev]);
      pushToast('success', `Added ${saved.name} to the campus directory.`);
    }
  };

  const deleteClub = async (clubId: string) => {
    const club = clubs.find((c) => c.id === clubId);
    const res = await backendApi.deleteClub(clubId);
    if (!res.ok) {
      pushToast('error', res.error || 'Failed to delete club.');
      return;
    }
    setClubs((prev) => prev.filter((c) => c.id !== clubId));
    setPositions((prev) => prev.filter((p) => p.clubId !== clubId));
    pushToast('info', `Removed ${club?.name ?? 'club'} from directory.`);
  };

  const savePosition = async (
    clubId: string,
    title: string,
    description: string,
    status: PositionStatus,
    editPositionId?: string
  ) => {
    const res = await backendApi.savePosition(
      clubId,
      title,
      description,
      status,
      editPositionId
    );
    if (!res.ok || !res.data) {
      pushToast('error', res.error || 'Failed to save position.');
      return;
    }
    const saved = res.data.position;
    if (editPositionId) {
      setPositions((prev) => prev.map((p) => (p.id === editPositionId ? saved : p)));
      pushToast('success', `Updated position "${saved.title}".`);
    } else {
      setPositions((prev) => [saved, ...prev]);
      pushToast('success', `Added position "${saved.title}".`);
    }
  };

  const deletePosition = async (positionId: string) => {
    const res = await backendApi.deletePosition(positionId);
    if (!res.ok) {
      pushToast('error', res.error || 'Failed to delete position.');
      return;
    }
    setPositions((prev) => prev.filter((p) => p.id !== positionId));
    pushToast('info', 'Position removed.');
  };

  const saveEvent = async (input: EventInput, editEventId?: string) => {
    const res = await backendApi.saveEvent(input, editEventId);
    if (!res.ok || !res.data) {
      pushToast('error', res.error || 'Failed to save event.');
      return;
    }
    const saved = res.data.event;
    if (editEventId) {
      setEvents((prev) => prev.map((ev) => (ev.id === editEventId ? saved : ev)));
      pushToast('success', `Updated event "${saved.title}".`);
    } else {
      setEvents((prev) => [saved, ...prev]);
      pushToast('success', `Published "${saved.title}" and notified matching students.`);
    }
  };

  const deleteEvent = async (eventId: string) => {
    const res = await backendApi.deleteEvent(eventId);
    if (!res.ok) {
      pushToast('error', res.error || 'Failed to delete event.');
      return;
    }
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    pushToast('info', 'Event removed.');
  };

  const getAuthorizedProofsForStudent = (studentId: string): TalentProof[] => {
    return proofs.filter(
      (p) => p.userId === studentId && canViewerAccessProof(currentUser, p, clubs)
    );
  };

  const expressPositionInterest = async (positionId: string) => {
    const res = await backendApi.expressPositionInterest(positionId);
    if (!res.ok) {
      pushToast('error', res.error || 'Could not express interest.');
      return;
    }
    pushToast('success', res.data?.message || 'Interest recorded and Club Head notified.');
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
        expressPositionInterest,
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

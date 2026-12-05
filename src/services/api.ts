import {
  ActivityItem,
  AppNotification,
  CampusEvent,
  Club,
  ClubCategory,
  ClubPosition,
  PositionStatus,
  ProofType,
  RecommendationStatus,
  SkillTag,
  TalentProof,
  User,
  UserRole,
  VerificationStatus,
} from '../types';

/**
 * Club Connect API Service Adapter
 *
 * Connects the React frontend to the Node.js / Express + MongoDB + JWT REST backend.
 */

export interface AuthResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export const API_ENDPOINTS = {
  authLogin: '/api/auth/login',
  authSignup: '/api/auth/register',
  authDemo: '/api/auth/demo',
  authMe: '/api/auth/me',
  authForgot: '/api/auth/forgot-password',
  bootstrap: '/api/bootstrap',
  users: '/api/users',
  clubs: '/api/clubs',
  positions: '/api/positions',
  proofs: '/api/proofs',
  recommendations: '/api/recommendations',
  events: '/api/events',
  notifications: '/api/notifications',
  admin: '/api/admin',
} as const;

const TOKEN_STORAGE_KEY = 'club_connect_jwt_token';
const API_BASE = (import.meta as { env?: Record<string, string> }).env?.VITE_API_BASE_URL || '';

export function simulateNetworkDelay(ms = 240): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null, rememberMe = true): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    if (!token) return;
    if (rememberMe) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<AuthResponse<T>> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload?.ok === false) {
      return {
        ok: false,
        error: payload?.error || `Request failed (${response.status})`,
      };
    }
    return { ok: true, data: payload.data as T };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to reach Club Connect server.',
    };
  }
}

const protectedBlobCache = new Map<string, string>();

export async function fetchProtectedBlobUrl(fileUrl?: string): Promise<string | undefined> {
  if (!fileUrl) return undefined;
  if (!fileUrl.startsWith('/api/proofs/')) return fileUrl;

  const cached = protectedBlobCache.get(fileUrl);
  if (cached) return cached;

  const token = getAuthToken();
  if (!token) return undefined;

  try {
    const res = await fetch(`${API_BASE}${fileUrl}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return undefined;
    const contentType = res.headers.get('Content-Type') || '';
    if (contentType.includes('application/json')) return undefined;
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    protectedBlobCache.set(fileUrl, objectUrl);
    return objectUrl;
  } catch {
    return undefined;
  }
}

export function clearProtectedBlobCache(): void {
  for (const url of protectedBlobCache.values()) {
    URL.revokeObjectURL(url);
  }
  protectedBlobCache.clear();
}

export interface BootstrapPayload {
  currentUser: User | null;
  clubs: Club[];
  positions: ClubPosition[];
  events: CampusEvent[];
  users: User[];
  proofs: TalentProof[];
  notifications: AppNotification[];
  activities: ActivityItem[];
  recommendationStatuses: Record<string, RecommendationStatus>;
  reviewedStudentIds: string[];
  hiddenProofCountsByStudent: Record<string, number>;
}

export const backendApi = {
  getBootstrap: () => apiRequest<BootstrapPayload>(API_ENDPOINTS.bootstrap),

  login: (email: string, password: string) =>
    apiRequest<{ token: string; user: User }>(API_ENDPOINTS.authLogin, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    year?: string;
    department?: string;
    college?: string;
  }) =>
    apiRequest<{ token: string; user: User }>(API_ENDPOINTS.authSignup, {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  demoLogin: (role: UserRole, userId?: string) =>
    apiRequest<{ token: string; user: User }>(API_ENDPOINTS.authDemo, {
      method: 'POST',
      body: JSON.stringify({ role, userId }),
    }),

  forgotPassword: (email: string) =>
    apiRequest<{ message: string }>(API_ENDPOINTS.authForgot, {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  updateProfile: (patch: Partial<User>) =>
    apiRequest<{ user: User }>(`${API_ENDPOINTS.users}/me`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  toggleSkill: (skill: SkillTag) =>
    apiRequest<{ user: User }>(`${API_ENDPOINTS.users}/me/skills`, {
      method: 'PUT',
      body: JSON.stringify({ skill }),
    }),

  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append('avatar', file);
    return apiRequest<{ user: User }>(`${API_ENDPOINTS.users}/me/avatar`, {
      method: 'POST',
      body: form,
    });
  },

  uploadProof: (input: {
    type: ProofType;
    title: string;
    skillTag: SkillTag;
    organization?: string;
    description?: string;
    fileName: string;
    fileMime?: string;
    file?: File;
  }) => {
    const form = new FormData();
    form.append('type', input.type);
    form.append('title', input.title);
    form.append('skillTag', input.skillTag);
    if (input.organization) form.append('organization', input.organization);
    if (input.description) form.append('description', input.description);
    form.append('fileName', input.fileName);
    if (input.fileMime) form.append('fileMime', input.fileMime);
    if (input.file) form.append('file', input.file);

    return apiRequest<{ proof: TalentProof; user: User }>(API_ENDPOINTS.proofs, {
      method: 'POST',
      body: form,
    });
  },

  deleteProof: (proofId: string) =>
    apiRequest<{ deletedId: string }>(`${API_ENDPOINTS.proofs}/${proofId}`, {
      method: 'DELETE',
    }),

  verifyProof: (proofId: string, status: VerificationStatus) =>
    apiRequest<{ proof: TalentProof }>(`${API_ENDPOINTS.admin}/proofs/${proofId}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  updateRecommendationStatus: (
    studentId: string,
    clubId: string,
    status: RecommendationStatus
  ) =>
    apiRequest<{
      key: string;
      studentId: string;
      clubId: string;
      status: RecommendationStatus;
      reviewedStudentIds: string[];
    }>(`${API_ENDPOINTS.recommendations}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ studentId, clubId, status }),
    }),

  markStudentReviewed: (studentId: string, clubId: string) =>
    apiRequest<{ newlyReviewed: boolean; reviewedStudentIds: string[] }>(
      `${API_ENDPOINTS.recommendations}/review`,
      {
        method: 'POST',
        body: JSON.stringify({ studentId, clubId }),
      }
    ),

  toggleEventRegistration: (eventId: string) =>
    apiRequest<{ event: CampusEvent; registered: boolean }>(
      `${API_ENDPOINTS.events}/${eventId}/register`,
      { method: 'POST' }
    ),

  markNotificationRead: (notifId: string) =>
    apiRequest(`${API_ENDPOINTS.notifications}/${notifId}/read`, { method: 'PATCH' }),

  markAllNotificationsRead: () =>
    apiRequest(`${API_ENDPOINTS.notifications}/read-all`, { method: 'PATCH' }),

  clearReadNotifications: () =>
    apiRequest(`${API_ENDPOINTS.notifications}/clear-read`, { method: 'DELETE' }),

  saveClub: (
    input: {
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
    },
    editClubId?: string
  ) =>
    apiRequest<{ club: Club }>(
      editClubId ? `${API_ENDPOINTS.clubs}/${editClubId}` : API_ENDPOINTS.clubs,
      {
        method: editClubId ? 'PUT' : 'POST',
        body: JSON.stringify(input),
      }
    ),

  deleteClub: (clubId: string) =>
    apiRequest<{ deletedId: string }>(`${API_ENDPOINTS.clubs}/${clubId}`, {
      method: 'DELETE',
    }),

  savePosition: (
    clubId: string,
    title: string,
    description: string,
    status: PositionStatus,
    editPositionId?: string
  ) =>
    apiRequest<{ position: ClubPosition }>(
      editPositionId ? `${API_ENDPOINTS.positions}/${editPositionId}` : API_ENDPOINTS.positions,
      {
        method: editPositionId ? 'PUT' : 'POST',
        body: JSON.stringify({ clubId, title, description, status }),
      }
    ),

  deletePosition: (positionId: string) =>
    apiRequest<{ deletedId: string }>(`${API_ENDPOINTS.positions}/${positionId}`, {
      method: 'DELETE',
    }),

  saveEvent: (
    input: {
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
    },
    editEventId?: string
  ) =>
    apiRequest<{ event: CampusEvent }>(
      editEventId ? `${API_ENDPOINTS.events}/${editEventId}` : API_ENDPOINTS.events,
      {
        method: editEventId ? 'PUT' : 'POST',
        body: JSON.stringify(input),
      }
    ),

  deleteEvent: (eventId: string) =>
    apiRequest<{ deletedId: string }>(`${API_ENDPOINTS.events}/${eventId}`, {
      method: 'DELETE',
    }),

  expressPositionInterest: (positionId: string) =>
    apiRequest<{ message: string }>(`${API_ENDPOINTS.positions}/${positionId}/interest`, {
      method: 'POST',
    }),
};

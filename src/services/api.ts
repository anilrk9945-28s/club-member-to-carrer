/**
 * Club Connect API Service Adapter
 *
 * Structured to mirror a production Node.js / Express + JWT + Cloud Storage backend.
 * In this frontend prototype, requests resolve cleanly against local state so backend
 * REST endpoints can replace these methods without rewriting UI components.
 */

export interface AuthResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export const API_ENDPOINTS = {
  authLogin: '/api/auth/login',
  authSignup: '/api/auth/register',
  clubs: '/api/clubs',
  positions: '/api/positions',
  proofs: '/api/proofs',
  recommendations: '/api/recommendations',
  events: '/api/events',
  notifications: '/api/notifications',
} as const;

export function simulateNetworkDelay(ms = 240): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

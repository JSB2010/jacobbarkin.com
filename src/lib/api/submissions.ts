/**
 * Submissions API Service
 * 
 * Client-side service for interacting with the submissions API.
 * Uses the D1-backed API endpoints.
 */

import type { ContactSubmission } from "@/lib/db/submissions";

export type NotificationStatus =
  | "pending" | "sending" | "retrying" | "accepted" | "failed"
  | "delivered" | "delayed" | "bounced" | "complained" | "suppressed";

export interface Submission extends ContactSubmission {
  notification_status: NotificationStatus | null;
  notification_attempts?: number | null;
  notification_next_attempt_at?: string | null;
  notification_updated_at?: string | null;
  notification_error?: string | null;
}

export interface SubmissionStats {
  total: number;
  today: number;
  week: number;
  month: number;
  attention: number;
  accepted: number;
  delivered: number;
}

// API response types
interface SubmissionsResponse {
  success: boolean;
  submissions: Submission[];
  total: number;
  limit: number;
  offset: number;
  error?: string;
}

interface SubmissionActionResponse {
  success: boolean;
  message?: string;
  error?: string;
}

export class UnauthorizedError extends Error {
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

// Fetch options
interface FetchSubmissionsOptions {
  limit?: number;
  offset?: number;
  status?: string;
  search?: string;
  attention?: boolean;
  orderBy?: string;
  order?: 'ASC' | 'DESC';
}

/**
 * Fetch submissions from the API
 */
export async function fetchSubmissions(
  options: FetchSubmissionsOptions = {}
): Promise<SubmissionsResponse> {
  const params = new URLSearchParams();
  
  if (options.limit) params.set('limit', options.limit.toString());
  if (options.offset) params.set('offset', options.offset.toString());
  if (options.status) params.set('status', options.status);
  if (options.attention) params.set('attention', '1');
  if (options.search) params.set('search', options.search);
  if (options.orderBy) params.set('orderBy', options.orderBy);
  if (options.order) params.set('order', options.order);

  return fetchSubmissionData(params);
}

export async function fetchSubmissionStats(): Promise<SubmissionStats> {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const week = new Date(today);
  week.setDate(today.getDate() - today.getDay());
  const month = new Date(now.getFullYear(), now.getMonth(), 1);
  return fetchSubmissionData(new URLSearchParams({
    stats: "1",
    today: today.toISOString(),
    week: week.toISOString(),
    month: month.toISOString(),
  }));
}

async function fetchSubmissionData(params: URLSearchParams) {
  const response = await fetch(`/api/admin/submissions?${params.toString()}`);
  
  if (!response.ok) {
    if (response.status === 401) {
      throw new UnauthorizedError();
    }
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP error ${response.status}`);
  }

  return response.json();
}

/**
 * Delete a submission
 */
export async function deleteSubmission(id: string): Promise<SubmissionActionResponse> {
  const response = await fetch(`/api/admin/submissions?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new UnauthorizedError();
    }
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP error ${response.status}`);
  }

  return response.json();
}

/**
 * Update submission status
 */
export async function updateSubmissionStatus(
  id: string,
  status: 'new' | 'read' | 'replied' | 'archived'
): Promise<SubmissionActionResponse> {
  const response = await fetch(`/api/admin/submissions?id=${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new UnauthorizedError();
    }
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP error ${response.status}`);
  }

  return response.json();
}

/**
 * Update submission priority
 */
export async function updateSubmissionPriority(
  id: string,
  priority: number
): Promise<SubmissionActionResponse> {
  const response = await fetch(`/api/admin/submissions?id=${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ priority }),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new UnauthorizedError();
    }
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP error ${response.status}`);
  }

  return response.json();
}

/**
 * Search submissions
 */
export async function searchSubmissions(
  query: string,
  options: Omit<FetchSubmissionsOptions, 'search'> = {}
): Promise<SubmissionsResponse> {
  return fetchSubmissions({ ...options, search: query });
}

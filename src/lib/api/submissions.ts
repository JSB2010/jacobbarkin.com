import { contactFormSchema } from "../contact/schema";

/**
 * Submissions API Service
 * 
 * Client-side service for interacting with the submissions API.
 * Uses the D1-backed API endpoints.
 */

export type NotificationStatus =
  | "pending" | "sending" | "retrying" | "accepted" | "failed"
  | "delivered" | "delayed" | "bounced" | "complained" | "suppressed";

export interface Submission {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: "new" | "read" | "replied" | "archived";
  priority: number;
  created_at: string;
  updated_at: string;
  ip_address: string | null;
  user_agent: string | null;
  source: string;
  notification_status: NotificationStatus | null;
  notification_attempts?: number | null;
  notification_next_attempt_at?: string | null;
  notification_updated_at?: string | null;
  notification_error?: string | null;
}

// Older submissions may predate the current validation rules. Limit mail
// drafts to one recipient and one single-line subject in both inbox views.
export function replyHref({ email, subject }: Pick<Submission, "email" | "subject">) {
  const recipient = contactFormSchema.shape.email.safeParse(email);
  if (!recipient.success) return undefined;
  const [local, domain] = recipient.data.split("@");
  const title = contactFormSchema.shape.subject.safeParse(subject);
  const reply = title.success ? title.data : "Website inquiry";
  return `mailto:${encodeURIComponent(local)}@${encodeURIComponent(domain)}?subject=${encodeURIComponent("Re: " + reply.toWellFormed())}`;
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

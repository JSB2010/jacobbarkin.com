import type { NotificationStatus, Submission } from "@/lib/api/submissions";

const labels: Record<NotificationStatus, string> = {
  pending: "Queued",
  sending: "Sending",
  retrying: "Waiting to retry",
  accepted: "Accepted by Resend",
  failed: "Failed",
  delivered: "Delivered",
  delayed: "Delivery delayed",
  bounced: "Bounced",
  complained: "Marked as spam",
  suppressed: "Suppressed",
};

export function NotificationStatusText({ submission, details = false }: {
  submission: Submission;
  details?: boolean;
}) {
  const status = submission.notification_status;
  const label = status ? labels[status] : "Not tracked";
  return (
    <div className="space-y-1 text-sm">
      <p className={details ? "font-medium" : "text-xs text-muted-foreground"}>
        Admin email · {label}
      </p>
      {details && status && (
        <div className="space-y-1 text-xs text-muted-foreground">
          {status === "accepted" && <p>Delivery is unconfirmed. After 24 hours, check the message in Resend before sending it again.</p>}
          {status === "delivered" && <p>The receiving mail server confirmed delivery.</p>}
          <p>
            Attempts: {submission.notification_attempts}
            {submission.notification_updated_at && (
              <> · Updated {new Date(submission.notification_updated_at).toLocaleString()}</>
            )}
          </p>
          {submission.notification_error && <p>Error: {submission.notification_error}</p>}
          {status === "retrying" && submission.notification_next_attempt_at && (
            <p>Next retry: {new Date(submission.notification_next_attempt_at).toLocaleString()}</p>
          )}
        </div>
      )}
    </div>
  );
}

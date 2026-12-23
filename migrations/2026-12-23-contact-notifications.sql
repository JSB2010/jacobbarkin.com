-- Only new submissions enter the queue. Do not send mail for historical rows.
CREATE TABLE IF NOT EXISTS contact_notifications (
  submission_id TEXT PRIMARY KEY NOT NULL REFERENCES contact_submissions(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending', 'sending', 'retrying', 'accepted', 'failed',
    'delivered', 'delayed', 'bounced', 'complained', 'suppressed'
  )),
  message_id TEXT UNIQUE,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  next_attempt_at TEXT,
  last_error TEXT,
  last_event_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_contact_notifications_due
  ON contact_notifications(next_attempt_at) WHERE next_attempt_at IS NOT NULL;

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, ArrowLeft, Clock, Loader2, Mail, Save } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { AdminShell } from '@/components/admin/admin-shell';
import type { Submission } from '@/lib/api/submissions';
import { NotificationStatusText } from '@/components/admin/notification-status';

type Details = Pick<Submission, 'status' | 'priority'>;

export function changedDetails(original: Details, draft: Details) {
  const changes: Partial<Details> = {};
  if (draft.status !== original.status) changes.status = draft.status;
  if (draft.priority !== original.priority) changes.priority = draft.priority;
  return changes;
}

// A mail client can open a draft, but the site cannot tell if it was sent.
export function replyHref({ email, subject }: Pick<Submission, 'email' | 'subject'>) {
  const recipient = encodeURIComponent(email).replace('%40', '@');
  return `mailto:${recipient}?subject=${encodeURIComponent('Re: ' + (subject || 'Website inquiry'))}`;
}

export default function SubmissionDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { toast } = useToast();
  const { id } = params;

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);

  const [status, setStatus] = useState<Submission['status']>('new');
  const [priority, setPriority] = useState(3);
  const changes = submission ? changedDetails(submission, { status, priority }) : {};
  const dirty = Object.keys(changes).length > 0;
  const endpoint = `/api/admin/submissions?id=${encodeURIComponent(id)}`;

  const signIn = useCallback(() => {
    toast({
      title: 'Session expired',
      description: 'Please sign in again to access submissions.',
      variant: 'destructive',
    });
    router.push('/sign-in');
  }, [router, toast]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      setIsLoading(true);
      setError(null);
      setSubmission(null);
      try {
        const response = await fetch(endpoint, { signal });
        if (response.status === 401) return signIn();
        if (response.status === 404) return setError('Submission not found.');
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (signal.aborted) return;
        const item: Submission | undefined = result.submissions?.[0];
        if (!item || item.id !== id) throw new Error();
        // Legacy rows can have nulls in the two editable columns.
        const saved = { ...item, status: item.status ?? 'new', priority: item.priority ?? 3 };
        setSubmission(saved);
        setStatus(saved.status);
        setPriority(saved.priority);
      } catch {
        if (!signal.aborted) setError('Unable to load this submission. Please reload the page.');
      } finally {
        if (!signal.aborted) setIsLoading(false);
      }
    }

    void load();
    return () => controller.abort();
  }, [endpoint, id, signIn]);

  async function saveChanges() {
    if (!submission || !dirty || isSaving) return;
    setIsSaving(true);
    setError(null);
    try {
      const response = await fetch(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes),
      });
      if (response.status === 401) return signIn();
      if (response.status === 404) {
        setSubmission(null);
        setError('Submission no longer exists.');
        return;
      }
      if (!response.ok || !(await response.json()).success) throw new Error();
      setSubmission({ ...submission, ...changes });
      toast({ title: 'Changes saved' });
    } catch {
      setError('Couldn’t confirm your changes. Please try saving again.');
    } finally {
      setIsSaving(false);
    }
  }

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  // Handle back button
  const handleBack = () => {
    router.push('/admin/submissions');
  };

  return (
    <AdminShell
      title="Submission Details"
      description="Review the message and update its status or priority."
      icon={Mail}
    >
      <div className="mb-4">
        <Button
          variant="outline"
          onClick={handleBack}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Submissions
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mb-4" />
          <p className="text-muted-foreground">Loading submission...</p>
        </div>
      ) : error && !submission ? (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
              <p role="alert">{error}</p>
            </div>
          </CardContent>
        </Card>
      ) : submission ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 [overflow-wrap:anywhere]">
          {/* Main content */}
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>{submission.subject || 'Website inquiry'}</CardTitle>
                <CardDescription>
                  From {submission.name} ({submission.email})
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="p-4 bg-muted rounded-md whitespace-pre-wrap">
                  {submission.message}
                </div>
                <Button asChild className="mt-6">
                  <a href={replyHref(submission)}>
                    <Mail className="mr-2 h-4 w-4" aria-hidden />
                    Reply via Email
                  </a>
                </Button>
                <p className="mt-2 text-sm text-muted-foreground">
                  After you send a reply in your email app, select Replied and save your changes.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Details</CardTitle>
              </CardHeader>

              <CardContent>
                <div className="space-y-6">
                  {/* Status */}
                  <div className="space-y-2">
                    <label htmlFor="submission-status" className="text-sm font-medium">Status</label>
                    <Select
                      disabled={isSaving}
                      value={status}
                      onValueChange={(value: Submission['status']) => setStatus(value)}
                    >
                      <SelectTrigger id="submission-status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="read">Read</SelectItem>
                        <SelectItem value="replied">Replied</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Priority */}
                  <div className="space-y-2">
                    <label htmlFor="submission-priority" className="text-sm font-medium">Priority</label>
                    <Select
                      disabled={isSaving}
                      value={priority.toString()}
                      onValueChange={(value) => setPriority(parseInt(value, 10))}
                    >
                      <SelectTrigger id="submission-priority">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Highest</SelectItem>
                        <SelectItem value="2">High</SelectItem>
                        <SelectItem value="3">Medium</SelectItem>
                        <SelectItem value="4">Low</SelectItem>
                        <SelectItem value="5">Lowest</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Metadata */}
                  <div className="space-y-2 pt-4 border-t">
                    <NotificationStatusText submission={submission} details />
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Submitted:</span>
                      <span>{formatDate(submission.created_at)}</span>
                    </div>
                  </div>

                  {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                  <Button
                    className="w-full"
                    onClick={saveChanges}
                    disabled={isSaving || !dirty}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}

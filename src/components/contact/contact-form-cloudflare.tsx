"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle, Mail } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useHydrated } from "@/hooks/use-hydrated";
import { contactFormSchema, type ContactFormValues } from "@/lib/contact/schema";
import styles from "@/app/contact/contact.module.css";

const fields = [
  { id: "name", label: "Name", autoComplete: "name" },
  { id: "email", label: "Email", autoComplete: "email" },
  { id: "subject", label: "Subject", autoComplete: undefined },
  { id: "message", label: "Message", autoComplete: undefined },
] as const;

const contactEmail = "mailto:jacobsamuelbarkin@gmail.com";

export function ContactFormCloudflare() {
  const ready = useHydrated();
  const [submitted, setSubmitted] = useState(false);
  const pending = useRef(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
  });

  const submit = handleSubmit(async (data) => {
    if (!navigator.onLine) {
      setError("root", { message: "You’re offline. Reconnect and try again." });
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          ...data,
          userAgent: navigator.userAgent.slice(0, 1024),
          source: "website_contact_form_cloudflare",
        }),
      });

      if (response.status === 429) {
        setError("root", { message: "Too many attempts. Please wait one minute and try again." });
        return;
      }
      if (response.status === 413) {
        setError("root", { message: "Your message is too long. Please shorten it and try again." });
        return;
      }

      const result = response.ok ? await response.json() : null;
      if (!response.ok || result?.success === false) {
        setError("root", { message: "Your message couldn’t be submitted. Please try again." });
        return;
      }
      if (result?.success !== true) {
        setError("root", { message: "I can’t confirm whether your message went through." });
        return;
      }

      reset();
      setSubmitted(true);
    } catch (error) {
      if (error instanceof SyntaxError) {
        setError("root", { message: "I can’t confirm whether your message went through." });
        return;
      }
      setError("root", {
        message: controller.signal.aborted
          ? "The request timed out. I can’t confirm whether your message went through."
          : "The connection was interrupted. I can’t confirm whether your message went through.",
      });
    } finally {
      window.clearTimeout(timer);
    }
  });

  // Keep the submit button focusable during a request. Also guard implicit
  // submissions from the keyboard, including ones before React renders again.
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setSubmitted(false);
    try {
      await submit(event);
    } finally {
      pending.current = false;
    }
  }

  return (
    <form
      aria-label="Send Jacob a message"
      className={styles.form}
      method="post"
      noValidate
      onSubmit={onSubmit}
      onChange={() => setSubmitted(false)}
    >
      <noscript>
        Please <a href={contactEmail}>email me directly</a> or enable JavaScript to send this form.
      </noscript>
      <div hidden inert>
        <label>
          Leave this field blank
          <input type="text" {...register("website")} autoComplete="off" tabIndex={-1} />
        </label>
      </div>
      <div className={styles.fields}>
        {fields.map(({ id, label, autoComplete }) => {
          const error = errors[id];
          const inputProps = {
            ...register(id),
            id,
            autoComplete,
            required: true,
            readOnly: isSubmitting,
            "aria-invalid": Boolean(error),
            "aria-describedby": error ? `${id}-error` : undefined,
            className: styles.control,
          };

          return (
            <div key={id} className={styles.field}>
              <label htmlFor={id}>{label}</label>
              {id === "message" ? (
                <Textarea {...inputProps} rows={5} />
              ) : (
                <Input {...inputProps} type={id === "email" ? "email" : "text"} />
              )}
              {error && (
                <p id={`${id}-error`} className={styles.error}>
                  {error.message}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className={styles.actions}>
        <button
          type="submit"
          disabled={!ready}
          className={`cta ${styles.submit}`}
          aria-disabled={!ready || isSubmitting}
          aria-describedby={errors.root ? "submission-error" : undefined}
          onClick={event => {
            if (pending.current || isSubmitting) event.preventDefault();
          }}
        >
          <Mail className="size-5" aria-hidden />
          {!ready ? "Loading form…" : isSubmitting ? "Sending…" : "Send message"}
        </button>
        <ContactRoute />
        <div role="status" aria-atomic="true">
          {!ready && <a className="text-link" href={contactEmail}>Email me directly</a>}
          {isSubmitting ? <span className="sr-only">Sending message…</span> : submitted && (
            <p className={styles.success}>
              <CheckCircle size={20} aria-hidden /> Message submitted. Thanks for getting in touch!
            </p>
          )}
        </div>
        {errors.root && (
          <div id="submission-error" role="alert" className={styles.error}>
            <AlertCircle size={20} aria-hidden />
            <p>
              {errors.root.message} You can also <a href={contactEmail}>email me directly</a>.
            </p>
          </div>
        )}
        <p className={styles.notice}>
          By sending a message, you agree that the information submitted here may be stored and used to
          respond to you as described in the <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </div>
    </form>
  );
}

// The end of the line follows the button when inline errors change the form height.
function ContactRoute() {
  const path = "M-3000 134 H273 Q286 134 295 125 L338 82 Q347 73 360 73 H518 Q531 73 541 83 L550 92 Q559 101 572 101 H600 Q613 101 622 92 L714 0";
  return (
    <div aria-hidden className={styles.route}>
      <svg width="714" height="145" fill="none">
        <path d={path} stroke="white" strokeWidth="10" />
        <path d={path} stroke="currentColor" strokeWidth="5" />
        <g fill="currentColor" stroke="white" strokeWidth="2">
          <circle cx="234" cy="134" r="9" />
          <circle cx="493" cy="73" r="9" />
          <circle cx="714" cy="0" r="9" />
        </g>
        <g fill="white">
          <circle cx="234" cy="134" r="4.5" />
          <circle cx="493" cy="73" r="4.5" />
          <circle cx="714" cy="0" r="4.5" />
        </g>
      </svg>
    </div>
  );
}

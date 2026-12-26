"use client";

import { useActionState, useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { CalendarClock, MessageSquare, CheckCircle2, Clock } from "lucide-react";
import { submitLeadAction } from "@/lib/actions/lead";
import { initialActionState } from "@/lib/actions/result";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/label";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { CONTACT_TOPICS, DEFAULT_CONTACT_TOPIC } from "@/lib/contact-topics";
import { cn } from "@/lib/utils";

type Mode = "enquiry" | "consultation";

/**
 * Field styling for the white form card: dark text on white, a border with 3:1
 * contrast, and a placeholder that stays readable (AA) rather than faint grey.
 */
const FIELD =
  "rounded-xl border-slate-500/80 px-4 text-[15px] placeholder:text-slate-500 hover:border-brand-700 focus:border-brand-700 focus:ring-brand-700/15 focus-visible:rounded-xl!";
const FIELD_HEIGHT = "h-12 max-sm:h-12";

const SLOT_HOURS = [10, 12, 15, 17];
/** IST dates (MM-DD) with no consultation slots, besides weekends. */
const CLOSED_DAYS = ["12-25", "01-01"];
const IST_OFFSET_MS = (5 * 60 + 30) * 60000;

type Day = { key: string; label: string; slots: { iso: string; time: string }[] };

function istDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function buildSlots(): Day[] {
  const days: Day[] = [];
  for (let offset = 1, added = 0; added < 7 && offset < 21; offset++) {
    const key = istDateKey(new Date(Date.now() + offset * 86400000));
    const [y, m, d] = key.split("-").map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    if (dow === 0 || dow === 6) continue; // skip weekends
    if (CLOSED_DAYS.includes(key.slice(5))) continue; // skip 25 Dec and 1 Jan
    const slots = SLOT_HOURS.map((h) => {
      const iso = new Date(Date.UTC(y, m - 1, d, h, 0) - IST_OFFSET_MS).toISOString();
      const time = `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? "PM" : "AM"}`;
      return { iso, time };
    });
    const label = new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
    days.push({ key, label, slots });
    added++;
  }
  return days;
}

export function ContactForm({
  consultation,
  initialTopic = DEFAULT_CONTACT_TOPIC,
}: {
  consultation: boolean;
  /** Pre-selected topic, e.g. from /contact?service=<slug>. */
  initialTopic?: string;
}) {
  const [state, action] = useActionState(submitLeadAction, initialActionState);
  const [mode, setMode] = useState<Mode>(consultation ? "consultation" : "enquiry");
  const [requestKey, setRequestKey] = useState("");
  const [topic, setTopic] = useState(initialTopic);
  const [days, setDays] = useState<Day[]>([]);
  const [slot, setSlot] = useState("");

  // Generate idempotency key and slot list client-side to avoid hydration drift.
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setRequestKey(crypto.randomUUID());
      setDays(buildSlots());
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (state.ok) trackEvent("generate_lead", { lead_type: mode, lead_topic: topic || undefined });
    // Fire once per successful submission, not when the mode/topic inputs change afterwards.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.ok]);

  if (state.ok) {
    return (
      <div className="rounded-[2rem] border border-ink/10 bg-white p-8 text-center shadow-[0_40px_90px_-60px_rgba(11,23,22,0.45)] sm:p-12">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-night-950 text-brand-300">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">Thank you!</h2>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-700">
          {state.message ?? "We've received your message and will be in touch soon."}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink
            href="/tools"
            variant="secondary"
            className="h-11 w-full rounded-full border-ink/20 px-6 motion-reduce:transform-none motion-reduce:transition-none sm:w-auto"
          >
            Browse widgets
          </ButtonLink>
          <ButtonLink
            href="/signup"
            className="h-11 w-full rounded-full px-6 motion-reduce:transform-none motion-reduce:transition-none sm:w-auto"
          >
            Start free
          </ButtonLink>
        </div>
      </div>
    );
  }

  const chosenSlotLabel = (() => {
    for (const day of days) {
      const s = day.slots.find((x) => x.iso === slot);
      if (s) return `${day.label}, ${s.time} IST`;
    }
    return "";
  })();

  return (
    <div className="rounded-[2rem] border border-ink/10 bg-white p-6 shadow-[0_40px_90px_-60px_rgba(11,23,22,0.45)] sm:p-10">
      {/* Tabs */}
      <div
        className="mb-8 grid grid-cols-1 gap-1 rounded-[1.5rem] bg-cream p-1.5 sm:grid-cols-2 sm:rounded-full"
        role="group"
        aria-label="Contact form type"
      >
        <TabButton
          active={mode === "enquiry"}
          onClick={() => setMode("enquiry")}
          icon={<MessageSquare className="h-4 w-4" aria-hidden="true" />}
        >
          Send an enquiry
        </TabButton>
        <TabButton
          active={mode === "consultation"}
          onClick={() => setMode("consultation")}
          icon={<CalendarClock className="h-4 w-4" aria-hidden="true" />}
        >
          Book a free consultation
        </TabButton>
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {mode === "enquiry" ? "Enquiry form selected." : "Consultation booking form selected."}
      </p>

      {state.error && (
        <Alert tone="error" className="mb-4">
          {state.error}
        </Alert>
      )}

      <form action={action} className="space-y-1">
        <input type="hidden" name="requestKey" value={requestKey} />
        <input type="hidden" name="source" value={mode === "consultation" ? "consultation" : "quote"} />

        <div className="grid gap-x-4 sm:grid-cols-2">
          <Field label="Your name" htmlFor="name" error={state.fieldErrors?.name}>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              placeholder="Asha Rao"
              required
              className={cn(FIELD, FIELD_HEIGHT)}
            />
          </Field>
          <Field label="Email" htmlFor="email" error={state.fieldErrors?.email}>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              className={cn(FIELD, FIELD_HEIGHT)}
            />
          </Field>
        </div>

        <Field label="Phone (optional)" htmlFor="phone" error={state.fieldErrors?.phone}>
          <Input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="Include country code"
            className={cn(FIELD, FIELD_HEIGHT)}
          />
        </Field>

        {/* Enquiries route by serviceTopic. Consultations keep serviceTopic="consultation"
            (the Consultations queue) and send the chosen topic as projectTopic. */}
        <Field
          label={mode === "enquiry" ? "What can we help with?" : "What is the consultation about?"}
          htmlFor="serviceTopic"
        >
          <Select
            id="serviceTopic"
            name={mode === "enquiry" ? "serviceTopic" : "projectTopic"}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className={cn(FIELD, FIELD_HEIGHT)}
          >
            {CONTACT_TOPICS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </Field>

        {mode === "enquiry" ? (
          <>
            <Field label="Message" htmlFor="message" error={state.fieldErrors?.message}>
              <Textarea
                id="message"
                name="message"
                placeholder="Tell us a bit about your business and goals…"
                className={cn(FIELD, "min-h-32 py-3")}
              />
            </Field>
            <input type="hidden" name="scheduledSlot" value="" />
            <SubmitButton className="mt-3 h-12 w-full rounded-full text-base font-semibold" pendingText="Sending…">
              Send message
            </SubmitButton>
          </>
        ) : (
          <>
            <input type="hidden" name="serviceTopic" value="consultation" />
            <input type="hidden" name="scheduledSlot" value={slot} />

            <p className="mb-2 mt-1 text-sm font-medium text-slate-700">Choose a preferred time (IST). Our team will confirm availability.</p>
            {days.length === 0 ? (
              <p
                className="flex items-center gap-2 rounded-2xl border border-ink/10 bg-cream px-4 py-3.5 text-sm text-slate-700"
                role="status"
              >
                <Clock className="h-4 w-4" aria-hidden="true" /> Loading available slots…
              </p>
            ) : (
              <div className="max-h-72 space-y-4 overflow-y-auto rounded-2xl border border-ink/10 bg-cream p-4">
                {days.map((day) => (
                  <div key={day.key}>
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-700">{day.label}</p>
                    <div className="flex flex-wrap gap-2">
                      {day.slots.map((s) => (
                        <button
                          key={s.iso}
                          type="button"
                          onClick={() => setSlot(s.iso)}
                          aria-label={`${day.label}, ${s.time} IST`}
                          aria-pressed={slot === s.iso}
                          className={cn(
                            "min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-out active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none",
                            slot === s.iso
                              ? "border-night-950 bg-night-950 text-white shadow-sm shadow-night-950/20"
                              : "border-slate-500/80 bg-white text-ink hover:border-brand-700 hover:text-brand-800",
                          )}
                        >
                          {s.time}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {chosenSlotLabel && (
              <p className="mt-3 text-sm text-brand-800" role="status" aria-live="polite">
                Selected: <span className="font-semibold">{chosenSlotLabel}</span>
              </p>
            )}

            <Field label="Anything we should prepare? (optional)" htmlFor="message" className="mt-5">
              <Textarea
                id="message"
                name="message"
                placeholder="Your goals, current setup, questions…"
                className={cn(FIELD, "min-h-32 py-3")}
              />
            </Field>

            <SubmitButton
              className="mt-3 h-12 w-full rounded-full text-base font-semibold"
              pendingText="Requesting…"
              disabled={!slot}
            >
              Request this slot
            </SubmitButton>
            {!slot && <p className="mt-3 text-center text-xs text-slate-600">Select a time slot to continue.</p>}
          </>
        )}
      </form>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        // The global :focus-visible outline (globals.css) draws the focus ring.
        "flex min-h-11 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-[color,background-color,box-shadow,transform] duration-200 ease-out motion-reduce:transform-none motion-reduce:transition-none",
        active
          ? "bg-night-950 text-white shadow-sm"
          : "text-slate-700 hover:bg-white hover:text-ink active:scale-[0.98]",
      )}
    >
      {icon}
      {children}
    </button>
  );
}

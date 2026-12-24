"use server";

import { contactTopicLabel } from "@/lib/contact-topics";
import { createLead } from "@/lib/leads";
import { sendMail } from "@/lib/mail";
import { leadSchema, fieldErrors } from "@/lib/validation";
import { fail, succeed, type ActionState } from "@/lib/actions/result";

// Public lead-capture action (agency lead engine §9.5, RW-11). Used by the contact,
// consultation, tool-demo, and Shopify install-help forms. Idempotent on requestKey
// (INV-12) via createLead. Confirmation email is non-blocking (A1-15).

export async function submitLeadAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = leadSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("Please fix the errors below.", fieldErrors(parsed.error));

  const d = parsed.data;
  const scheduledSlot = d.scheduledSlot ? new Date(d.scheduledSlot) : null;
  if (scheduledSlot && Number.isNaN(scheduledSlot.getTime())) {
    return fail("Please pick a valid time slot.", { scheduledSlot: "Invalid slot" });
  }

  if (d.source === "consultation" && (!scheduledSlot || scheduledSlot.getTime() <= Date.now())) {
    return fail("Choose a future consultation time.");
  }

  // Consultations route on serviceTopic="consultation"; keep the visitor's chosen
  // topic (e.g. "shopify-development") visible to staff at the top of the message.
  const projectTopic = d.projectTopic
    ? `Project topic: ${contactTopicLabel(d.projectTopic) ?? d.projectTopic} (${d.projectTopic})`
    : "";
  const message = [projectTopic, d.message].filter(Boolean).join("\n\n");

  const lead = await createLead({
    source: d.source,
    serviceTopic: d.serviceTopic || null,
    name: d.name,
    email: d.email,
    phone: d.phone || null,
    message: message || null,
    scheduledSlot,
    requestKey: d.requestKey,
  });

  const isBooking = d.source === "consultation" && scheduledSlot;
  const when = isBooking
    ? scheduledSlot!.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" })
    : null;

  await sendMail({
    to: lead.contactEmail,
    idempotencyKey: "lead-confirmation-" + lead.id,
    templateKey: "lead_confirmation",
    subject: isBooking ? "Your consultation request is in — jsyxi" : "Thanks for reaching out — jsyxi",
    body: isBooking
      ? `We received your consultation request for ${when} (IST). Our team will confirm availability separately.\n\nTeam jsyxi`
      : "We received your enquiry. Our team will be in touch within one business day.\n\nTeam jsyxi",
  });

  return succeed(
    isBooking
      ? "We received your preferred time. Our team will contact you to confirm availability."
      : "Thanks! We've received your message and will reply within one business day.",
  );
}

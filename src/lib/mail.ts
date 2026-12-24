import { prisma } from "@/lib/db";
import type { NotificationChannel } from "@/generated/prisma";

import { deliverEmail } from "./deliver-email";

type SendInput = {
  to: string;
  subject: string;
  body: string;
  templateKey: string;
  idempotencyKey?: string;
  recipientUserId?: string;
  channels?: NotificationChannel[];
  linkHref?: string;
  blocking?: boolean;
};

export async function sendMail(input: SendInput): Promise<boolean> {
  let accepted = false;
  try {
    accepted = await deliverEmail(input);
    if (!accepted) console.warn("[mail] Not sent", input.templateKey);
  } catch {
    console.error("[mail] Provider failed", input.templateKey);
  }

  try {
    if (input.recipientUserId && input.templateKey !== "password_reset") {
      await prisma.notification.create({
        data: {
          recipientUserId: input.recipientUserId,
          kind: input.templateKey,
          channelSet: accepted ? input.channels ?? ["in_app", "email"] : ["in_app"],
          subject: input.subject,
          body: input.body,
          linkHref: input.linkHref,
          blocking: input.blocking ?? false,
          emailSentAt: accepted ? new Date() : null,
        },
      });
    }
  } catch {
    console.error("[mail] Failed to save notification", input.templateKey);
  }
  return accepted;
}

/** In-app-only notification (no email leg). */
export async function notify(input: {
  recipientUserId: string;
  kind: string;
  subject?: string;
  body: string;
  linkHref?: string;
  blocking?: boolean;
}): Promise<void> {
  try {
    await prisma.notification.create({
      data: {
        recipientUserId: input.recipientUserId,
        kind: input.kind,
        channelSet: ["in_app"],
        subject: input.subject,
        body: input.body,
        linkHref: input.linkHref,
        blocking: input.blocking ?? false,
      },
    });
  } catch (err) {
    console.error("[notify] failed (non-blocking):", err);
  }
}

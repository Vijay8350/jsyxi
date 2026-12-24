type Message = { to: string; subject: string; body: string; idempotencyKey?: string };

export function deliveryConfigured() {
  return process.env.MAIL_TRANSPORT === "resend" && !!process.env.RESEND_API_KEY && !!process.env.MAIL_FROM;
}

// "accepted" means the provider accepted the request, not that the inbox received it.
export async function deliverEmail(message: Message): Promise<boolean> {
  if (!deliveryConfigured()) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: "Bearer " + process.env.RESEND_API_KEY,
      "Content-Type": "application/json",
      ...(message.idempotencyKey ? { "Idempotency-Key": message.idempotencyKey } : {}),
    },
    body: JSON.stringify({
      from: process.env.MAIL_FROM,
      to: [message.to],
      subject: message.subject,
      text: message.body,
    }),
  });
  if (!res.ok) throw Error("Email provider returned " + res.status);
  const result = await res.json();
  return typeof result.id === "string" && result.id.length > 0;
}

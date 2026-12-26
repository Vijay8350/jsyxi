// Public business details read from the environment (server components only:
// these are not NEXT_PUBLIC_ variables, so they are empty in client bundles).
// Phone and WhatsApp are optional: when unset, callers must not render them.

function contactNumber(raw?: string): string {
  const value = raw?.replace(/[ ()-]/g, "") ?? "";
  // Ignore malformed values and the old placeholder number.
  return /^\+[1-9]\d{7,14}$/.test(value) && value !== "+919876543210" ? value : "";
}

export function businessInfo() {
  const phone = contactNumber(process.env.CONTACT_PHONE);
  const whatsapp = contactNumber(process.env.CONTACT_WHATSAPP);
  return {
    email: process.env.CONTACT_EMAIL || "support@jsyxi.com",
    /** Legal operator name, e.g. the registered business. Empty when unset. */
    name: process.env.PUBLIC_BUSINESS_NAME?.trim() || "",
    /** City / region of the operator. Empty when unset. */
    location: process.env.PUBLIC_BUSINESS_LOCATION?.trim() || "",
    /** E.164 phone number (with +), or "" when unset. */
    phone,
    /** WhatsApp number digits for wa.me links (no +), or "" when unset. */
    whatsapp: whatsapp.slice(1),
  };
}

// Public business details read from the environment (server components only:
// these are not NEXT_PUBLIC_ variables, so they are empty in client bundles).
// Phone and WhatsApp are optional: when unset, callers must not render them.

function contactNumber(raw?: string): string {
  const value = raw?.replace(/[ ()-]/g, "") ?? "";
  // Ignore malformed values and the old placeholder number.
  return /^\+[1-9]\d{7,14}$/.test(value) && value !== "+919876543210" ? value : "";
}

/** Indian GSTIN: 2-digit state code, PAN, entity number, "Z", checksum. */
function gstin(raw?: string): string {
  const value = raw?.trim().toUpperCase() ?? "";
  return /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(value) ? value : "";
}

/** "+917228819817" → "+91 72288 19817"; other countries are shown as stored. */
function displayNumber(e164: string): string {
  const india = e164.match(/^\+91(\d{5})(\d{5})$/);
  return india ? `+91 ${india[1]} ${india[2]}` : e164;
}

/** "Rajkot, Gujarat, India" + "360003" → "Rajkot, Gujarat 360003, India" (PIN after the region). */
function withPostcode(location: string, postcode: string): string {
  if (!location || !postcode || location.includes(postcode)) return location;
  const parts = location.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2) return `${location} ${postcode}`;
  parts[parts.length - 2] = `${parts[parts.length - 2]} ${postcode}`;
  return parts.join(", ");
}

export function businessInfo() {
  const phone = contactNumber(process.env.CONTACT_PHONE);
  const whatsapp = contactNumber(process.env.CONTACT_WHATSAPP);
  const location = process.env.PUBLIC_BUSINESS_LOCATION?.trim() || "";
  const postcode = /^\d{6}$/.test(process.env.PUBLIC_BUSINESS_POSTCODE?.trim() ?? "") ? process.env.PUBLIC_BUSINESS_POSTCODE!.trim() : "";
  return {
    email: process.env.CONTACT_EMAIL || "support@jsyxi.com",
    /** Legal operator name, e.g. the registered business. Empty when unset. */
    name: process.env.PUBLIC_BUSINESS_NAME?.trim() || "",
    /** City / region of the operator, for prose ("an agency in Rajkot, Gujarat, India"). Empty when unset. */
    location,
    /** Location with the PIN code, for address blocks and schema.org. Equals location without a PIN. */
    address: withPostcode(location, postcode),
    /** 6-digit PIN code, or "" when unset. */
    postcode,
    /** E.164 phone number (with +), or "" when unset. Use for tel: links. */
    phone,
    /** The phone number formatted for display, or "" when unset. */
    phoneDisplay: phone ? displayNumber(phone) : "",
    /** Operator's GSTIN, shown publicly only when PUBLIC_BUSINESS_GSTIN is set and valid. */
    gstin: gstin(process.env.PUBLIC_BUSINESS_GSTIN),
    /** WhatsApp number digits for wa.me links (no +), or "" when unset. */
    whatsapp: whatsapp.slice(1),
  };
}

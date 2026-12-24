import Link from "next/link";
import { deliveryConfigured } from "@/lib/deliver-email";
import ResetRequest from "./reset-request";

export const dynamic = "force-dynamic";
export const metadata = { title: "Account recovery" };

export default function ForgotPage() {
  if (deliveryConfigured()) return <ResetRequest />;
  return (
    <div>
      <h1 className="text-2xl font-bold text-ink">Account recovery</h1>
      <p className="mt-3 text-slate-700">Password reset emails are temporarily unavailable. Contact support with your account email and workspace name. Never share a password or verification code.</p>
      <Link href="/contact#contact-form" className="mt-6 inline-block rounded-full bg-brand-700 px-5 py-3 font-semibold text-white">Contact support</Link>
      <Link href="/login" className="mt-6 block text-brand-700 underline">Back to login</Link>
    </div>
  );
}

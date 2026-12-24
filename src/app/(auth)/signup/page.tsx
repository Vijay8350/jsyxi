import { onboarding, type IntentParams } from "@/lib/onboarding";
import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Create your account" };

export default async function SignupPage({ searchParams }: { searchParams: Promise<IntentParams> }) {
  const intent = onboarding(await searchParams);
  if (await getCurrentUser()) redirect(intent.destination);
  return (
    <div>
      <h1 className="text-2xl font-bold text-ink">Create your account</h1>
      <p className="mt-1 text-sm text-slate-500">Start building free — no credit card required.</p>
      <div className="mt-6">
        {intent.plan && (
          <p className="mb-4 rounded-lg bg-brand-50 p-3 text-sm text-brand-800">
            Continue to {intent.plan} ({intent.billing}) to review your upgrade request. No payment is taken here.
          </p>
        )}
        {intent.tool && <p className="mb-4 text-sm text-brand-700">Continue with your {intent.tool} widget on this device.</p>}
        <SignupForm intent={intent.query} />
      </div>
      <p className="mt-6 text-sm text-slate-500">
        Already have an account?{" "}
        <Link href={"/login" + intent.query} className="font-medium text-brand-600 hover:text-brand-700">Log in</Link>
      </p>
    </div>
  );
}

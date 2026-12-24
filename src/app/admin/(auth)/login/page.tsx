import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getCurrentStaff } from "@/lib/auth/current-user";
import { StaffLoginForm } from "./login-form";

export const metadata: Metadata = { title: "Staff sign in" };

export default async function StaffLoginPage() {
  if (await getCurrentStaff()) redirect("/admin");
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 p-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white shadow-lg">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <h1 className="text-xl font-bold text-white">jsyxi staff panel</h1>
          <p className="mt-1 text-sm text-slate-400">Sign in with your staff credentials.</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-white p-6 shadow-xl">
          <StaffLoginForm />
        </div>
      </div>
    </div>
  );
}

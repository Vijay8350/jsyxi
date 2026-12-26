import { PageSchema } from "@/components/seo/page-schema";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { ArticleBody, TechBackdrop } from "@/components/marketing/sections";
import { Reveal } from "@/components/marketing/reveal";
import { businessInfo } from "@/lib/business-info";

type Params = { params: Promise<{ slug: string }> };

type LegalDoc = { title: string; description: string; updated: string; body: string };

const UPDATED = "15 December 2026";

const DOCS: Record<string, LegalDoc> = {
  refunds: {
    title: "Cancellations and refunds",
    description: "Learn how to cancel a jsyxi widget subscription, request a first-payment refund within seven days and check when paid access ends.",
    updated: UPDATED,
    body: `## Seven days to try your first paid plan

For a workspace’s first monthly or annual jsyxi widget subscription, you can request a full refund within seven days (168 hours) of the first payment. We use the time you send your request, even if we review it later. The free plan needs no cancellation.

## How to request a refund

Enter your account email in [our contact form](/contact#contact-form). Include your workspace name, invoice number or payment reference, and whether you want a refund or a cancellation. Do not include passwords, card details or verification codes.

We check your workspace and payment, then confirm the outcome by email. We aim to initiate eligible refunds to the original payment method within seven business days of receiving the details needed to verify the payment. Your bank or payment provider may take additional time to credit the funds.

## What happens to your widgets

You can request cancellation at any time. Paid access continues through the current paid period unless a refund is approved. If we refund the payment, the workspace returns to Free when we initiate the refund. Save any information you need first. Widgets above the free plan limit may stop displaying.

## Renewals, errors and other services

The seven-day offer applies to the first subscription payment per workspace. For later payments, upgrades and renewals, contact us to review any billing issue. Report duplicate or incorrect charges even if seven days have passed. You can request a review by replying with your payment reference.

Agency projects follow the terms of the accepted quote. For Crazy Deals billed through Shopify, use the support link in the [Shopify App Store](https://apps.shopify.com/crazy-deals). This policy does not limit rights you have under applicable law.`,
  },
  terms: {
    title: "Terms of Service",
    description: "The terms that govern your use of the jsyxi platform and agency services.",
    updated: UPDATED,
    body: `These Terms of Service ("Terms") govern your access to and use of the jsyxi platform, widgets, and agency services (together, the "Services") operated from India. By creating an account or using the Services, you agree to these Terms.

## 1. Who we are

jsyxi provides a no-code widget platform and related growth-agency services. All pricing is quoted in Indian Rupees (INR) and, where applicable, is inclusive of Goods and Services Tax (GST) as required under Indian law.

## 2. Accounts and workspaces

You are responsible for the activity that happens under your account and workspace, and for keeping your login credentials secure. You must provide accurate information and are responsible for maintaining it. One person or business is the owner of each workspace.

## 3. Acceptable use

You agree not to misuse the Services: no unlawful content, no infringement of others' rights, no attempts to disrupt, reverse-engineer, or overload the platform, and no using widgets to collect data deceptively or in violation of applicable privacy law.

## 4. Plans, billing and GST

Free plans have no charge. Our team activates paid plans after payment in INR. Published prices include applicable taxes. Plan limits apply to widgets and monthly views. You can request a full refund within seven days of the first subscription payment for your workspace. See the [cancellation and refund policy](/legal/refunds) for timing and exceptions.

## 5. Agency services

Where you engage our agency, the specific scope, deliverables, timeline, and fees are set out in a separate written quote or statement of work. Those service-specific terms supplement, and in case of conflict prevail over, these Terms for that engagement.

## 6. Your content

You retain ownership of the content and data you add to your widgets. You grant us the limited rights necessary to host, process, and display that content in order to provide the Services. You are responsible for having the rights to any content you upload.

## 7. Availability and changes

We work to keep the Services reliable and fast, but they are provided on an "as is" and "as available" basis. We may update, add, or remove features, and we may update these Terms; material changes will be communicated through the Services or by email.

## 8. Limitation of liability

To the maximum extent permitted by law, jsyxi is not liable for indirect, incidental, or consequential damages, and our total liability for any claim is limited to the amounts you paid us for the Services in the three months preceding the claim.

## 9. Termination

You may stop using the Services at any time. We may suspend or terminate access if these Terms are breached. On termination, your right to use the Services ends; certain provisions (such as ownership, disclaimers, and limitation of liability) survive.

## 10. Governing law

These Terms are governed by the laws of India, and the courts at our registered place of business have exclusive jurisdiction, subject to any mandatory consumer-protection rights you have.

## 11. Contact

For questions about a subscription, invoice or project, [contact the jsyxi team](/contact#contact-form) and include your workspace name.`,
  },
  privacy: {
    title: "Privacy Policy",
    description: "How jsyxi collects, uses, and protects your personal data.",
    updated: "23 December 2026",
    body: `This Privacy Policy explains how jsyxi ("we", "us") collects, uses, and safeguards personal data when you use our platform, widgets, and agency services. We operate from India and handle data in line with applicable Indian data-protection law.

## 1. Data we collect

We collect: (a) account data you provide, such as your name, email, and workspace details; (b) lead and enquiry data submitted through our contact, consultation, and widget forms; (c) usage and analytics data such as widget views, which are aggregated and de-duplicated; and (d) technical data such as IP address and device/browser information used for security and abuse prevention.

## 2. How we use data

We use personal data to provide and improve the Services, authenticate you, process and route leads to the correct team, issue invoices, provide support, and communicate important updates. We rely on your consent, our contract with you, and our legitimate business interests as appropriate.

## 3. Widget-collected data

When you deploy a jsyxi widget (for example a lead form), submissions are stored in your workspace and routed to your CRM. You are the controller of that data and are responsible for informing your own visitors and obtaining any required consent.

## 4. Cookies and similar technologies

We use cookies for account sessions. Your browser may save demo settings so you can continue editing after signup. Widget measurement includes views and clicks. We do not sell your personal data.

On the jsyxi website and in the jsyxi dashboard (not inside widgets embedded on our customers' sites) we use Google Analytics to understand how visitors find and use our pages. Google Analytics sets cookies and receives information such as the pages you visit, approximate location, device and browser. You can block these cookies in your browser settings or with Google's [opt-out browser add-on](https://tools.google.com/dlpage/gaoptout). Google Analytics cookies are only set if you accept the cookie notice on our site; you can change your choice at any time by clearing this site's data in your browser, after which the notice is shown again.

## 5. Sharing

We use service providers for hosting, support, email delivery, website analytics (Google Analytics) and AI chat. We may disclose information when required by law or to protect people and the service.

If you use the AI assistant, your messages, recent chat history and relevant business context can be sent to DeepSeek to generate a reply. Avoid sending payment details, passwords or confidential information. Use [our contact form](/contact#contact-form) if you prefer to speak directly with the team.

## 6. Retention

We keep personal data for as long as your account is active or as needed to provide the Services, and thereafter as required for legal, tax (including GST), and accounting purposes. We use aggregated reports to show widget performance.

## 7. Security

We use technical and organizational safeguards — including encryption in transit, hashed credentials, and access controls — to protect personal data. No system is perfectly secure, but we work hard to keep yours safe.

## 8. Your rights

Subject to applicable law, you may request access to, correction of, or deletion of your personal data, and you may object to or restrict certain processing. Contact us to exercise these rights and we'll respond within a reasonable time.

## 9. International users

We are based in India. Providers, including AI chat providers, may process information outside your country. Ask us about the processing relevant to your workspace before sharing sensitive information.

## 10. Changes and contact

We may update this Policy from time to time; material changes will be notified through the Services or by email. For privacy questions, deletion requests or information on retention for a specific service, [contact our team](/contact#contact-form). Include your account email and the service you used.`,
  },
};

export function generateStaticParams() {
  return Object.keys(DOCS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const doc = Object.hasOwn(DOCS, slug) ? DOCS[slug] : undefined;
  if (!doc) return { title: "Legal" };
  return pageMetadata("/legal/" + encodeURIComponent(slug), doc.title, doc.description);
}

export default async function LegalPage({ params }: Params) {
  const { slug } = await params;
  const doc = Object.hasOwn(DOCS, slug) ? DOCS[slug] : undefined;
  if (!doc) notFound();
  const business = businessInfo();

  const other = slug === "terms" ? "privacy" : "terms";
  const otherLabel = other === "terms" ? "Terms of Service" : "Privacy Policy";

  return (
    <>
      <PageSchema path={"/legal/" + slug} name={doc.title} />
      <section className="relative isolate overflow-hidden border-b border-line/70 bg-hero-grid">
        <TechBackdrop className="-z-10" />
        <div className="relative mx-auto max-w-3xl px-4 py-14 sm:py-20">
          <Reveal>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-700 text-white shadow-lg shadow-brand-700/20">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <p className="section-kicker mt-6">Legal &amp; trust</p>
            <h1 className="mt-3 text-[clamp(2.45rem,9vw,4.5rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-ink">
              {doc.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">{doc.description}</p>
            <p className="mt-4 text-sm font-medium text-slate-500">Last updated: {doc.updated}</p>
          </Reveal>
        </div>
      </section>

      <article className="mx-auto max-w-3xl px-4 py-14 sm:py-16">
        {business.name && (
          <p className="mb-6 text-slate-700">
            jsyxi is operated by {business.name} in {business.location || "India"}
            {business.gstin ? <> (GSTIN {business.gstin})</> : null}. Contact: {business.email}
            {business.phoneDisplay ? <>, {business.phoneDisplay}</> : null}.
          </p>
        )}
        <ArticleBody body={doc.body} />

        <Reveal delay={100}>
          <Link
            href={`/legal/${other}`}
            className="premium-card group mt-12 flex min-h-20 items-center justify-between gap-4 rounded-2xl p-5 text-sm text-slate-600"
          >
            <span>
              Looking for our <strong className="font-semibold text-ink">{otherLabel}</strong>?
            </span>
            <ArrowRight className="h-5 w-5 shrink-0 text-brand-700 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </article>
    </>
  );
}

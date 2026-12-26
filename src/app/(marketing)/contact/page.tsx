import { PageSchema } from "@/components/seo/page-schema";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Check, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/marketing/contact-form";
import { Reveal } from "@/components/marketing/reveal";
import { businessInfo } from "@/lib/business-info";
import { DEFAULT_CONTACT_TOPIC, isContactTopic } from "@/lib/contact-topics";
import { MARKETING_IMAGES } from "@/lib/marketing-images";
import { SUPPORT_HOURS } from "@/lib/site-facts";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata(
  "/contact",
  "Contact & consultations",
  "Get in touch with jsyxi — send an enquiry or request a free consultation. Contact our team directly. Made in India.",
);

const WA_MESSAGE = encodeURIComponent("Hi jsyxi! I'd like to know more about your widgets and services.");

/**
 * The global :focus-visible outline in globals.css is unlayered, so only `!`
 * utilities can recolour it (mint reads on night) or keep pills round.
 */
const NIGHT_FOCUS = "[&_:focus-visible]:outline-brand-300! [&_.rounded-full:focus-visible]:rounded-full!";
const PILL_FOCUS = "[&_.rounded-full:focus-visible]:rounded-full!";

const HERO_POINTS = [
  "We usually reply within a business day",
  "Written quote in INR, GST included",
  "No-obligation first conversation",
];

type SearchParams = Promise<{ mode?: string | string[]; service?: string | string[] }>;

export default async function ContactPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const consultation = params.mode === "consultation";
  const topic = isContactTopic(params.service) ? params.service : DEFAULT_CONTACT_TOPIC;
  const info = businessInfo();
  const channels = [
    {
      icon: Mail,
      label: "Email us",
      value: info.email,
      href: `mailto:${info.email}`,
      hint: "Replies within one business day",
    },
    ...(info.phone ? [{
      icon: Phone,
      label: "Call us",
      value: info.phoneDisplay,
      href: `tel:${info.phone}`,
      hint: SUPPORT_HOURS,
    }] : []),
    ...(info.whatsapp ? [{
      icon: MessageCircle,
      label: "WhatsApp",
      value: "Chat with us",
      href: `https://wa.me/${info.whatsapp}?text=${WA_MESSAGE}`,
      hint: SUPPORT_HOURS,
    }] : []),
  ];

  return (
    <>
      <PageSchema path="/contact" name="Contact jsyxi" type="ContactPage" />

      {/* Hero */}
      <section
        aria-labelledby="contact-heading"
        className={cn("surface-night relative isolate overflow-hidden border-b border-white/10", NIGHT_FOCUS)}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-1/4 -z-10 h-[28rem] w-[28rem] rounded-full bg-brand-500/10 blur-3xl"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16 lg:py-24">
          <div>
            <p className="eyebrow">Contact &amp; consultations</p>
            <h1 id="contact-heading" className="display-lg mt-6 max-w-2xl">
              Tell us about <span className="serif-accent">your project.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
              Send an enquiry or book a free consultation about a Shopify store, ecommerce site, custom software or
              your jsyxi widgets. A member of our team will reply.
            </p>
            <ul className="mt-8 flex flex-wrap gap-2.5">
              {HERO_POINTS.map((item) => (
                <li key={item} className="pill pill-muted gap-2 leading-snug!">
                  <Check className="h-3.5 w-3.5 shrink-0 text-brand-300" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Stock photography: the caption describes the consultation, not who is pictured. */}
          <figure className="group relative min-h-[310px] overflow-hidden rounded-[2rem] border border-white/10 bg-night-900 sm:min-h-[420px]">
            <Image
              src={MARKETING_IMAGES.team.src}
              alt={MARKETING_IMAGES.team.alt}
              fill
              preload
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="object-cover transition duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/20 to-transparent"
              aria-hidden="true"
            />
            <figcaption className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-night-950/85 p-4 text-left backdrop-blur-md sm:inset-x-6 sm:bottom-6 sm:p-5">
              <p className="eyebrow text-[0.7rem]!">Your free consultation</p>
              <p className="mt-3 text-lg font-semibold text-white sm:text-xl">
                Bring the challenge. Leave with a clearer next step.
              </p>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Form + channels */}
      <section
        id="contact-form"
        aria-labelledby="contact-form-heading"
        className={cn("surface-cream relative scroll-mt-16", PILL_FOCUS)}
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)] lg:gap-14">
            <Reveal>
              <div>
                <p className="eyebrow">Tell us what you need</p>
                <h2 id="contact-form-heading" className="display-md mt-5">
                  Start the <span className="serif-accent">conversation.</span>
                </h2>
                <p className="mb-8 mt-4 max-w-2xl leading-relaxed text-slate-700">
                  Send a quick enquiry, or book a free consultation at a time that works for you.
                </p>
                <ContactForm key={`${consultation}-${topic}`} consultation={consultation} initialTopic={topic} />
              </div>
            </Reveal>

            <Reveal delay={100} className="lg:sticky lg:top-28">
              <aside
                aria-labelledby="contact-channels-heading"
                className={cn(
                  "surface-night rounded-[2rem] p-6 shadow-[0_40px_90px_-50px_rgba(5,14,13,0.7)] sm:p-8",
                  NIGHT_FOCUS,
                )}
              >
                <p className="eyebrow">Direct</p>
                <h2 id="contact-channels-heading" className="mt-4 text-2xl font-bold tracking-tight">
                  Other ways to reach us
                </h2>

                <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
                  {channels.map((channel) => {
                    const Icon = channel.icon;
                    const external = channel.href.startsWith("http");
                    return (
                      <li key={channel.label}>
                        <a
                          href={channel.href}
                          target={external ? "_blank" : undefined}
                          rel={external ? "noopener noreferrer" : undefined}
                          className="group flex min-h-20 items-start gap-4 py-5"
                        >
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-300/10 text-brand-300 transition-colors group-hover:bg-brand-300 group-hover:text-night-950 motion-reduce:transition-none">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-white">{channel.label}</span>
                            <span className="block break-all font-medium text-brand-300 underline-offset-4 group-hover:underline">
                              {channel.value}
                            </span>
                            <span className="mt-0.5 block text-xs text-white/70">{channel.hint}</span>
                          </span>
                          <ArrowUpRight
                            className="mt-1 h-4 w-4 shrink-0 text-white/55 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-300 motion-reduce:transform-none"
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    );
                  })}

                  <li className="flex items-start gap-4 py-5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/5 text-white/80">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <address className="text-sm not-italic">
                      <span className="block font-semibold text-white">Location</span>
                      <span className="mt-0.5 block text-white/75">
                        {info.name || "jsyxi"} · {info.address || "India"}
                      </span>
                      {info.gstin && <span className="mt-0.5 block text-white/75">GSTIN {info.gstin}</span>}
                    </address>
                  </li>

                  <li className="flex items-start gap-4 py-5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/5 text-white/80">
                      <Clock className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="text-sm">
                      <span className="block font-semibold text-white">Support hours</span>
                      <span className="mt-0.5 block text-white/75">{SUPPORT_HOURS}</span>
                    </p>
                  </li>
                </ul>
              </aside>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}

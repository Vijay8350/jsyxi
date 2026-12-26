// Configuration + knowledge base for the site-wide AI assistant shown on every
// marketing page. Plain data (no server imports) so it can be used both by the
// client component that renders the chatbot UI and by the /api/assistant route
// that answers via DeepSeek. This is the assistant's "training" — edit freely.

import { CONSULTATION_CTA, EMBED_PLATFORMS, SUPPORT_HOURS } from "@/lib/site-facts";

// Keep in step with the published Tool count (the catalogue shows the live number).
const WIDGET_COUNT = 49;

/** "Shopify, WordPress, WooCommerce, Webflow, Framer and custom storefronts" — same list as the home page. */
const PLATFORMS = `${EMBED_PLATFORMS.slice(0, -1).join(", ")} and ${EMBED_PLATFORMS[EMBED_PLATFORMS.length - 1].toLowerCase()}`;
const CONSULTATION_PATH = CONSULTATION_CTA.href.split("#")[0];

export const SITE_ASSISTANT_CONFIG = {
  botName: "jsyxi assistant",
  welcomeMessage: "Hi 👋 I'm the jsyxi assistant. Ask me about our widgets, pricing, embedding, or our Shopify and software development services.",
  inputPlaceholder: "Ask about widgets, pricing, projects…",
  businessInfo:
    `jsyxi is a no-code platform for embeddable website widgets and a development team. With the platform you create a widget, customise it with a live preview, publish it, and add it to any website with one line of embed code. There are ${WIDGET_COUNT} widgets across categories like social proof (reviews, ratings, stats), marketing (popups, announcement bars, countdowns, coupons, banners), forms & lead capture, contact & chat (WhatsApp, social icons, contact cards, AI assistant), content (galleries, sliders, tabs, FAQ, video, pricing tables) and utilities. The embed is a single script tag, so it works on ${PLATFORMS}. Besides widgets, jsyxi builds Shopify stores and apps, ecommerce websites, custom software and CRMs. Every project gets a written quote in INR including GST. Book a free consultation at ${CONSULTATION_PATH}. Support hours are ${SUPPORT_HOURS}.`,
  knowledge: [
    { question: "How do cancellations and refunds work?", answer: "Request a full refund via /contact within 7 days of the workspace’s first paid jsyxi widget subscription. Cancellation otherwise takes effect at the end of the paid term. See /legal/refunds. Shopify app billing and agency work are separate." },
    { question: "What is jsyxi?", answer: `jsyxi is a no-code platform for embeddable website widgets — create, customise, publish, and add them to any site with one line of code. There are ${WIDGET_COUNT} widgets to choose from. The jsyxi team also builds Shopify stores, ecommerce websites and custom software.` },
    { question: "Do you build websites, Shopify stores or custom software?", answer: `Yes. Besides widgets, jsyxi builds Shopify stores and apps, ecommerce websites, custom software and CRMs. Every project gets a written quote in INR including GST. Book a free consultation at ${CONSULTATION_PATH}, or see all services at /services.` },
    { question: "How much does a development project cost?", answer: `It depends on the scope. After a free consultation you get a written quote in INR including GST. Book one at ${CONSULTATION_PATH}.` },
    { question: "How do I add a widget to my website?", answer: `Pick a widget, customise it, hit Publish, then copy the one-line embed snippet and paste it into your site's HTML. It works on ${PLATFORMS}.` },
    { question: "Do you have a free plan?", answer: "Yes — the Free plan lets you publish up to 3 widgets with a small jsyxi badge and 1,000 views a month (widgets pause when those views are used, until the next month). Paid plans remove the badge and include unlimited widgets." },
    { question: "How much does it cost / pricing?", answer: "There's a free plan to get started, plus paid plans that include unlimited widgets, higher monthly view limits and branding removal — you choose a plan by monthly views. See the Pricing page for current prices." },
    { question: "What widgets do you have?", answer: `${WIDGET_COUNT} widgets including reviews, ratings, countdowns, popups, announcement bars, forms, WhatsApp chat, an AI assistant, galleries, sliders, tabs, FAQ, pricing tables, stats counters, coupons, maps, and more.` },
    { question: "Will widgets slow down my site or affect SEO?", answer: "The embed loads asynchronously; test page speed on your own site." },
    { question: "Do I need to know how to code?", answer: "No. Everything is configured in a simple form with a live preview. The only code is the single embed line you paste once." },
    { question: "Can you set up widgets for me?", answer: `Yes — our team can install and configure widgets for you. Choose "Widget setup & installation" on the contact form at /contact.` },
    { question: "How do I sign up?", answer: "Click Start free to create a free account, then head to the catalogue to build your first widget." },
    { question: "Does it work on Shopify or WordPress?", answer: `Yes. The embed is a single script tag, so it works on ${PLATFORMS}.` },
    { question: "Is there an AI chatbot widget?", answer: "Yes — the AI Assistant widget is a floating chat bubble you can train with your own Q&A and business info, powered by AI. You can add it to your own site too." },
    { question: "When is your team available?", answer: `Our support hours are ${SUPPORT_HOURS}. Email support@jsyxi.com or use the contact form at /contact.` },
  ],
  suggestions: [
    { text: "What is jsyxi?" },
    { text: "Pricing" },
    { text: "Do you build Shopify stores?" },
    { text: "How do I embed a widget?" },
  ],
  fallbackMessage:
    "I'm not fully sure about that — you can explore our widgets, check the Pricing page, or contact our team and we'll help you out.",
  position: "bottom-right",
  launcherLabel: "Ask jsyxi",
  launcherIcon: "🤖",
  avatar: "",
  primaryColor: "#0f766e",
  aiEnabled: true,
  openByDefault: false,
} as const;

export const SITE_ASSISTANT_FALLBACK = SITE_ASSISTANT_CONFIG.fallbackMessage;

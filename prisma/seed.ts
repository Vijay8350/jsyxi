// Day-one seed (A1-12, R2V1-05, §5). Idempotent-ish: upserts by unique keys; demo data guarded.
// Run: npm run db:seed  (or prisma migrate reset re-runs it)

import { PrismaClient } from "../src/generated/prisma";
import { hashPassword } from "../src/lib/crypto";
import { newEmbedKey } from "../src/lib/ids";
import { TOOLS, CATEGORIES } from "../src/lib/tools/registry";
import { defaultsFromSchema } from "../src/lib/tools/types";
import { gstBreakdownInclusive } from "../src/lib/money";
import { UNLIMITED_WIDGETS } from "../src/lib/plan-limits";
import { financialYear, addMonths, dayKeyToColumnDate, localDateKey } from "../src/lib/time";
import { foundationContent } from "./foundation-content";
import { BLOG_LIBRARY } from "./blog-library";
import { CASE_STUDY_LIBRARY } from "./case-study-library";

const prisma = new PrismaClient();
const TZ = "Asia/Kolkata";

async function seedCategories() {
  const map = new Map<string, string>();
  for (const c of CATEGORIES) {
    const row = await prisma.toolCategory.upsert({
      where: { slug: c.slug },
      update: { name: c.name, sortOrder: c.sortOrder },
      create: { slug: c.slug, name: c.name, sortOrder: c.sortOrder },
    });
    map.set(c.slug, row.id);
  }
  return map;
}

async function seedTools(categoryMap: Map<string, string>) {
  const map = new Map<string, string>();
  let sort = 0;
  for (const t of TOOLS) {
    const categoryId = categoryMap.get(t.categorySlug)!;
    const tool = await prisma.tool.upsert({
      where: { key: t.key },
      update: {
        name: t.name,
        categoryId,
        badges: t.badges,
        description: t.description,
        configSchema: t.schema as object,
        isAi: t.isAi,
        sortOrder: sort,
        status: "published",
      },
      create: {
        key: t.key,
        name: t.name,
        categoryId,
        badges: t.badges,
        description: t.description,
        configSchema: t.schema as object,
        isAi: t.isAi,
        sortOrder: sort,
        status: "published",
      },
    });
    map.set(t.key, tool.id);
    sort += 1;

    // Templates (create once per tool if none exist).
    const existing = await prisma.template.count({ where: { toolId: tool.id } });
    if (existing === 0) {
      const base = defaultsFromSchema(t.schema);
      let tsort = 0;
      for (const tpl of t.templates) {
        await prisma.template.create({
          data: {
            toolId: tool.id,
            name: tpl.name,
            useCase: tpl.useCase,
            industry: tpl.industry,
            presetConfig: (t.key === "calendar" ? tpl.preset : { ...base, ...tpl.preset }) as object,
            status: "published",
            sortOrder: tsort++,
          },
        });
      }
    }
  }
  return map;
}

async function seedPlans() {
  const plans = [
    // Free: 3 widgets, pauses at its views (hardViewCutoff). Paid: unlimited widgets (fair-use cap
    // UNLIMITED_WIDGETS), priced by monthly views; widgets pause at 3× the views (src/lib/plan-limits.ts).
    {
      slug: "free", name: "Free", isFree: true, priceAmount: null as number | null,
      maxWidgets: 3, maxMonthlyViews: 1000, maxProjects: 0, maxMembers: 1, hardViewCutoff: true,
      brandingRemovable: false, prioritySupport: false, freeInstallation: false, sortOrder: 0,
    },
    {
      slug: "lite", name: "Lite", isFree: false, priceAmount: 9900,
      maxWidgets: UNLIMITED_WIDGETS, maxMonthlyViews: 5000, maxProjects: 1, maxMembers: 1, hardViewCutoff: false,
      brandingRemovable: true, prioritySupport: false, freeInstallation: false, sortOrder: 1,
    },
    {
      slug: "starter", name: "Starter", isFree: false, priceAmount: 29900,
      maxWidgets: UNLIMITED_WIDGETS, maxMonthlyViews: 25000, maxProjects: 1, maxMembers: 1, hardViewCutoff: false,
      brandingRemovable: true, prioritySupport: false, freeInstallation: false, sortOrder: 2,
    },
    {
      slug: "pro", name: "Pro", isFree: false, priceAmount: 79900,
      maxWidgets: UNLIMITED_WIDGETS, maxMonthlyViews: 100000, maxProjects: 5, maxMembers: 3, hardViewCutoff: false,
      brandingRemovable: true, prioritySupport: true, freeInstallation: true, sortOrder: 3,
    },
    {
      slug: "agency", name: "Business", isFree: false, priceAmount: 249900,
      maxWidgets: UNLIMITED_WIDGETS, maxMonthlyViews: 1000000, maxProjects: 50, maxMembers: 10, hardViewCutoff: false,
      brandingRemovable: true, prioritySupport: true, freeInstallation: true, sortOrder: 4,
    },
  ];
  const map = new Map<string, string>();
  for (const p of plans) {
    const annualDiscount = p.priceAmount ? p.priceAmount * 2 : 0; // ~2 months free
    const row = await prisma.plan.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name, isFree: p.isFree, priceAmount: p.priceAmount, annualDiscount,
        maxWidgets: p.maxWidgets, maxMonthlyViews: p.maxMonthlyViews, maxProjects: p.maxProjects,
        maxMembers: p.maxMembers, brandingRemovable: p.brandingRemovable, hardViewCutoff: p.hardViewCutoff,
        prioritySupport: p.prioritySupport, freeInstallation: p.freeInstallation, sortOrder: p.sortOrder,
      },
      create: {
        slug: p.slug, name: p.name, isFree: p.isFree, priceAmount: p.priceAmount, annualDiscount,
        purchaseMode: "all_access", priceCurrency: "INR", billingInterval: "monthly",
        maxWidgets: p.maxWidgets, maxMonthlyViews: p.maxMonthlyViews, maxProjects: p.maxProjects,
        maxMembers: p.maxMembers, brandingRemovable: p.brandingRemovable, hardViewCutoff: p.hardViewCutoff,
        prioritySupport: p.prioritySupport, freeInstallation: p.freeInstallation, sortOrder: p.sortOrder,
      },
    });
    map.set(p.slug, row.id);
  }
  return map;
}

async function seedStaff() {
  const pw = await hashPassword("jsyxi-admin");
  const staff = [
    { email: "admin@jsyxi.local", name: "Platform Admin", staffRole: "owner_admin" as const },
    { email: "marketing@jsyxi.local", name: "Maya Marketing", staffRole: "marketing" as const },
    { email: "sales@jsyxi.local", name: "Sam Sales", staffRole: "sales" as const },
    { email: "support@jsyxi.local", name: "Sunita Support", staffRole: "support" as const },
    { email: "content@jsyxi.local", name: "Chris Content", staffRole: "content" as const },
    { email: "finance@jsyxi.local", name: "Farah Finance", staffRole: "finance" as const },
  ];
  const map = new Map<string, string>();
  for (const s of staff) {
    const row = await prisma.staffUser.upsert({
      where: { email: s.email },
      update: { name: s.name, staffRole: s.staffRole, status: "active" },
      create: { email: s.email, name: s.name, staffRole: s.staffRole, passwordHash: pw, status: "active" },
    });
    map.set(s.staffRole, row.id);
  }
  return map;
}

async function seedQueues() {
  const queues = [
    { slug: "new-leads", name: "New leads", isDefault: true, serviceTopicMap: [] as string[], assignmentMode: "manual" as const, sortOrder: 0 },
    { slug: "upgrades", name: "Upgrades", isDefault: false, serviceTopicMap: ["request-upgrade"], assignmentMode: "manual" as const, sortOrder: 1 },
    { slug: "quotes", name: "Sales quotes", isDefault: false, serviceTopicMap: ["quote", "shopify-development", "ecommerce-development", "software-development", "custom-crm-development", "system-application-development", "server-network-solutions", "mobile-app-development", "digital-marketing-seo", "widget-setup"], assignmentMode: "round_robin" as const, sortOrder: 2 },
    { slug: "consultations", name: "Consultations", isDefault: false, serviceTopicMap: ["consultation"], assignmentMode: "round_robin" as const, sortOrder: 3 },
  ];
  for (const q of queues) {
    await prisma.leadQueue.upsert({
      where: { slug: q.slug },
      update: { name: q.name, isDefault: q.isDefault, serviceTopicMap: q.serviceTopicMap, assignmentMode: q.assignmentMode, sortOrder: q.sortOrder },
      create: q,
    });
  }
}

async function seedIncentives() {
  const existing = await prisma.incentiveProgram.findFirst({ where: { kind: "referral" } });
  const program = existing
    ? existing
    : await prisma.incentiveProgram.create({
        data: {
          kind: "referral",
          name: "Refer a Friend",
          rules: { referrerReward: "₹500 account credit", friendReward: "20% off first paid plan" },
          trackingEnabled: true,
          status: "active",
        },
      });

  await prisma.coupon.upsert({
    where: { code: "LAUNCH20" },
    update: {},
    create: { code: "LAUNCH20", type: "promo", value: 2000, valueKind: "percent", status: "active" },
  });
  await prisma.coupon.upsert({
    where: { code: "FRIEND20" },
    update: { programId: program.id },
    create: { code: "FRIEND20", type: "refer_a_friend", value: 2000, valueKind: "percent", programId: program.id, status: "active" },
  });
  return program;
}

// Knowledge base powering the site AI assistant. Idempotent (adds the starter set
// once); staff then grow/edit it at /admin/knowledge. Each article is plain prose
// the assistant answers from — see src/lib/knowledge.ts for how it's retrieved.
async function seedKnowledge() {
  if ((await prisma.knowledgeArticle.count()) > 0) return;
  const articles: { title: string; content: string; category: string; keywords: string }[] = [
    { title: "What is jsyxi", category: "Overview", keywords: "about platform widgets elfsight", content: "jsyxi is a no-code platform for embeddable website widgets. You pick a widget from the catalog, customize it in a simple form with a live preview, publish it, and add it to any website with a single line of embed code. There are 49 widgets covering social proof, marketing, lead capture, contact and chat, content, and utilities. jsyxi also offers an agency service that can set widgets up for you." },
    { title: "Pricing and plans", category: "Pricing", keywords: "price cost plan free pro agency subscription billing", content: "jsyxi has a free plan to start, plus paid plans that remove jsyxi branding. The free plan lets you publish up to 3 widgets with a small 'Made with jsyxi' badge and 1,000 views a month. Every paid plan includes unlimited widgets (fair use); plans differ by monthly views, and add branding removal. Paid plans are currently set up with the team (contact us or use the Upgrade option) rather than self-serve checkout. See the Pricing page for current tiers and limits." },
    { title: "Free plan", category: "Pricing", keywords: "free forever trial no credit card", content: "Yes, there is a free plan and no credit card is required to start. You can build and publish up to 3 widgets for free with 1,000 views a month; they show a small jsyxi badge and pause once those views are used, until the next month. Upgrade later to remove branding and get unlimited widgets and more views." },
    { title: "How to add a widget to your site (embed)", category: "Getting started", keywords: "embed install script snippet code add publish how", content: "1) Pick a widget from the catalog and customize it with the live preview. 2) Click Publish. 3) Copy the one-line embed snippet — it looks like <script async src=\"https://jsyxi.com/embed/v1.js\" data-jsyxi=\"YOUR_KEY\"></script>. 4) Paste it into your site's HTML where you want the widget to appear (or in the theme/footer for floating widgets). Updates you publish later appear automatically — no need to change the snippet." },
    { title: "Supported platforms", category: "Getting started", keywords: "shopify wordpress wix webflow squarespace custom html cms compatible", content: "jsyxi works on any website or CMS because the embed is a standard script tag: Shopify, WordPress, Wix, Webflow, Squarespace, and custom-coded sites all work. On Shopify you paste the snippet into a theme section or custom-HTML block; on WordPress into a Custom HTML block or the theme; on Wix via an Embed/HTML element." },
    { title: "The widget catalog (49 widgets)", category: "Widgets", keywords: "list all widgets catalog tools categories what", content: "49 widgets across categories. Social proof: All-in-One Reviews, Rating Badge, Stats Counter, Logo Showcase, Visitor Counter, Testimonial Slider. Marketing: Popup/Announcement, Announcement Bar, Countdown Timer, Coupon Code, Promo Banner, Share Buttons. Forms & leads: Form Builder. Contact & chat: WhatsApp Chat, Social Media Icons, Contact Card, AI Assistant. Content: FAQ Accordion, Photo Gallery, Image Slider, Before/After, Portfolio, Tabs, Video Popup, Audio Player, Image Hotspots, Pricing Table, Comparison Table, Feature Grid, Timeline, Marquee Ticker, Typing Effect, Flip Cards, Instagram Feed. Utilities: Maps & Store Locator, Business Hours, Back to Top, Reading Progress Bar, Calculator, Calendar, Jobs Board, Age Gate, Cookie Consent, Accessibility, Restaurant Menu." },
    { title: "Social proof widgets", category: "Widgets", keywords: "reviews ratings testimonials stats logos trust", content: "Build trust with: All-in-One Reviews (star reviews in grid/carousel/list), Rating Badge (an average star score + review count), Stats Counter (animated numbers), Testimonial Slider (rotating quotes), Logo Showcase (client/press logos), and Visitor Counter (live view count from your real first-party analytics)." },
    { title: "Marketing and urgency widgets", category: "Widgets", keywords: "popup countdown coupon announcement banner sale offer urgency", content: "Drive action with: Countdown Timer (create urgency for sales/launches), Popup & Announcement (sticky bar or timed modal), Announcement Bar (dismissible top/bottom bar), Coupon Code (one-click copy promo code), Promo Banner (a bold CTA band), and Share Buttons (share your page to social networks)." },
    { title: "Lead capture and forms", category: "Widgets", keywords: "form leads contact capture crm email signup newsletter", content: "The Form Builder collects leads with a customizable form; submissions land in your jsyxi workspace as leads (Service Requests). Combine it with popups or banners to capture emails and enquiries. The WhatsApp Chat and AI Assistant widgets also help turn visitors into conversations." },
    { title: "Contact and chat widgets", category: "Widgets", keywords: "whatsapp chat contact social icons assistant message", content: "Stay reachable with: WhatsApp Chat (a floating button that opens WhatsApp with a pre-filled message), Social Media Icons (link all your profiles), Contact Card (a tidy business card with call/email/directions), and the AI Assistant (a floating chat bubble that answers from your own knowledge base)." },
    { title: "AI Assistant widget", category: "Widgets", keywords: "chatbot ai assistant bot deepseek train knowledge", content: "The AI Assistant widget is a floating chat bubble you add to your own site. You train it with your own Q&A and business info in the builder; it answers visitors from that knowledge (and can use AI for questions outside the exact Q&A). It falls back gracefully when AI isn't configured. Great for support deflection and pre-sales questions." },
    { title: "Customizing a widget (the builder)", category: "Getting started", keywords: "customize edit builder colors preview design options", content: "Every widget is configured in a simple form with tabs for Content, Layout, Style, and Behaviour, and a live preview that updates as you type. Change text, colours, layout, and behaviour to match your brand — no code. Autosave keeps a draft; Publish makes it live." },
    { title: "Branding removal", category: "Pricing", keywords: "remove branding badge made with jsyxi white label", content: "Free widgets show a small 'Made with jsyxi' badge. Upgrading to a paid plan removes the badge so widgets look fully native to your site." },
    { title: "Analytics and view limits", category: "How it works", keywords: "views analytics metering limit traffic counts", content: "jsyxi meters widget views with bot and duplicate-view protection and shows clear analytics. Plans include a monthly view allowance. On a paid plan, going over the limit doesn't break your widgets: the jsyxi badge is shown until you upgrade, and widgets pause only if they reach 3× the plan's views, until the next month. On the Free plan, widgets pause once the 1,000 monthly views are used and come back next month or when you upgrade." },
    { title: "The agency service", category: "Services", keywords: "agency done for you setup build service consultation help", content: "Beyond self-serve widgets, jsyxi is a development agency: we build Shopify stores and apps, ecommerce websites, custom software and CRMs, and we can set up widgets for you. Every project gets a written quote in INR including GST. Book a free consultation at /contact?mode=consultation." },
    { title: "Creating an account and signing in", category: "Getting started", keywords: "sign up account login register create start", content: "Click Start free / Sign up to create a free account, then open the catalog to build your first widget. Log in any time from the Log in link. Accounts support optional two-factor authentication for extra security." },
    { title: "Security and performance", category: "How it works", keywords: "secure fast performance speed privacy safe loading", content: "Widgets are built to be lightweight. The embed is a single async script, so it does not block your page from loading; test page speed on your own site after adding a widget. Form and view data is handled with bot/spam protection, and account logins support two-factor authentication." },
    { title: "Getting help / contact", category: "Support", keywords: "support help contact email team question problem", content: "For help, use the Contact page to reach the team, or book a free consultation. You can also explore the Tools catalog (every widget has a live, no-signup demo) and the Blog for guides. If something isn't covered here, contact the team and we'll follow up." },
  ];
  await prisma.knowledgeArticle.createMany({
    data: articles.map((a, i) => ({ title: a.title, content: a.content, category: a.category, keywords: a.keywords, enabled: true, sortOrder: i })),
  });
}

async function seedContent() {
  if ((await prisma.contentItem.count()) > 0) return;
  const now = new Date();
  await prisma.contentItem.createMany({
    data: foundationContent.map(({ type, title, slug, excerpt, body, coverImage }) => ({
      type, title, slug, excerpt, body, coverImage, status: "published", publishedAt: now,
    })),
  });
}

async function seedBlogLibrary() {
  const authorStaffId = null;

  for (const post of BLOG_LIBRARY) {
    await prisma.contentItem.upsert({
      where: { slug: post.slug },
      update: {},
      create: {
        type: "blog",
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        body: post.body,
        coverImage: post.coverImage,
        status: "published",
        authorStaffId,
        publishedAt: new Date(post.publishedAt),
      },
    });
  }
}

async function seedCaseStudyLibrary(staffMap: Map<string, string>) {
  const authorStaffId = staffMap.get("content") ?? null;

  for (const study of CASE_STUDY_LIBRARY) {
    await prisma.contentItem.upsert({
      where: { slug: study.slug },
      update: {},
      create: {
        type: "case_study",
        title: study.title,
        slug: study.slug,
        excerpt: study.excerpt,
        body: study.body,
        coverImage: study.coverImage,
        status: "published",
        authorStaffId,
        publishedAt: new Date(study.publishedAt),
      },
    });
  }
}

async function seedDemoCustomer(planMap: Map<string, string>, toolMap: Map<string, string>) {
  const email = "demo@jsyxi.local";
  if (await prisma.user.findUnique({ where: { email } })) {
    console.log("  demo customer already present — skipping");
    return;
  }
  const now = new Date();
  const pw = await hashPassword("jsyxi-demo");
  const user = await prisma.user.create({
    data: { email, name: "Demo User", passwordHash: pw, status: "active", emailVerifiedAt: now },
  });

  // Workspace A — Demo Store (Free)
  const freePlan = planMap.get("free")!;
  const wsA = await prisma.workspace.create({
    data: {
      name: "Demo Store", slug: "demo-store", ownerUserId: user.id, planId: freePlan,
      purchaseMode: "all_access", billingCurrency: "INR", timezone: TZ, status: "active",
    },
  });
  await prisma.membership.create({ data: { userId: user.id, workspaceId: wsA.id, workspaceRole: "owner", status: "active" } });
  await prisma.subscription.create({
    data: { workspaceId: wsA.id, planId: freePlan, state: "free", currentPeriodStart: now, currentPeriodEnd: addMonths(now, 1, TZ) },
  });
  await prisma.workspaceUsageRolling.create({
    data: { workspaceId: wsA.id, currentPeriodViewTotal: 0, periodStart: now, periodEnd: addMonths(now, 1, TZ) },
  });

  // A published Countdown widget with a few days of sample views.
  const countdownTool = TOOLS.find((t) => t.key === "countdown")!;
  const cfg = {
    ...defaultsFromSchema(countdownTool.schema),
    heading: "Launch offer ends in",
    endAt: new Date(now.getTime() + 7 * 864e5).toISOString(),
    accentColor: "#dc2626",
  };
  const widget = await prisma.widget.create({
    data: {
      workspaceId: wsA.id, toolId: toolMap.get("countdown")!, name: "Homepage Countdown",
      embedKey: newEmbedKey(), draftConfig: cfg as object, publishedConfig: cfg as object,
      lifecycleState: "published_active", allowedDomains: [], configVersion: 1, publishedAt: now,
    },
  });

  // Sample views across the last 6 local days.
  let total = 0;
  for (let d = 6; d >= 0; d--) {
    const day = new Date(now.getTime() - d * 864e5);
    const key = localDateKey(day, TZ);
    const count = 40 + Math.round(60 * (1 - d / 7)); // gently increasing
    await prisma.viewDailyAggregate.create({
      data: { widgetId: widget.id, date: dayKeyToColumnDate(key), workspaceId: wsA.id, toolId: toolMap.get("countdown")!, viewCount: count },
    });
    total += count;
  }
  await prisma.workspaceUsageRolling.update({ where: { workspaceId: wsA.id }, data: { currentPeriodViewTotal: total } });

  // Workspace B — Acme Agency (Pro, paid_active + GST invoice)
  const proPlan = planMap.get("pro")!;
  const adminStaff = await prisma.staffUser.findUnique({ where: { email: "finance@jsyxi.local" } });
  const wsB = await prisma.workspace.create({
    data: {
      name: "Acme Agency", slug: "acme-agency", ownerUserId: user.id, planId: proPlan,
      purchaseMode: "all_access", billingCurrency: "INR", timezone: TZ, gstin: "27AABCU9603R1ZM", status: "active",
    },
  });
  await prisma.membership.create({ data: { userId: user.id, workspaceId: wsB.id, workspaceRole: "owner", status: "active" } });
  await prisma.subscription.create({
    data: {
      workspaceId: wsB.id, planId: proPlan, state: "paid_active", currentPeriodStart: now, currentPeriodEnd: addMonths(now, 1, TZ),
      assignedByAdminId: adminStaff?.id ?? null, manualPaymentRef: "NEFT-DEMO-0001",
    },
  });
  await prisma.workspaceUsageRolling.create({
    data: { workspaceId: wsB.id, currentPeriodViewTotal: 0, periodStart: now, periodEnd: addMonths(now, 1, TZ) },
  });

  // GST invoice for the Pro assignment (F-GST, gap-free per FY).
  const fy = financialYear(now, TZ);
  const rate = 0.18;
  const total_ = 149900;
  const { gstAmount, taxable } = gstBreakdownInclusive(total_, rate);
  await prisma.invoice.create({
    data: {
      workspaceId: wsB.id, invoiceNumber: `JSY/${fy}/0001`, financialYear: fy, sequence: 1,
      currency: "INR", subtotal: taxable, gstAmount, gstRate: rate as unknown as never, total: total_,
      gstin: "27AABCU9603R1ZM", status: "paid",
      lineItems: [{ description: "Pro plan — 1 month", qty: 1, unitAmount: total_, amount: total_ }] as object,
    },
  });

  // Set default workspace.
  await prisma.user.update({ where: { id: user.id }, data: { defaultWorkspaceId: wsA.id } });

  // A sample inbound lead + a request-upgrade lead into the Upgrades queue.
  const upgradesQueue = await prisma.leadQueue.findUnique({ where: { slug: "upgrades" } });
  const quotesQueue = await prisma.leadQueue.findUnique({ where: { slug: "quotes" } });
  await prisma.lead.create({
    data: {
      source: "quote", serviceTopic: "quote", contactName: "Ritika Shah", contactEmail: "ritika@example.com",
      contactPhone: "+919812345678", message: "Need a landing page + reviews widget for a product launch.",
      assignedQueueId: quotesQueue?.id, pipelineStage: "new",
    },
  });
  await prisma.lead.create({
    data: {
      source: "request_upgrade", serviceTopic: "request-upgrade", contactName: "Demo User", contactEmail: email,
      message: "Requesting upgrade to Agency for Demo Store.", assignedQueueId: upgradesQueue?.id,
      workspaceId: wsA.id, pipelineStage: "new",
    },
  });

  console.log(`  demo customer: ${email} / jsyxi-demo (2 workspaces, 1 widget, ${total} views)`);
}

async function seedServices() {
  if ((await prisma.service.count()) > 0) return;
  const services = [
    {
      slug: "shopify-development", title: "Shopify Development", icon: "store",
      tagline: "Stores that sell, built on Shopify.",
      summary: "Custom Shopify themes, apps, and storefronts engineered for speed and conversion.",
      description:
        "From a brand-new store to a full replatform, we design and build high-converting Shopify experiences — custom themes, private apps, headless storefronts, and deep third-party integrations. Every build is fast, mobile-first, and ready to scale with your catalog.\n\nWe sweat the details that move revenue: Core Web Vitals, checkout UX, upsells, and clean data flowing into your marketing stack.",
      features: ["Custom theme design & development", "Private & public app development", "Headless / Hydrogen storefronts", "Payment, shipping & ERP integrations", "Speed & Core Web Vitals tuning", "Migration from other platforms"],
    },
    {
      slug: "ecommerce-development", title: "Ecommerce Development", icon: "cart",
      tagline: "Sell anywhere, on any platform.",
      summary: "End-to-end online stores on WooCommerce, Magento, or a fully custom stack.",
      description:
        "Not on Shopify? No problem. We build robust e-commerce platforms on WooCommerce, Magento, or a bespoke headless stack — with catalog management, secure checkout, and the integrations your operations need.\n\nWe design for conversion and build for scale, so your store stays fast whether you sell ten products or ten thousand.",
      features: ["WooCommerce & Magento builds", "Custom cart & checkout flows", "Product & inventory management", "Multi-currency & multi-region", "Payment gateway integration", "Analytics & conversion tracking"],
    },
    {
      slug: "software-development", title: "Software Development", icon: "code",
      tagline: "Custom software, built to fit.",
      summary: "Bespoke web platforms and internal tools tailored to your exact workflow.",
      description:
        "When off-the-shelf tools don't fit, we build software that does. From SaaS platforms to internal dashboards and automation, our team ships secure, maintainable code with modern architecture and thorough testing.\n\nYou get a technical partner who plans, builds, and iterates with you — not just a vendor.",
      features: ["Web & SaaS platform development", "API design & integrations", "Workflow & process automation", "Cloud-native architecture", "Automated testing & CI/CD", "Ongoing maintenance & support"],
    },
    {
      slug: "custom-crm-development", title: "Custom CRM Development", icon: "crm",
      tagline: "A CRM shaped around your sales process.",
      summary: "Tailor-made CRM systems that match how your team actually sells.",
      description:
        "Generic CRMs force you to work their way. We build CRM systems around your pipeline — custom stages, automation, lead routing, and reporting — so your team spends time selling, not fighting software.\n\nEverything integrates with your website, forms, and marketing tools for a single source of truth.",
      features: ["Custom pipelines & stages", "Lead capture & auto-routing", "Task & follow-up automation", "Role-based access control", "Dashboards & sales reporting", "Email, WhatsApp & telephony integration"],
    },
    {
      slug: "system-application-development", title: "ERP & Inventory Software", icon: "app",
      tagline: "Inventory, billing and operations software for growing businesses.",
      summary: "ERP, inventory, and operations software that ties your business together.",
      description:
        "We build the backbone systems that keep operations running — ERP modules, inventory and warehouse management, billing, and internal portals — engineered for reliability and real-time visibility.\n\nBuilt to integrate with your existing tools and to grow as your processes mature.",
      features: ["ERP & inventory systems", "Billing & invoicing modules", "Warehouse & logistics tools", "Real-time dashboards & reports", "Role & permission management", "Third-party system integration"],
    },
    {
      slug: "server-network-solutions", title: "Server & Network Solutions", icon: "server",
      tagline: "Infrastructure that stays up.",
      summary: "Cloud servers, deployment, security, and monitoring — set up and managed right.",
      description:
        "From provisioning cloud servers to hardening security and setting up CI/CD, we handle the infrastructure so your applications stay fast, secure, and always on.\n\nWe design for uptime and cost-efficiency, with monitoring and backups that let you sleep at night.",
      features: ["Cloud server setup (AWS, GCP, VPS)", "Deployment & CI/CD pipelines", "SSL, firewalls & hardening", "Load balancing & scaling", "Monitoring, alerts & backups", "Network architecture & DNS"],
    },
    {
      slug: "mobile-app-development", title: "Mobile App Development", icon: "mobile",
      tagline: "Apps your customers keep on the home screen.",
      summary: "Native and cross-platform mobile apps for iOS and Android.",
      description:
        "We design and build mobile apps that feel great and perform — native or cross-platform (React Native / Flutter) — with clean UX, offline support, and secure backends.\n\nFrom concept to App Store and Play Store launch, we handle the whole journey.",
      features: ["iOS & Android development", "React Native & Flutter", "UI/UX design", "Push notifications & offline mode", "Secure API & backend", "App Store & Play Store launch"],
    },
    {
      slug: "digital-marketing-seo", title: "Digital Marketing & SEO", icon: "seo",
      tagline: "Get found. Get clicks. Get customers.",
      summary: "SEO, performance marketing, and content that grows qualified traffic.",
      description:
        "Great products need to be found. We grow your organic and paid reach with technical SEO, content strategy, and performance campaigns — all measured against revenue, not vanity metrics.\n\nYou get a clear monthly report and a team obsessed with your pipeline.",
      features: ["Technical & on-page SEO", "Keyword & content strategy", "Google & Meta ad campaigns", "Local SEO & Google Business", "Conversion rate optimization", "Monthly reporting & insights"],
    },
  ];
  await prisma.service.createMany({
    data: services.map((s, i) => ({ ...s, sortOrder: i, status: "published" as const })),
  });
}

async function main() {
  console.log("Seeding jsyxi day-one state…");
  const categoryMap = await seedCategories();
  console.log(`  categories: ${categoryMap.size}`);
  const toolMap = await seedTools(categoryMap);
  console.log(`  tools: ${toolMap.size} (+ templates)`);
  const planMap = await seedPlans();
  console.log(`  plans: ${planMap.size}`);
  const staffMap = await seedStaff();
  console.log(`  staff: ${staffMap.size} (password: jsyxi-admin)`);
  await seedQueues();
  console.log("  lead queues: 4 (New leads default, Upgrades)");
  await seedIncentives();
  console.log("  incentive program: referral + 2 coupons");
  await seedKnowledge();
  await seedContent();
  await seedBlogLibrary();
  await seedCaseStudyLibrary(staffMap);
  console.log("  marketing content");
  await seedServices();
  console.log("  agency services: 8");
  await seedDemoCustomer(planMap, toolMap);
  console.log("Done.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

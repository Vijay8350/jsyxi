// The previous body is used to protect any editorial changes during upgrades.
export const foundationContent = [
  {
    type: "blog",
    title: "5 widgets every store should install in 2026",
    slug: "5-widgets-every-store-2026",
    excerpt: "Choose among reviews, FAQs, WhatsApp, forms and countdowns for your store. Follow a product-page example and test each widget before launch.",
    previous: "Social proof, urgency, and easy contact are the three levers that lift conversion. Here's how to add all three without touching your theme's code...",
    coverImage: "/blog-covers/5-widgets-every-store-2026.webp",
    body: `When a shopper leaves a product page, you rarely know which question went unanswered. Check your last ten customer conversations before adding another panel to the page. Sort them by what the shopper needed to know. That tells you which of the five widgets below deserves the space first.

Imagine a shop selling handwoven cotton shirts. Customers ask about fit, fabric after washing and shipping before a festival. Here is how the owner could use each widget, one at a time.

## 1. Reviews that answer a buying question

A high star rating tells a shopper very little about shrinkage. Look for genuine buyer comments about how the fabric held up after a wash. With permission, put one or two near the size selector using the [reviews widget](/tools/reviews).

Keep the original wording and identify the relevant product. If you have no reviews yet, show a clear care guide instead. A sample quotation from the editor should never go live as a buyer endorsement.

## 2. An FAQ for repeat questions

Start with the question that consumes the most support time. For a shirt, that might be how to measure chest width. Describe where to start and stop the tape and whether the chart gives garment or body measurements. Put return conditions in a separate answer.

Open the [FAQ demo](/tools/faq) and try three questions. Preview them at phone width. A customer should be able to compare an answer with the size chart without losing their place.

## 3. WhatsApp for questions that need a person

Some buyers still need help choosing between two sizes. In the [WhatsApp widget](/tools/whatsapp), prepare a short message that identifies the shirt and asks about fit. Let the buyer edit the draft. State when someone can reply.

Try the button on a phone without pressing Send. It should open the correct business conversation. Check that it leaves the add-to-cart button accessible.

## 4. A form for requests that take time

Bulk orders often need a quantity, date and preferred way to reply. Try the [form builder](/tools/form) on the wholesale page. Give the button a clear label such as Request a bulk quote. Decide who will handle the enquiry before publishing.

Use your own test details and confirm the enquiry reaches the intended workspace. A success message by itself cannot tell you whether someone will follow up.

## 5. A timer for a real deadline

If the courier collects festival orders at a fixed time, a [countdown](/tools/countdown) can make the cutoff easier to understand. Put the actual deadline and time zone alongside it. Explain what happens to orders received later.

Test a short deadline, let it expire, and refresh. The page should stop promising the earlier dispatch date. If there is no genuine deadline, skip the timer.

## How to choose the first experiment

Write down one outcome before you start. For the size guide, track sizing questions per hundred orders. For wholesale, track complete quote requests and how many receive a useful reply. Record a baseline, change one part of the page and compare similar periods with similar traffic.

A drop in questions is only encouraging if shoppers can still finish a purchase. Review returns and checkout completion alongside support volume. You can [preview each widget](/tools) before committing your free plan’s single published widget to the experiment.`,
  },
  {
    type: "blog",
    title: "How to collect more leads without a developer",
    slug: "collect-more-leads-no-developer",
    excerpt: "Build a lead form without a developer, embed it on your service page and follow one enquiry into your workspace. Learn how to measure useful leads.",
    previous: "The best lead form is short, focused, and routed to the right person instantly. In this guide we walk through building one...",
    coverImage: "/blog-covers/collect-more-leads-no-developer.webp",
    body: `A useful lead form gets a potential customer to the right person with enough context for the next conversation. Before adding fields, write the reply you would like to send. Keep only the questions needed to make that reply useful.

Consider a small studio offering Shopify setup. A good first reply might suggest which service fits, ask for the store URL if it is missing and offer a time to talk. The form can be short because the studio can collect detailed requirements later.

## Choose a specific request

Start on the page where someone is already considering a service. A link labelled Ask about Shopify setup tells the visitor more than a generic Submit button. Put a short line above the form explaining who will read it and what happens next.

If you offer several services, decide whether to use one form with a choice of topics or a dedicated form on each service page. A dedicated form is easier to interpret when the visitor already has a clear intent.

## Build a small first version

Open the [jsyxi form builder](/tools/form) and preview the template. For a service enquiry, begin with the following.

- A name so you can address the reply.
- An email address so the conversation can continue.
- A short question such as “What are you trying to change in your store?”

Keep phone numbers optional when email is sufficient. Explain why you are collecting information and link to your privacy notice. Avoid asking for account passwords, payment details or private customer lists.

## Put it where the decision happens

Save the widget in your workspace and publish it. Copy the embed snippet and paste it into a custom HTML area on the service page, just after the section explaining the offer. Your website editor must allow scripts. If it strips them, check the editor’s permissions or ask the person managing the theme.

The placement steps differ between [Shopify](/help/install-on-shopify) and [WordPress](/help/install-on-wordpress). Open the public page after saving. A working preview in the editor does not guarantee that the published theme includes your change.

## Follow one enquiry from start to finish

Open the page in a private window on your phone. Try an incomplete email address first. Check that the problem is clear and the message you typed remains available. Then use an address you control and a recognizable test message.

Open the workspace leads view and look for that message. Confirm the reply address, the originating widget and the next action. If the form is missing, work through the [embed checks](/help/troubleshoot-embedding). If submissions appear but nobody follows up, assign a person to review the queue at agreed times.

## Measure qualified enquiries

For an illustrative week, suppose 200 people visit your service page, eight send a message and three describe a project you can take on. The submission rate is 4 percent. The qualified enquiry rate is 1.5 percent of the same page visitors.

Now try changing one thing, such as the question above the message field. Compare a similar period and count useful conversations, not just submissions. Use consistent visitor counts. Widget views and unique page visitors measure different things.

For more detail on field choices, see the [lead capture checklist](/blog/lead-capture-form-best-practices). If replies are the bottleneck, review [how to shorten lead response time](/blog/lead-response-time-speed-to-lead).`,
  },
  {
    type: "help_article",
    title: "Installing your widget's embed snippet",
    slug: "installing-embed-snippet",
    excerpt: "Copy one line of code into your site — here's how, on every platform.",
    previous: "Every widget you publish comes with a single embed snippet. Copy it from the builder and paste it before the closing </body> tag...",
    coverImage: null,
    body: `## Copy the published code

Sign in, open your workspace and choose the widget. Review the preview and publish your changes. Copy the full snippet from the embed panel. Keep the widget key and script URL together.

## Choose the right location

For an inline widget such as a form or FAQ, add a custom HTML block where the content should appear. A floating chat button can go in a site-wide area that allows scripts. Avoid adding the same snippet in both the theme and the page editor.

For platform instructions, follow the [Shopify guide](/help/install-on-shopify) or the [WordPress guide](/help/install-on-wordpress).

## Test outside the editor

Save the page and open the public URL in a private browser window. Check desktop and phone widths. If nothing appears, check that the page retained the script, the domain is allowed and the widget is published. Use the [troubleshooting guide](/help/troubleshoot-embedding) for further checks.

When you change a widget, publish the updated version. You can leave its existing snippet in place.`,
  },
  {
    type: "help_article",
    title: "Understanding views and your monthly limit",
    slug: "understanding-views-and-limits",
    excerpt: "What counts as a view, and what happens if you go over.",
    previous: "A view is counted once per visitor per page load of a published widget, after excluding bots and duplicates within 30 minutes...",
    coverImage: null,
    body: `## What counts as a view

A published widget reports a view when it loads on a page. Duplicate requests within the deduplication window and recognized bots are filtered. Reloading a page several times in a row may leave the count unchanged.

## Check your usage

Open analytics in your workspace and compare the same time period and widget. Check the usage shown for your plan before comparing it with page visits from another analytics service. Visitors can browse a page where the widget is absent or blocked.

## Approaching a limit

The free plan includes 1,000 monthly views. When they are used, free widgets pause until the next month starts, and your workspace warns you as you get close. On a paid plan, going over your views brings back the jsyxi badge but keeps widgets running; they pause only at three times the plan's views. [Compare plan allowances](/pricing).

If a number looks unusual, [send support](/contact) the widget name, public page URL and dates you checked. Do not include login credentials.`,
  },
] as const;

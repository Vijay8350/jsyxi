import type { Metadata } from "next";
import { SITE_NAME, SITE_URL, SOCIAL_IMAGE } from "./seo";

// Rendered titles get the " · jsyxi" template suffix (8 characters), so keep
// each entry at 54 characters or fewer.
const titles: Record<string, string> = {
  "/legal/terms": "Terms of Service for Widgets and Agency Projects",
  "/legal/privacy": "Privacy Policy for Widgets, Forms and AI Chat",
  "/tools": "No-Code Website Widgets | Live Demos & Templates",
  "/pricing": "Website Widget Pricing in India | Free & Paid Plans",
  "/blog": "Shopify & Website Conversion Guides for Stores",
  "/services": "Shopify, Ecommerce & Software Development Services",
  "/services/shopify-development": "Shopify Development Company in India | Themes & Apps",
  "/services/ecommerce-development": "Ecommerce Website Development Company in India",
  "/services/software-development": "Custom Software Development Company in India",
  "/services/custom-crm-development": "Custom CRM Development Services in India",
  "/services/system-application-development": "ERP & Inventory Software Development Services",
  "/services/server-network-solutions": "Cloud Server Setup, DevOps & Managed Hosting",
  "/services/mobile-app-development": "Mobile App Development Company in India",
  "/services/digital-marketing-seo": "SEO & Digital Marketing Agency in India",
  "/about": "About jsyxi | Widget Platform & Development Team",
  "/help": "Website Widget Setup & Troubleshooting Guides",
  "/contact": "Contact jsyxi | Widget Support & Consultations"
};

// Meta descriptions: 140–158 characters, factual, one per page.
const summaries: Record<string, string> = {
  "/legal/terms": "Read the terms for using jsyxi website widgets and agency services, including plans, billing, cancellations, account access and support.",
  "/legal/privacy": "Learn what jsyxi collects through website widgets, account forms and AI chat, how providers process messages and how to request access or deletion.",
  "/help/installing-embed-snippet": "Publish a jsyxi widget, copy the embed snippet into your website and test it on a live page. Find the right placement for inline and floating widgets.",
  "/help/understanding-views-and-limits": "Learn how jsyxi counts widget views, filters repeat visits and handles plan limits. Compare monthly usage and find out when to review your plan.",
  "/help/install-on-shopify": "Install a jsyxi widget in a Shopify theme. Choose where to paste the embed code, check inline and floating layouts and test the published store.",
  "/help/resume-a-demo": "Continue a jsyxi widget demo after creating an account. Use the same browser to reopen your saved settings, review the design and publish your widget.",
  "/help/install-on-wordpress": "Add a website widget to WordPress using a Custom HTML block. Check script permissions, publish the page and verify that the widget is visible.",
  "/help/troubleshoot-embedding": "Find out why a jsyxi widget is missing. Check the published version, page placement, domain settings and cached scripts before contacting support.",

  // Widget landing pages — written from what each widget's settings actually do.
  "/tools/reviews": "Show customer reviews with star ratings in a grid, carousel or list. Add each review, set the columns and star colour, then embed it free on any website.",
  "/tools/whatsapp": "Add a floating WhatsApp chat button with your number, agent name and a pre-filled message. Choose the corner, colour and delay, then embed it on any site.",
  "/tools/form": "Build a contact or quote form with your own fields, labels and success message. Submissions can be saved as leads in the jsyxi CRM. Embed it on any site.",
  "/tools/popup": "Show an offer as a sticky top or bottom bar or a timed popup. Set the message, button link, colours and delay, and show it once per visitor. Embed it free.",
  "/tools/countdown": "Add a live countdown timer to a real deadline for a sale or launch. Pick a boxed or inline layout and colours, and choose what shows when it ends.",
  "/tools/instagram": "Show an Instagram-style grid or carousel of posts you choose, with your handle, captions and links. Set columns and corners, then embed it on your site.",
  "/tools/faq": "Answer common questions in a collapsible FAQ accordion or an open list. Add questions and answers, set colours and which item opens first, then embed it.",
  "/tools/maps": "Embed a Google map of your shop or office with a pin, your chosen zoom level and a directions link. Set the heading and map height, then add it to any site.",
  "/tools/hours": "Show your weekly opening hours with a live open or closed badge based on your time zone. Pick a table or compact layout and accent colour, then embed it.",
  "/tools/counter": "Add animated statistics that count up when they scroll into view. Set each number, prefix, suffix and label, the columns and duration, then embed it free.",
  "/tools/logos": "Display client, partner or press logos in a grid or moving strip, with optional greyscale that turns to colour on hover. Set columns and speed, then embed.",
  "/tools/team": "Introduce your team with photos, roles, short bios and social links in a grid or list. Choose columns, circular photos and an accent colour, then embed it.",
  "/tools/timeline": "Tell your story or product roadmap as a vertical or alternating timeline of dated milestones. Set the accent and line colours, then embed it on any page.",
  "/tools/backtotop": "Add a floating back-to-top button that appears after scrolling and returns visitors to the top. Set its shape, size, colours and an optional progress ring.",
  "/tools/gallery": "Show photos in a responsive grid or masonry gallery with captions, alt text and a touch-friendly lightbox. Set columns and corners, then embed it on a page.",
  "/tools/button": "Add a call-to-action button that opens a link, calls a phone, sends an email, scrolls to a section or copies text. Set its size, style and colours to match.",
  "/tools/beforeafter": "Compare two photos with a draggable before and after slider, horizontal or vertical. Add labels, pick an aspect ratio and handle colour, then embed it free.",
  "/tools/slider": "Show banners and promotions in a responsive image slider with a title, text and button on each slide. Set the height, autoplay, arrows and dots, then embed.",
  "/tools/portfolio": "Showcase projects in a grid with category filters and a detail lightbox for each one. Set the columns, accent colour and corners, then embed it on your site.",
  "/tools/menu": "Publish a restaurant menu with sections, dishes, descriptions, prices and tags such as veg or spicy. Choose currency, columns and accent colour, then embed.",
  "/tools/agegate": "Ask visitors to confirm their age before entering your site, with a yes/no check or birth year. Set the minimum age, a redirect and how long to remember it.",
  "/tools/cookie": "Add a cookie consent banner or floating card with accept and reject buttons and a policy link. It remembers each visitor's choice for the days you choose.",
  "/tools/calculator": "Build an instant price or quote calculator from your own inputs, base amount, discount and tax, with an optional breakdown. No formulas or code to write.",
  "/tools/calendar": "List upcoming events with dates, times, locations and add-to-calendar links, as a list or cards. Hide past events automatically, then embed it on any site.",
  "/tools/jobs": "List open roles with department, location, type, salary and an apply link, plus department filters. Set the accent colour, then embed the job board free.",
  "/tools/accessibility": "Add a toolbar that lets visitors enlarge text, raise contrast, switch to a readable font, highlight links, use greyscale or widen letter spacing on your site.",
  "/tools/storelocator": "List all your shops with address, phone and hours beside an interactive Google map, with directions links. Set the map side, height and colour, then embed.",
  "/tools/visitors": "Show a live view count from jsyxi's first-party analytics, as total or today's views, in a card or badge. Set the label, icon and colour, then embed it.",
  "/tools/pricing": "Build a pricing table with plan names, prices, feature lists and buttons, and highlight one plan. Match your brand colours, then embed it on any web page.",
  "/tools/announcement": "Add a dismissible bar to the top or bottom of your site for offers, news or free shipping. Set the message, link and colours, then embed it with one line.",
  "/tools/socialicons": "Link to your social profiles with clean icons in brand colours or monochrome. Choose a circle or rounded square, the size and alignment, then embed it free.",
  "/tools/features": "Highlight product features or benefits in an icon grid with a title and short description for each. Set columns, alignment and icon background, then embed.",
  "/tools/tabs": "Organise long content into clickable tabbed sections, each with its own title and text. Set the tab alignment and active colour, then embed the tabs anywhere.",
  "/tools/video": "Embed a YouTube or Vimeo video inline or as a click-to-play popup with an optional custom thumbnail. Set the aspect ratio and play button colour, then embed.",
  "/tools/coupon": "Show a promo code that visitors copy with one click, with a heading, description and copied message. Match your colours, then embed the coupon on any page.",
  "/tools/stats": "Show key numbers with labels, prefixes and suffixes and an optional count-up animation. Set the columns and number colour, then embed the stats on any page.",
  "/tools/progressbar": "Add a slim reading progress bar to the top or bottom of the page that fills as visitors scroll. Set the bar and track colours and height, then embed it free.",
  "/tools/marquee": "Run a smooth scrolling ticker for offers, announcements or highlights. Set the speed, direction, colours and font size, pause it on hover, then embed it.",
  "/tools/testimonialslider": "Rotate customer quotes in an auto-advancing slider with names, roles, photos and star ratings. Set the interval and colours, then embed it on any website.",
  "/tools/typewriter": "Add an animated headline that types and deletes rotating phrases after a fixed prefix. Set the font size, alignment and colours, then embed it on any page.",
  "/tools/flipcard": "Show cards that flip on hover or tap to reveal more detail on the back. Set the number of columns and the front and back colours, then embed them free.",
  "/tools/banner": "Add a bold call-to-action band with a heading, subtext, button and optional background image. Set the alignment and colours, then embed the promo banner.",
  "/tools/comparison": "Compare plans or products feature by feature in a table with up to three columns, and highlight one column. Set the accent colour, then embed it on a page.",
  "/tools/socialshare": "Let visitors share your page to social networks in one click. Choose the networks, share text, button shape and colours, then embed the share buttons free.",
  "/tools/audio": "Embed an audio player for podcasts, music or voice notes from an MP3 link, with a title, artist and artwork. Set accent and background colours and looping.",
  "/tools/imagehotspots": "Add tappable pins to an image that reveal a title and text for each point, such as product parts or a floor plan. Set the pin colour, then embed it free.",
  "/tools/rating": "Show an average star rating and review count as a card or inline trust badge, with an optional source label. Enter your figures and pick the star colour.",
  "/tools/contactcard": "Show a contact card with your name, role, photo and buttons to call, email, get directions or visit your website. Set the accent colour, then embed it.",
  "/tools/chatbot": "Add an AI chat assistant that answers visitor questions from your own Q&A and business details. Set the welcome message, quick replies and fallback reply.",

  "/services": "We design, build and maintain Shopify stores, ecommerce sites, CRMs and custom business software from Rajkot, India. Written quotes in INR, GST included.",
  "/services/shopify-development": "Shopify store builds, custom themes, app integrations, migrations and speed work, planned with you and quoted in INR. Book a free consultation with jsyxi.",
  "/services/ecommerce-development": "Online stores on WooCommerce, Magento or a custom stack, with catalogue, checkout, payment and shipping integrations. Discuss your ecommerce project.",
  "/services/software-development": "Custom web platforms, internal tools, APIs and workflow automation built around how your business works, with testing and handover. Talk to jsyxi.",
  "/services/custom-crm-development": "A CRM built around your sales process: custom pipeline stages, lead capture and routing, follow-up tasks and reports, connected to your website forms.",
  "/services/system-application-development": "Custom ERP, inventory, billing and warehouse software that connects orders and operations, with role-based access and live reports. Plan it with jsyxi.",
  "/services/server-network-solutions": "Cloud and VPS server setup, CI/CD deployments, SSL and firewall hardening, monitoring and backups for your applications. Agree a support plan with jsyxi.",
  "/services/mobile-app-development": "iOS and Android apps, native or cross-platform with React Native or Flutter, from UI design and secure APIs through to App Store and Play Store release.",
  "/services/digital-marketing-seo": "Technical and on-page SEO, keyword and content plans, local SEO and Google or Meta ad campaigns, with monthly reports focused on qualified enquiries.",
  "/tools": "Try 49 website widgets for reviews, WhatsApp chat, forms, popups and more. Preview designs before signup and embed a widget with one line of code.",
  "/pricing": "Compare free and paid website widget plans in INR, including GST. Check monthly views, widget limits, annual savings and how to request activation.",
  "/blog": "Find step-by-step guides to Shopify offers, customer reviews, WhatsApp chat and lead forms. Search the library for a problem you want to solve.",
  "/about": "Who runs jsyxi: we build Shopify stores, ecommerce sites and custom software for clients, and our own products — the jsyxi widget platform and Crazy Deals.",
  "/help": "Learn to publish, install and troubleshoot jsyxi widgets on Shopify, WordPress and other sites. Check view limits or contact the team for help.",
  "/contact": "Ask for help with a website widget, discuss your Shopify store or request a project quote. Find our support hours and send a message to jsyxi."
};

/** The hand-written meta description for a path, if there is one. */
export function pageSummary(path: string): string | undefined {
  return summaries[path];
}

export function pageMetadata(path: string, title: string, description: string): Metadata {
  title = titles[path] ?? title;
  description = summaries[path] ?? description;
  const url = new URL(path, SITE_URL).href;
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: {
      type: "website", siteName: SITE_NAME, locale: "en_IN", title, description, url,
      images: [{ ...SOCIAL_IMAGE }],
    },
    twitter: { card: "summary_large_image", title, description, images: [SOCIAL_IMAGE.url] },
  };
}

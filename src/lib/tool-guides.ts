export type ToolGuide = { example: string; check: string; guide: string };

export const toolGuides: Record<string, ToolGuide> = {
  "reviews": {
    "example": "Place two buyer comments below the product description. Include the variant and the concern each buyer had before purchase.",
    "check": "Replace the sample reviews with feedback you have permission to publish. Check that the displayed rating matches the source.",
    "guide": "product-reviews-social-proof-placement-collection"
  },
  "whatsapp": {
    "example": "Put a chat button on the product page. Start the draft with the product name and a question about size or delivery.",
    "check": "Use the full international number. Open it on a phone and check the recipient and draft before sending.",
    "guide": "whatsapp-widget-playbook-online-stores"
  },
  "form": {
    "example": "For a quote request, ask for a name, one reply address and a short description of the project. Explain what happens after submission.",
    "check": "Send a test enquiry from the published page and confirm it appears in the right workspace. Remove unnecessary personal questions.",
    "guide": "how-to-add-contact-form-without-code"
  },
  "instagram": {
    "example": "Curate a small set of recent product photos. Lead with a useful demonstration and link to the original post.",
    "check": "Test every destination while signed out of Instagram. Replace unavailable or private posts.",
    "guide": "how-to-add-instagram-feed-to-website"
  },
  "countdown": {
    "example": "Show the remaining time for a real order cutoff. Write the final date, time and time zone beside the timer.",
    "check": "Set a test deadline a few minutes away. Refresh after it ends and confirm the offer closes when the timer expires.",
    "guide": "countdown-timers-honest-urgency"
  },
  "faq": {
    "example": "Answer three questions shoppers ask before checkout, starting with specific delivery estimates or return conditions.",
    "check": "Try the accordion by keyboard and verify each answer against the current policy. Link detailed exceptions on the page.",
    "guide": "how-to-add-faq-accordion-to-website"
  },
  "maps": {
    "example": "Place a map below the street address and add directions to the correct building entrance.",
    "check": "Check the pin on a phone and keep the address readable if the map cannot load.",
    "guide": "how-to-add-google-map-to-website"
  },
  "popup": {
    "example": "Offer a first-order code after a visitor has explored the collection. Give them a clear way to dismiss it.",
    "check": "Test the close button, revisit frequency and coupon at checkout. Avoid covering essential mobile controls.",
    "guide": "popups-without-annoying-visitors"
  },
  "hours": {
    "example": "Show opening times next to a booking link. Include breaks and flag changes for local holidays.",
    "check": "Compare a weekday and a weekend in the business time zone. Make exceptional closures clear outside the weekly schedule.",
    "guide": "how-to-show-business-hours-on-website"
  },
  "logos": {
    "example": "Group a few approved partner logos beside the service they used. Explain the relationship in the surrounding text.",
    "check": "Review usage permissions and make sure small logos stay legible on narrow screens.",
    "guide": "how-to-add-a-client-logo-showcase"
  },
  "counter": {
    "example": "Animate a single measured figure such as completed projects. Put the date and calculation method beside it.",
    "check": "Use a documented count and check the final number after the animation. Never use a sample figure as customer proof.",
    "guide": "how-to-add-animated-counters-to-your-website"
  },
  "timeline": {
    "example": "Use a short timeline to explain the stages of a client project from discovery to handover.",
    "check": "Check that events are in order and that planned milestones are clearly distinguished from completed work.",
    "guide": "how-to-add-a-company-timeline-to-your-website"
  },
  "backtotop": {
    "example": "Give visitors a shortcut to the navigation after reading a long help page or catalogue.",
    "check": "Scroll on a small phone and check that the control does not overlap chat, consent or checkout buttons.",
    "guide": "how-to-add-a-back-to-top-button"
  },
  "button": {
    "example": "Place a specific action such as Request a sample after the product details. Match the label to the destination.",
    "check": "Try it with a keyboard and verify the link on a phone. A call action needs a working telephone handler.",
    "guide": "how-to-add-a-cta-button-that-gets-clicked"
  },
  "gallery": {
    "example": "Arrange product photos in the order a buyer would inspect them, from the whole item to texture and details.",
    "check": "Use compressed files and useful descriptions. Test enlarging and closing an image on mobile.",
    "guide": "how-to-add-photo-gallery-with-lightbox"
  },
  "team": {
    "example": "Introduce the people who actually respond to consultations. Pair each approved photo with a role and specialty.",
    "check": "Confirm names, profile links and photo permissions. Remove outdated staff entries.",
    "guide": "how-to-add-a-team-page-to-your-website"
  },
  "slider": {
    "example": "Use a few slides to show product variations. Put the most important image first and label each choice.",
    "check": "Check manual navigation and readable captions. Avoid hiding essential instructions in a later slide.",
    "guide": "how-to-add-an-image-slider-to-your-website"
  },
  "beforeafter": {
    "example": "Compare a renovation from the same camera position. Align the edges and label the original and finished states.",
    "check": "Drag the divider on a phone. Keep the crop, lighting and scale comparable.",
    "guide": "how-to-add-before-and-after-image-slider"
  },
  "agegate": {
    "example": "Place a clear age prompt before restricted content and provide an exit to an appropriate page.",
    "check": "Test both responses in a fresh browser. A self-declaration cannot establish a visitor’s identity or age.",
    "guide": "how-to-add-age-verification-gate"
  },
  "portfolio": {
    "example": "Show completed work grouped by project type. Explain your contribution and link to the finished example.",
    "check": "Check you have permission to publish each asset and clearly label concepts and mockups.",
    "guide": "how-to-add-portfolio-to-your-website"
  },
  "calculator": {
    "example": "Estimate a project based on quantity or hours. Explain which charges the estimate includes.",
    "check": "Compare the result with a hand calculation at the smallest, typical and largest allowed inputs.",
    "guide": "how-to-add-price-calculator-to-website"
  },
  "cookie": {
    "example": "Explain the purpose of optional cookies and link visitors to the full privacy notice.",
    "check": "Check what loads before and after a choice. A banner alone cannot control third-party scripts.",
    "guide": "how-to-add-cookie-consent-banner"
  },
  "menu": {
    "example": "Organize dishes by course and include current prices, serving sizes and dietary details.",
    "check": "Review unavailable dishes and confirm ingredient information with the kitchen before publishing.",
    "guide": "how-to-add-restaurant-menu-to-website"
  },
  "jobs": {
    "example": "List open roles with location, employment type and the hiring contact or application link.",
    "check": "Submit a test through the intended application route and remove vacancies when they close.",
    "guide": "how-to-build-careers-page-with-job-board"
  },
  "calendar": {
    "example": "List sessions with the location, start time and registration link. Explain which time zone visitors should use.",
    "check": "Verify the date and reservation link on mobile. A displayed event does not itself reserve a seat.",
    "guide": "how-to-add-event-calendar-to-website"
  },
  "storelocator": {
    "example": "Add one entry per branch with a local phone number and directions. Put the area name first.",
    "check": "Look up two branches with similar names and confirm that the map and phone actions reach the right location.",
    "guide": "how-to-add-store-locator-multiple-branches"
  },
  "accessibility": {
    "example": "Offer reading preferences alongside an accessible page layout with descriptive links and clear headings.",
    "check": "Test the site by keyboard with the toolbar off. The toolbar cannot repair missing labels or guarantee accessibility.",
    "guide": "how-to-add-an-accessibility-toolbar"
  },
  "visitors": {
    "example": "If you display a visitor count, explain the period and whether it is a recorded total or an estimate.",
    "check": "Check the figure against the source. Never present a configured starting number as a real-time audience.",
    "guide": "how-to-add-a-visitor-counter-to-your-website"
  },
  "pricing": {
    "example": "Put the unit, billing interval and included usage beside each price, with one clear next step per plan.",
    "check": "Check annual totals and tax wording against the checkout. Explain any renewal and cancellation terms.",
    "guide": "pricing-page-design-guide"
  },
  "announcement": {
    "example": "Post a short shipping deadline above the catalogue and link to delivery details.",
    "check": "Check wrapping at mobile width. Remove the message when the cutoff has passed.",
    "guide": "how-to-use-an-announcement-bar-well"
  },
  "socialicons": {
    "example": "Add links to the profiles your team actively maintains, with the most useful channel first.",
    "check": "Open the profiles in a signed-out browser and check the labels with a screen reader.",
    "guide": "driving-instagram-traffic-to-your-website"
  },
  "video": {
    "example": "Embed a short demonstration showing setup and the finished product. Include a written summary and captions.",
    "check": "Test the play action on a phone. Confirm that privacy settings allow embedding and that a blocked player leaves a useful fallback.",
    "guide": "product-page-optimization-checklist"
  },
  "features": {
    "example": "Describe three reasons to choose a plan. Connect each feature to a specific task a buyer wants to complete.",
    "check": "Check each claim against the actual plan limits and remove features that are still on the roadmap.",
    "guide": "landing-page-copy-converts"
  },
  "tabs": {
    "example": "Group sizing, care and delivery information under short labels. Keep the buying decision visible above them.",
    "check": "Try each tab with a keyboard and on mobile. Avoid hiding essential terms in an unopened panel.",
    "guide": "product-page-optimization-checklist"
  },
  "stats": {
    "example": "Display a few dated outcomes with the units and measurement period beside each figure.",
    "check": "Verify every figure against the original report. Avoid combining percentages from different periods.",
    "guide": "measure-widget-performance"
  },
  "coupon": {
    "example": "Display a code with the minimum spend, eligible items and expiry date next to the copy action.",
    "check": "Copy the code and test eligible and excluded carts. Configure the actual discount separately in your store.",
    "guide": "festive-sale-website-checklist"
  },
  "progressbar": {
    "example": "Illustrate progress toward a target such as a campaign goal. Label the current value, target and last update.",
    "check": "Check the calculation by hand. For live shipping eligibility, test the cart integration and checkout independently.",
    "guide": "how-to-set-a-free-shipping-threshold"
  },
  "testimonialslider": {
    "example": "Present short, permissioned comments about the same service. Keep the customer’s language and provide context.",
    "check": "Verify attribution and make sure visitors can pause long enough to read each quotation.",
    "guide": "how-to-add-testimonial-slider-to-your-site"
  },
  "marquee": {
    "example": "Use a short moving strip for secondary messages such as upcoming collections. Repeat important information in static text.",
    "check": "Check the speed and reduced-motion experience. Keep critical deadlines in a stationary place.",
    "guide": "how-to-use-an-announcement-bar-well"
  },
  "typewriter": {
    "example": "Rotate a few short examples in a headline while keeping the main offer understandable on its own.",
    "check": "Try the longest phrase on a small screen. Avoid layout shifts and provide the same meaning without animation.",
    "guide": "landing-page-copy-converts"
  },
  "banner": {
    "example": "Highlight one launch with a clear headline, image and link to its collection.",
    "check": "Check the image crop, text contrast and destination at phone width.",
    "guide": "what-belongs-above-the-fold-on-homepage"
  },
  "audio": {
    "example": "Offer a short sample or interview with a descriptive title and a transcript alongside it.",
    "check": "Test play and pause on mobile. Confirm hosting permissions and provide written information for visitors without audio.",
    "guide": "website-accessibility-checklist-wcag"
  },
  "comparison": {
    "example": "Compare two plans using the same units for storage, seats or monthly usage. Describe features in plain language.",
    "check": "Check each row against the current offer and verify the column headings remain clear on a phone.",
    "guide": "pricing-page-design-guide"
  },
  "socialshare": {
    "example": "Offer sharing after a useful guide. Share its public address and a short description of what readers will learn.",
    "check": "Confirm the preview image and link in a draft. Exclude private parameters and account details.",
    "guide": "blog-content-strategy-for-ecommerce"
  },
  "flipcard": {
    "example": "Put a question on the front and a short explanation on the reverse. Keep any essential link outside the card.",
    "check": "Check touch and keyboard access. Provide a static alternative if the reverse depends on hovering.",
    "guide": "website-accessibility-checklist-wcag"
  },
  "contactcard": {
    "example": "Show a support inbox, hours and the most direct contact method for existing customers.",
    "check": "Test the email and phone actions. Publish only contact details approved for public use.",
    "guide": "lead-response-time-speed-to-lead"
  },
  "rating": {
    "example": "Show an average next to the number of responses and a link to the underlying reviews.",
    "check": "Recalculate the average from real reviews and update the count. A manually entered value is not a verified rating.",
    "guide": "product-reviews-social-proof-placement-collection"
  },
  "imagehotspots": {
    "example": "Mark details on a product image, such as the clasp, lining and dimensions of a bag.",
    "check": "Check that markers still point to the right detail after resizing. Repeat important facts in nearby text.",
    "guide": "how-to-add-photo-gallery-with-lightbox"
  },
  "chatbot": {
    "example": "Add common questions, approved answers and a human support route. Include a clear notice about AI processing.",
    "check": "Test a question outside the knowledge base. Check that the fallback explains how to contact a person and avoid including private information.",
    "guide": "customer-support-playbook-for-small-stores"
  }
};

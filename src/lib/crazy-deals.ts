export const APP_STORE_URL = "https://apps.shopify.com/crazy-deals";

export const DEAL_GUIDES = [
  { slug: "shopify-quantity-discounts-across-variants", label: "Quantity breaks", image: "quantity",
    alt: "Crazy Deals quantity tiers on desktop and mobile product pages",
    question: "Can different sizes and colours count towards one discount?" },
  { slug: "shopify-mix-and-match-bundles", label: "Mix and match", image: "bundle",
    alt: "Crazy Deals fixed-price editor beside a three-item bundle builder",
    question: "How do I let shoppers pick any three items for one price?" },
  { slug: "shopify-buy-2-get-1-free", label: "Buy X, get Y", image: "bogo",
    alt: "Crazy Deals Buy X, Get Y editor with a buy two, get one free preview",
    question: "Why is the third item still full price at checkout?" },
  { slug: "shopify-automatic-free-gift", label: "Free gifts", image: "offers",
    alt: "Offer choices in Crazy Deals including gift and quantity promotions",
    question: "How do I add a gift automatically when an order qualifies?" },
  { slug: "shopify-free-shipping-bar", label: "Free shipping", image: "shipping",
    alt: "Crazy Deals cart progress bar and its minimum spend setting",
    question: "Why does the shipping bar disagree with checkout after a coupon?" },
] as const;

export type DealGuide = (typeof DEAL_GUIDES)[number];

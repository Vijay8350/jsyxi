import type { MetadataRoute } from "next";

// Colours mirror the brand tokens in src/app/globals.css
// (--color-brand-700 for the theme, --color-canvas for the background).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "jsyxi",
    short_name: "jsyxi",
    description: "No-code website widgets with live preview and one-line embed, plus Shopify, ecommerce and software development.",
    start_url: "/",
    display: "standalone",
    theme_color: "#0f766e",
    background_color: "#f6faf9",
    icons: [
      { src: "/favicon.ico", sizes: "16x16 32x32 48x48 64x64 256x256", type: "image/x-icon" },
      { src: "/jsyxi-mark.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}

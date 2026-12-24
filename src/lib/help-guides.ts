// Admin articles with the same slug take precedence.
export const helpGuides = [
  {
    slug: "resume-a-demo",
    title: "Continue a demo after signup",
    excerpt: "Move your saved settings into a new widget without retyping them.",
    body: `## Save your changes

Open a widget in the catalog and change a setting or choose a template. The demo saves changes in this browser. Keep this browser and device open while you sign up.

## Open your draft

Choose Sign up to publish & embed. If you have an account, follow the login link on that screen. In your workspace, check that Your demo is selected, give the widget a name and choose Create & open builder.

## Missing settings

Return to the same demo in the original browser. If storage is disabled, enable it and edit the widget again. Reset clears the saved demo on this device. Once you create a draft, it belongs to your workspace.`,
  },
  {
    slug: "install-on-shopify",
    title: "Add a widget to a Shopify store",
    excerpt: "Place an inline widget on a page or show a floating widget across the store.",
    body: `## Prepare your widget

Publish the widget, open the install panel and copy the entire script. If you restrict domains, include the host used by the storefront.

## Choose a location

For an inline widget, add a Custom Liquid section in a theme template that supports it. Paste the script where you want the widget to appear. For a floating widget across the site, make a copy of the theme and add the script once before the closing body tag of the layout.

## Check the result

Preview the change on desktop and mobile before publishing the theme. Open the public page after publishing and check that the widget appears only once. You can republish design changes without replacing the snippet.`,
  },
  {
    slug: "install-on-wordpress",
    title: "Add a widget to WordPress",
    excerpt: "Install a published widget and check whether your editor allows scripts.",
    body: `## Place the embed

Publish your widget and copy the embed code. In the page editor, add a Custom HTML block in the position where the widget should appear. Paste the complete snippet and preview the page.

## Verify the published page

Save your changes and open the public page in a fresh tab. If the script disappears when you save, ask your site administrator whether your hosting plan and editor allow custom scripts. For a site-wide widget, use one approved footer placement and remove duplicate page placements.`,
  },
  {
    slug: "troubleshoot-embedding",
    title: "Why is my widget missing?",
    excerpt: "Check publication, allowed domains, duplicate scripts and cached pages.",
    body: `## Check the published version

Confirm that your widget is published. Preview changes remain in your draft until you publish again. Open the standalone widget link from the install panel to check its content.

## Check the website

Compare your site's hostname with the allowed domains in the install panel. Confirm that the page contains the entire snippet exactly once and that your editor saved it as HTML. Refresh any page cache after changing the snippet.

## Check visibility settings

A popup may have a delay or a once-per-visitor setting. An expired timer may be set to hide. Test in a fresh browser window before changing the design. If you still need help, include the public URL and widget name in your support request.`,
  },
];

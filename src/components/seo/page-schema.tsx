import { JsonLd } from "./json-ld";
import { SITE_URL, WEBSITE_ID, ORGANIZATION_ID, organizationNode } from "@/lib/seo";

export function PageSchema({ path, name, parent, type = "WebPage", title, description }: {
  path: string;
  /** Short page name, also used as the breadcrumb label. */
  name: string;
  parent?: string;
  type?: string;
  /** Full page title; defaults to `name`. */
  title?: string;
  description?: string;
}) {
  const url = SITE_URL + path;
  const graph: Record<string, unknown>[] = [
    organizationNode(),
    { "@type": "WebSite", "@id": WEBSITE_ID, name: "jsyxi", url: SITE_URL, inLanguage: "en-IN", publisher: { "@id": ORGANIZATION_ID } },
    { "@type": type, "@id": url + "#webpage", url, name: title ?? name,
      ...(description ? { description } : {}), inLanguage: "en-IN", isPartOf: { "@id": WEBSITE_ID },
      publisher: { "@id": ORGANIZATION_ID }, ...(parent ? { breadcrumb: { "@id": url + "#breadcrumb" } } : {}) },
  ];
  if (parent) {
    graph.push({ "@type": "BreadcrumbList", "@id": url + "#breadcrumb", itemListElement:
      [["Home", SITE_URL], [parent, SITE_URL + "/" + path.split("/")[1]], [name, url]].map(([label, item], index) =>
        ({ "@type": "ListItem", name: label, position: index + 1, item })) });
  }
  return <JsonLd id="page-schema" data={{ "@context": "https://schema.org", "@graph": graph }} />;
}

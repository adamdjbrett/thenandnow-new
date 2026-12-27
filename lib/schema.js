import { decodeHTML } from "entities";
import { day } from "./dates.js";

export const plainText = (html) => decodeHTML(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

// What the head, metadata.json and JSON-LD need to know about a page.
export function record({ url, date, data, templateContent }, site) {
  const post = data.layout === "post";
  return {
    post,
    title: data.title ?? site.title,
    url: site.url + url,
    author: { own: true },
    description: data.description ?? (post ? plainText(templateContent) : undefined),
    published: post ? day(date) : undefined,
    image: site.url + (data.preview ?? site.logo),
  };
}

// Same function in all four Then & Now sites, so their graphs share @ids.
export function graph(entry, site, project) {
  const home = `${site.url}/`;
  const ref = (node) => ({ "@id": node["@id"] });
  const { organization, creator, umbrella, sites } = project;
  const self = `${home}#project`;
  const isUmbrella = self === umbrella["@id"];
  const nodes = [
    { "@id": `${home}#website`, "@type": "WebSite", name: site.title, url: home, inLanguage: site.locale, description: site.description,
      creator: ref(creator), publisher: ref(organization), sponsor: ref(organization), about: { "@id": self }, genre: "Digital humanities", isAccessibleForFree: true },
    { "@id": self, "@type": "ResearchProject", name: isUmbrella ? umbrella.name : sites.find((s) => s.url === home).name, url: home, description: site.description, keywords: site.keywords,
      founder: ref(creator), sponsor: ref(organization), subjectOf: { "@id": `${home}#website` },
      parentOrganization: isUmbrella ? undefined : ref(umbrella),
      subOrganization: isUmbrella ? sites.map((s) => ({ "@id": `${s.url}#project`, "@type": "ResearchProject", ...s })) : undefined },
    ...(isUmbrella ? [] : [umbrella]),
    organization,
    creator,
  ];
  if (entry) nodes.push({
    "@id": `${entry.url}#metadata`, "@type": entry.post ? "BlogPosting" : "WebPage", name: entry.title, url: entry.url, identifier: entry.url,
    inLanguage: site.locale, isPartOf: { "@id": `${home}#website` }, publisher: ref(organization),
    author: entry.author ? (entry.author.own ? ref(creator) : { "@type": entry.author.type, name: entry.author.name, url: entry.author.url }) : undefined,
    headline: entry.post ? entry.title : undefined, description: entry.description || undefined,
    keywords: entry.keywords, datePublished: entry.published, dateModified: entry.modified, image: entry.image,
  });
  return { "@context": "https://schema.org", "@graph": nodes };
}

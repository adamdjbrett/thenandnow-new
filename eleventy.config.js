import { load } from "js-yaml";
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import { iso, longDate, parseDate, rfc822, zone } from "./lib/dates.js";
import { graph, plainText, record } from "./lib/schema.js";

// Heading ids as kramdown made them, so old #fragment links still work.
const headingId = (text) =>
  text.replace(/^[^a-zA-Z]+/, "").replace(/[^a-zA-Z0-9 -]/g, "").replaceAll(" ", "-").toLowerCase();

export default function (config) {
  config.addDataExtension("yml", (text) => load(text));

  config.addPassthroughCopy({ "src/static": "/", "README.md": "README.md", LICENSE: "LICENSE" });
  config.ignores.add("src/static/**");
  config.addWatchTarget("src/_sass/");

  config.addFilter("iso", iso);
  config.addFilter("rfc822", rfc822);
  config.addFilter("long_date", longDate);
  config.addFilter("plainText", plainText);
  config.addFilter("record", record);
  config.addFilter("graph", (entry, site, project) =>
    JSON.stringify(graph(entry, site, project), null, 1).replaceAll("<", "\\u003c"));

  config.setLiquidOptions({ timezoneOffset: zone });
  config.addDateParsing(function (date) { return parseDate(date, this.page.inputPath); });
  config.amendLibrary("md", (md) => {
    md.set({ typographer: true });
    md.core.ruler.push("heading_id", ({ tokens }) => {
      tokens.forEach((token, i) => {
        if (token.type === "heading_open") token.attrSet("id", headingId(tokens[i + 1].content));
      });
    });
  });

  // Pages use public image URLs; eleventy-img looks for the files under src/.
  config.htmlTransformer.addPosthtmlPlugin("html", () => (tree) =>
    tree.match({ tag: "img" }, (img) => {
      img.attrs.src = img.attrs.src.replace(/^\/images\//, "/static/images/");
      return img;
    }), { priority: 1 });
  config.addPlugin(eleventyImageTransformPlugin, {
    formats: ["avif", "webp"],
    widths: [400, 800, 1600],
    minimumThreshold: 1,
    urlPath: "/img/",
    htmlOptions: {
      imgAttributes: {
        loading: "lazy",
        decoding: "async",
        sizes: "(min-width: 800px) 760px, calc(100vw - 40px)",
      },
    },
  });
}

export const config = {
  dir: { input: "src", data: "../_data", layouts: "_layouts", output: "_site" },
  templateFormats: ["md", "liquid"],
  markdownTemplateEngine: "liquid",
};

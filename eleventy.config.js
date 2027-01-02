import { HtmlBasePlugin } from "@11ty/eleventy";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import site from "./src/_data/site.json" with { type: "json" };
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import topics from "./src/_data/topics.json" with { type: "json" };

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function (eleventyConfig) {
  // Rewrites root-relative links when the site lives under /<repo>/ on GitHub Pages.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed.xml",
    collection: { name: "posts", limit: 20 },
    metadata: {
      language: "en",
      title: site.title,
      subtitle: site.description,
      base: site.url,
      author: { name: site.author }
    }
  });

  // Adds ?v=<content hash> to a CSS or JS path so each deploy's files are fetched fresh,
  // never a cached old script paired with new HTML.
  eleventyConfig.addFilter("v", (url) => {
    const hash = createHash("sha1").update(readFileSync("src" + url)).digest("hex").slice(0, 8);
    return `${url}?v=${hash}`;
  });

  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/img");

  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/posts/*.md").sort((a, b) => b.date - a.date)
  );

  eleventyConfig.addCollection("tagList", (api) => {
    const tags = new Set();
    for (const item of api.getFilteredByGlob("src/posts/*.md")) {
      for (const t of item.data.tags || []) if (t !== "posts") tags.add(t);
    }
    return [...tags].sort();
  });

  eleventyConfig.addFilter("readableDate", (d) => {
    const x = new Date(d);
    return `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}`;
  });
  eleventyConfig.addFilter("head", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("year", (d) => new Date(d).getUTCFullYear());
  eleventyConfig.addFilter("withoutPosts", (tags) => (tags || []).filter((t) => t !== "posts"));
  eleventyConfig.addFilter("readMinutes", (html) =>
    Math.max(1, Math.round(String(html).replace(/<[^>]+>/g, " ").split(/\s+/).length / 220))
  );
  // Home page topic index: real posts with a `topic` in their front matter, then
  // any placeholder entries from src/_data/sampleProjects.json (delete that file to drop them).
  eleventyConfig.addFilter("projectsFor", (posts, topicId, samples) => {
    const art = (id) => (topics.find((t) => t.id === id) || topics[0]).art;
    const real = (posts || [])
      .filter((p) => p.data.topic && (!topicId || p.data.topic === topicId))
      .map((p) => ({
        title: p.data.title, url: p.url, date: p.date, topic: p.data.topic,
        abstract: p.data.abstract || p.data.lede, image: p.data.thumb || p.data.image,
        imageAlt: p.data.imageAlt || "", art: p.data.art || art(p.data.topic), sample: false
      }));
    const fake = (samples || [])
      .filter((s) => !topicId || s.topic === topicId)
      .map((s) => ({ ...s, art: s.art || art(s.topic), sample: true }));
    return [...real, ...fake];
  });
  eleventyConfig.addFilter("topicName", (id) => (topics.find((t) => t.id === id) || {}).name || id);
  // Day and month as binary lamps (used by the PDP-11 theme, hidden in the others).
  eleventyConfig.addFilter("bitLamps", (d) => {
    const x = new Date(d);
    const lamp = (n, w) => [...n.toString(2).padStart(w, "0")]
      .map((b) => `<i class="${b === "1" ? "on" : ""}"></i>`).join("");
    return `<span class="bits" role="img" aria-label="Day ${x.getUTCDate()}, month ${x.getUTCMonth() + 1} in binary lamps">${lamp(x.getUTCDate(), 5)}<b></b>${lamp(x.getUTCMonth() + 1, 4)}</span>`;
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk"
  };
}

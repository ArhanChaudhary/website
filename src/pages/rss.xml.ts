import { decodeFilePath1, mySlugify } from "../lib/utils";
import rss from "@astrojs/rss";
import { getCollection, render } from "astro:content";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { getContainerRenderer as getMDXRenderer } from "@astrojs/mdx/container-renderer";
import { loadRenderers } from "astro:container";
import sanitizeHtml from "sanitize-html";
import * as cheerio from "cheerio";

// Shiki's colors and diff markers are CSS-only, so flatten each code block into
// a plain `<pre><code>`, as a `diff` block when it has diff lines.
function flattenCodeBlocks(html: string) {
  const $ = cheerio.load(html, null, false);
  $("pre.astro-code").each((_, pre) => {
    const isDiff = $(pre).hasClass("has-diff");
    const text = $(pre)
      .find(".line")
      .map((_, line) => {
        let marker = isDiff ? " " : "";
        if ($(line).hasClass("add")) marker = "+";
        if ($(line).hasClass("remove")) marker = "-";
        return marker + $(line).text();
      })
      .get()
      .join("\n");
    $(pre).replaceWith($("<pre>").append($("<code>").text(text)));
  });
  return $.html();
}

export async function GET(context: { site: URL }) {
  const renderers = await loadRenderers([getMDXRenderer()]);
  const container = await AstroContainer.create({ renderers });
  const publishedBlogs = (
    await getCollection(
      "blog",
      ({ data: { pubDate, private: private_ } }) => pubDate && !private_,
    )
  ).sort(
    (a, b) =>
      // biome-ignore lint/style/noNonNullAssertion: <explanation>
      new Date(b.data.pubDate!).getTime() - new Date(a.data.pubDate!).getTime(),
  );
  let items = [];
  for (let blog of publishedBlogs) {
    let { Content } = await render(blog);
    let html = flattenCodeBlocks(await container.renderToString(Content));
    let content = sanitizeHtml(html, {
      allowedTags: sanitizeHtml.defaults.allowedTags.concat([
        "img",
        "picture",
        "source",
        "video",
        "details",
        "summary",
      ]),
      allowedAttributes: {
        ...sanitizeHtml.defaults.allowedAttributes,
        source: ["src", "srcset", "type", "media"],
        video: ["src", "width", "height", "poster", "controls"],
      },
      transformTags: {
        video: (tagName, attribs) => ({
          tagName,
          attribs: { ...attribs, controls: "" },
        }),
        // A labelled drawing stays in the feed as its label.
        svg: (tagName, attribs) =>
          attribs["aria-label"]
            ? { tagName: "span", attribs: {}, text: attribs["aria-label"] }
            : { tagName, attribs },
      },
      nonTextTags: ["script", "style", "textarea", "option", "xmp", "svg"],
    });
    let item = {
      title: decodeFilePath1(blog.filePath),
      content,
      pubDate: blog.data.pubDate,
      description: blog.data.description,
      link: `/blog/${blog.data.url || mySlugify(decodeFilePath1(blog.filePath))}/`,
    };
    items.push(item);
  }
  return rss({
    title: "Arhan's Blog",
    description: "A loose collection of technology and random thoughts",
    site: context.site,
    items,
  });
}

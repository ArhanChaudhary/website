import { renderToSVGString } from "astro-typst/src/lib/typst";
import type { AstroTypstRenderOption } from "astro-typst/src/lib/prelude";

// What every drawing starts with: the site's `--offwhite` as `offwhite` and as the colour of
// text, on a page exactly as large as its contents.
const preamble = [
  "#let offwhite = color.hsl(0deg, 0, 88%)",
  "#set page(width: auto, height: auto, margin: 0em)",
  "#set text(fill: offwhite)",
].join(";");

/**
 * The SVG of Typst markup that follows the preamble.
 * Typst reports an error one line below its line in `code`.
 */
export async function renderTypst(
  code: string,
  options: AstroTypstRenderOption,
  inputs?: Record<string, string>
) {
  const mainFileContent = `${preamble}\n${code}`;
  return (await renderToSVGString({ mainFileContent, inputs }, options)).svg;
}

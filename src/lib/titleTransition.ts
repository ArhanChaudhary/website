// Must match `transition:name` on the post <h1> in BlogLayout.astro.
const NAME = "post-title";
// Gives the incoming title a different name so it fades in place instead of morphing.
const NAME_IN = "post-title-in";
// Must match the ::view-transition-group selector in Layout.astro.
const PAGE_NAME = "post-page";
const NAMED_LINK = 'a[data-post][style*="view-transition-name"]';
const TITLE = `${NAMED_LINK}, h1[data-post]`;
let listScroll = 0;
let sourceOnScreen = true;

function setName(el: HTMLElement | null | undefined, name = NAME) {
  el?.style.setProperty("view-transition-name", name);
}

function onScreen(el: Element) {
  const { top, bottom } = el.getBoundingClientRect();
  return bottom > 0 && top < innerHeight;
}

// List -> post: name only the clicked link so every other title swaps instantly.
// A name left by an earlier back navigation is cleared; duplicates abort the morph.
document.addEventListener("click", (e) => {
  const link = (e.target as Element).closest<HTMLElement>("a[data-post]");
  if (!link) return;
  document
    .querySelector<HTMLElement>(NAMED_LINK)
    ?.style.removeProperty("view-transition-name");
  setName(link);
  listScroll = document.getElementById("flex-wrapper")!.scrollTop;
});

// Leaving a post: name its scroller so a snapshot of what is on screen fades out over
// the incoming page. The scroller is viewport-sized however long the post is.
document.addEventListener("astro:after-preparation", () => {
  if (document.querySelector("h1[data-post]")) {
    setName(document.getElementById("flex-wrapper"), PAGE_NAME);
  }
});

document.addEventListener("astro:before-swap", (e) => {
  const source = document.querySelector(TITLE);
  if (source) sourceOnScreen = onScreen(source);

  // Post -> list: name only the incoming link for the post being left.
  const slug =
    document.querySelector<HTMLElement>("h1[data-post]")?.dataset.post;
  if (slug) {
    setName(
      e.newDocument.querySelector<HTMLElement>(
        `a[data-post="${CSS.escape(slug)}"]`,
      ),
    );
  }
});

document.addEventListener("astro:after-swap", () => {
  // The incoming list starts at the top; scroll it back so the title morphs to
  // where it was clicked.
  if (document.querySelector(NAMED_LINK)) {
    document.getElementById("flex-wrapper")!.scrollTop = listScroll;
  }
  const dest = document.querySelector<HTMLElement>(TITLE);
  if (dest && !(sourceOnScreen && onScreen(dest))) setName(dest, NAME_IN);
});

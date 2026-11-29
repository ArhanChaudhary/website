// Must match `transition:name` on the post <h1> in BlogLayout.astro.
const NAME = "post-title";
const NAMED_LINK = 'a[data-post][style*="view-transition-name"]';
let listScroll = 0;

function nameTitle(el: HTMLElement | null | undefined) {
  el?.style.setProperty("view-transition-name", NAME);
}

// List -> post: name only the clicked link so every other title swaps instantly.
// A name left by an earlier back navigation is cleared; duplicates abort the morph.
document.addEventListener("click", (e) => {
  const link = (e.target as Element).closest<HTMLElement>("a[data-post]");
  if (!link) return;
  document
    .querySelector<HTMLElement>(NAMED_LINK)
    ?.style.removeProperty("view-transition-name");
  nameTitle(link);
  listScroll = document.getElementById("flex-wrapper")!.scrollTop;
});

// Post -> list: name only the incoming link for the post being left.
document.addEventListener("astro:before-swap", (e) => {
  const slug = document.querySelector<HTMLElement>("h1[data-post]")?.dataset
    .post;
  if (slug) {
    nameTitle(
      e.newDocument.querySelector<HTMLElement>(
        `a[data-post="${CSS.escape(slug)}"]`
      )
    );
  }
});

// The incoming list starts at the top; scroll it back so the title morphs to
// where it was clicked.
document.addEventListener("astro:after-swap", () => {
  const link = document.querySelector(NAMED_LINK);
  if (!link) return;
  document.getElementById("flex-wrapper")!.scrollTop = listScroll;
  link.scrollIntoView({ block: "nearest" });
});

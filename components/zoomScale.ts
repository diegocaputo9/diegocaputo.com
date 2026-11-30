// On large monitors the page is zoomed (see globals.css). getBoundingClientRect
// and pointer coordinates come back in screen pixels, while positions we set in
// CSS are in the page's own pixels; divide by this to convert. 1 when unzoomed.
export function zoomScale(el: HTMLElement | null | undefined): number {
  const target = el ?? document.body;
  const w = target.offsetWidth;
  if (!w) return 1;
  const s = target.getBoundingClientRect().width / w;
  return Number.isFinite(s) && s > 0 ? s : 1;
}

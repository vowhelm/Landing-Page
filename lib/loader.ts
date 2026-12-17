/**
 * Moves the page loader (components/Loader.tsx) along with what has really loaded. The loader is on screen while
 * <html> has the class "loading"; taking the class off fades it out and starts the hero's entrance animations.
 */
const root = () => document.documentElement;
const el = () => document.querySelector<HTMLElement>(".loader");

/** How much is loaded, 0 to 1. The dial glides to it. */
export function loaderStep(p: number) {
  el()?.style.setProperty("--p", String(p));
}

/** Everything is ready: fill the dial, send out the signal ring, then show the page. */
export function loaderDone() {
  const l = el();
  if (!l || l.dataset.state === "open") return;
  loaderStep(1);
  l.dataset.state = "open";
  setTimeout(loaderSkip, 600);
}

/** Leave at once (nothing to wait for, or the 3D scene failed). */
export function loaderSkip() {
  root().classList.remove("loading");
}

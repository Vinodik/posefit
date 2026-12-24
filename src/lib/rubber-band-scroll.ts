// Native hardware-accelerated touch scroll helper.
// Relying on native CSS `-webkit-overflow-scrolling: touch` and `overscroll-behavior-y: contain`
// provides butter-smooth 60fps/120fps native rubber-band scrolling on mobile devices without
// JavaScript touch event hijacking or DOM transform glitches.

export function installRubberBandScroll() {
  return () => {};
}

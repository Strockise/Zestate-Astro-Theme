/**
 * Inline start states that the interactions runtime (/js/interactions.js) animates from.
 * They must be on the element, exactly as the Webflow export rendered them, or elements flash before animating.
 */
const transform = (t: string) => ['-webkit-', '-moz-', '-ms-', ''].map((p) => `${p}transform:${t}`).join(';');

export const ix = {
  /** neutral transform used on zoomable images (rotateZ in deg) */
  zeroDeg: transform('translate3d(0, 0, 0) scale3d(1, 1, 1) rotateX(0) rotateY(0) rotateZ(0deg) skew(0, 0)'),
};

/** `sizes` Webflow generated for CMS images. */
export const CMS_IMAGE_SIZES = '(max-width: 767px) 100vw, (max-width: 991px) 728px, 940px';

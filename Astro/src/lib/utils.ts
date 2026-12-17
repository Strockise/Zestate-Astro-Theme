/** Normalises a path so "/listing/" and "/listing" compare equal. */
export const normalizePath = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

/** True when `href` points at the page being rendered (Webflow's `w--current` rule: exact match). */
export function isCurrent(href: string | undefined, pathname: string) {
  if (!href || href.startsWith('http') || href.startsWith('#')) return false;
  return normalizePath(href) === normalizePath(pathname);
}

/** Adds Webflow's current-link class and aria attribute when the link points at the current page. */
export function currentAttrs(href: string, pathname: string, className: string) {
  const current = isCurrent(href, pathname);
  return {
    href,
    class: current ? `${className} w--current` : className,
    'aria-current': current ? ('page' as const) : undefined,
  };
}

/** "August 2, 2025" – the date format Webflow used for CMS dates. */
export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

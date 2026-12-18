import { forwardRef, useRef, type AnchorHTMLAttributes, type FocusEvent, type MouseEvent, type TouchEvent } from "react";
import { Link as RouterLink } from "react-router-dom";
import { prefetchResolve } from "./data";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean };

/** Drop-in for the old next/link: internal paths use client-side routing, everything else is a normal link. */
const Link = forwardRef<HTMLAnchorElement, Props>(function Link(
  { href, prefetch = true, onMouseEnter, onFocus, onTouchStart, ...rest },
  ref
) {
  const internal = href.startsWith("/") && !href.startsWith("//") && !/^\/(files|media|admin|api)\//.test(href);
  const prefetched = useRef(new Set<string>());

  function triggerPrefetch() {
    if (!prefetch || !internal) return;
    if (prefetched.current.has(href)) return;
    prefetched.current.add(href);
    prefetchResolve(href);
  }

  function handleMouseEnter(e: MouseEvent<HTMLAnchorElement>) {
    triggerPrefetch();
    onMouseEnter?.(e);
  }

  function handleFocus(e: FocusEvent<HTMLAnchorElement>) {
    triggerPrefetch();
    onFocus?.(e);
  }

  function handleTouchStart(e: TouchEvent<HTMLAnchorElement>) {
    triggerPrefetch();
    onTouchStart?.(e);
  }

  if (internal) {
    return (
      <RouterLink
        ref={ref}
        to={href}
        onMouseEnter={handleMouseEnter}
        onFocus={handleFocus}
        onTouchStart={handleTouchStart}
        {...rest}
      />
    );
  }
  return (
    <a
      ref={ref}
      href={href}
      onMouseEnter={handleMouseEnter}
      onFocus={handleFocus}
      onTouchStart={handleTouchStart}
      {...rest}
    />
  );
});
export default Link;

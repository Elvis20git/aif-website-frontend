import { forwardRef, type AnchorHTMLAttributes } from "react";
import { Link as RouterLink } from "react-router-dom";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean };

/** Drop-in for the old next/link: internal paths use client-side routing, everything else is a normal link. */
const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ href, prefetch: _p, ...rest }, ref) {
  const internal = href.startsWith("/") && !href.startsWith("//") && !/^\/(files|media|admin|api)\//.test(href);
  if (internal) return <RouterLink ref={ref} to={href} {...rest} />;
  return <a ref={ref} href={href} {...rest} />;
});
export default Link;

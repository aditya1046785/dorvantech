"use client";

import Link, { useLinkStatus } from "next/link";
import { useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";

function NavigationProgress() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  // Keep feedback visible when a mobile menu closes or a card clips its children.
  return createPortal(
    <span className="navigation-progress" role="status">
      <span className="sr-only">Loading page…</span>
    </span>,
    document.body,
  );
}

// Keep Next's prefetching, modifier clicks, hash links, and history behavior.
export default function NavigationLink({
  children,
  prefetch,
  onMouseEnter,
  onFocus,
  ...props
}: ComponentProps<typeof Link>) {
  const [intent, setIntent] = useState(false);
  return (
    <Link
      {...props}
      // Prefetch the shell normally; fetch the full destination on user intent.
      // This avoids querying every private screen just because its link is visible.
      prefetch={prefetch ?? (intent ? true : undefined)}
      onMouseEnter={(event) => {
        onMouseEnter?.(event);
        setIntent(true);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        setIntent(true);
      }}
    >
      {children}
      <NavigationProgress />
    </Link>
  );
}

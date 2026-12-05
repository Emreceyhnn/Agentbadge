'use client';

import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { track } from '@vercel/analytics';

interface TrackedLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  event: string;
  children: ReactNode;
}

/** Anchor that records a Vercel Analytics custom event when clicked. */
export default function TrackedLink({ event, onClick, children, ...rest }: TrackedLinkProps) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        track(event);
        onClick?.(e);
      }}
    >
      {children}
    </a>
  );
}

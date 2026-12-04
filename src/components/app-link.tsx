"use client";

import NextLink, { useLinkStatus } from "next/link";
import { createPortal } from "react-dom";
import type { ComponentProps } from "react";
import { LoadingIndicator } from "./loading-indicator";

function NavigationPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return createPortal(<div className="navigation-loading"><span className="navigation-progress" aria-hidden="true"/><LoadingIndicator message="Memuat halaman..." detail="Menyiapkan cerita berikutnya."/></div>, document.body);
}

export default function AppLink({ children, ...props }: ComponentProps<typeof NextLink>) {
  return <NextLink {...props}>{children}<NavigationPending/></NextLink>;
}

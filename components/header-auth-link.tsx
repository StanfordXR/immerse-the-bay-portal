"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

/**
 * Landing-header account button. The landing page doesn't load a session, so
 * the browser uses the auth-hint cookie to show returning visitors "Dashboard".
 * A signed-out visitor who clicks "Dashboard" lands on the sign-in page.
 */
const subscribeNoop = () => () => {};
const getServerSnapshot = () => false;
const hasAuthHint = () => document.cookie.includes("itb_auth_hint=");

export function HeaderAuthLink() {
  const returning = useSyncExternalStore(
    subscribeNoop,
    hasAuthHint,
    getServerSnapshot,
  );

  return (
    <Link
      href={returning ? "/dashboard" : "/sign-in"}
      prefetch={false}
      className="btn-ghost !py-2 text-[15px]"
    >
      {returning ? "Dashboard" : "Sign in"}
    </Link>
  );
}

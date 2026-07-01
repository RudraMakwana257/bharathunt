"use client";

import posthog from "posthog-js";

export function useAnalytics() {
  function capture(event: string, properties?: Record<string, unknown>) {
    if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return;
    posthog.capture(event, properties);
  }

  return { capture };
}

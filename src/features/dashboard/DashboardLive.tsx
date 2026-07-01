"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function DashboardLive({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    const refresh = () => router.refresh();
    const events = ["product:feedback", "product:comment", "product:upvote"];
    for (const event of events) {
      window.addEventListener(event, refresh);
    }
    return () => {
      for (const event of events) {
        window.removeEventListener(event, refresh);
      }
    };
  }, [router]);

  return <>{children}</>;
}

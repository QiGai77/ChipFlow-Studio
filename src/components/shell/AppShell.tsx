"use client";

import { AppHeader } from "./AppHeader";
import { Backdrop } from "./Backdrop";

/** Generic page frame for secondary pages (e.g. the skill market): light gradient backdrop + glass header. */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Backdrop variant="veil" veil={0.62} />
      <div className="relative z-[1] mx-auto max-w-[1160px] px-5 pt-4 pb-12 text-foreground">
        <AppHeader variant="bar" mobile="wrap" />
        <main>{children}</main>
      </div>
    </>
  );
}

"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { LuStar } from "react-icons/lu";
import { cn } from "@/lib/utils";

/** Page content with the floating Ask Astra button and the panel it opens. */
export function AstraLauncher({
  shownOn,
  panel,
  children,
}: {
  shownOn: (pathname: string) => boolean;
  panel: (onClose: () => void) => React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState(pathname);
  if (path !== pathname) {
    setPath(pathname);
    if (!shownOn(pathname)) setOpen(false);
  }
  const showLauncher = shownOn(pathname);
  const visible = open && showLauncher;

  return (
    <>
      <div className={cn(visible && "min-[1440px]:pr-[400px]")}>{children}</div>
      {showLauncher && !visible && (
        <button
          type="button"
          data-astra-launcher
          onClick={() => setOpen(true)}
          className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-4 z-30 flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground shadow-lg lg:bottom-6"
        >
          <LuStar className="h-4 w-4" aria-hidden />
          Ask Astra
        </button>
      )}
      {visible && panel(() => setOpen(false))}
    </>
  );
}

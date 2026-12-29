"use client";

import dynamic from "next/dynamic";
import { AstraLauncher } from "@/components/astra/astra-launcher";
import { adminAstraLauncherVisible } from "@/lib/admin-astra/launcher";

const AdminAstraPanel = dynamic(() => import("./admin-astra-panel"), { ssr: false });

export function AdminAstraShell({
  isOwner,
  children,
}: {
  isOwner: boolean;
  children: React.ReactNode;
}) {
  return (
    <AstraLauncher
      shownOn={adminAstraLauncherVisible}
      panel={(onClose) => <AdminAstraPanel isOwner={isOwner} onClose={onClose} />}
    >
      {children}
    </AstraLauncher>
  );
}

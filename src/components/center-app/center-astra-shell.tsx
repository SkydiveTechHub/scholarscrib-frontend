"use client";

import dynamic from "next/dynamic";
import { AstraLauncher } from "@/components/astra/astra-launcher";
import { useActiveCenter } from "@/hooks/use-active-center";
import { centerAstraLauncherVisible } from "@/lib/center-astra/launcher";
import { isCenterOwnerRole } from "@/lib/center-subjects";

const CenterAstraDock = dynamic(() => import("./center-astra-dock"), { ssr: false });

/** Ask Astra on every console page, once there is a center to ask about. */
export function CenterAstraShell({ children }: { children: React.ReactNode }) {
  const { center } = useActiveCenter();
  return (
    <AstraLauncher
      shownOn={(pathname) => center != null && centerAstraLauncherVisible(pathname)}
      panel={(onClose) =>
        center && (
          <CenterAstraDock
            centerId={center.id}
            canTopUp={isCenterOwnerRole(center.staffRole)}
            onClose={onClose}
          />
        )
      }
    >
      {children}
    </AstraLauncher>
  );
}

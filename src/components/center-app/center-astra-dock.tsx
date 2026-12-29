"use client";

import { AstraDock } from "@/components/astra/astra-dock";
import { CenterAstraApp } from "@/components/center-app/center-astra-app";

/** Default export so the console shell can load it on first open. */
export default function CenterAstraDock({
  centerId,
  canTopUp,
  onClose,
}: {
  centerId: string;
  canTopUp: boolean;
  onClose: () => void;
}) {
  return (
    <AstraDock onClose={onClose}>
      <CenterAstraApp centerId={centerId} canTopUp={canTopUp} fill onClose={onClose} />
    </AstraDock>
  );
}

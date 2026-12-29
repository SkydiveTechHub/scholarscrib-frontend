"use client";

import { AdminAstraApp } from "@/components/admin/astra/admin-astra-app";
import { AstraDock } from "@/components/astra/astra-dock";

/** Default export so the console shell can load it on first open. */
export default function AdminAstraPanel({
  isOwner,
  onClose,
}: {
  isOwner: boolean;
  onClose: () => void;
}) {
  return (
    <AstraDock onClose={onClose}>
      <AdminAstraApp isOwner={isOwner} fill onClose={onClose} />
    </AstraDock>
  );
}

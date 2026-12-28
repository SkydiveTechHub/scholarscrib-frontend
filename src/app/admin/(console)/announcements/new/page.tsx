import Link from "next/link";
import { requireAdminPage } from "@/lib/admin-session";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBanner } from "@/components/admin/status-banner";
import { isPushEnabled } from "@/lib/features";
import { AnnouncementComposer } from "@/components/admin/announcement-composer";

export const dynamic = "force-dynamic";

export default async function NewAnnouncementPage() {
  await requireAdminPage();

  const pushConfigured = isPushEnabled();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/announcements"
          className="text-sm font-semibold text-primary hover:underline"
        >
          ← All announcements
        </Link>
      </div>
      <PageHeader
        title="Create announcement"
        description="Send a notification to students' devices. Everyone in the audience also sees it as a banner on their dashboard."
        className="mb-0 md:mb-0"
      />
      {!pushConfigured && (
        <StatusBanner
          tone="info"
          title="Push is not configured"
          message="Set the VAPID keys and CRON_SECRET (docs/push-notifications-ops.md). Announcements will still show as dashboard banners."
        />
      )}
      <AnnouncementComposer pushConfigured={pushConfigured} />
    </div>
  );
}

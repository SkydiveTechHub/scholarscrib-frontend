import Link from "next/link";
import { requireAdminPage } from "@/lib/admin-session";
import { PageHeader } from "@/components/ui/page-header";
import { buttonClass } from "@/components/ui/button";
import { StatusBanner } from "@/components/admin/status-banner";
import { listAnnouncements } from "@/lib/announcement-data";
import { isPushEnabled } from "@/lib/features";
import { AnnouncementList } from "@/components/admin/announcement-list";

export const dynamic = "force-dynamic";

export default async function AdminAnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string }>;
}) {
  // The layout's check does not re-run on client-side navigation.
  await requireAdminPage();

  const pushConfigured = isPushEnabled();
  const rows = await listAnnouncements();
  const { sent } = await searchParams;
  // Set by the create flow when it returns here: the number of devices queued.
  const justSent = sent !== undefined && /^\d+$/.test(sent) ? Number(sent) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Announcements"
        description="Every announcement sent to students, with who it reached and how delivery went. Each one also shows as a banner on its audience's dashboard."
        action={
          <Link href="/admin/announcements/new" className={buttonClass("primary", "md")}>
            Create announcement
          </Link>
        }
        className="mb-0 md:mb-0"
      />
      {justSent !== null && (
        <StatusBanner
          tone="success"
          title={
            pushConfigured
              ? `Announcement queued for ${justSent} devices. Sending has started.`
              : "Announcement saved. It will show as a dashboard banner; push is not configured, so no notifications were sent."
          }
        />
      )}
      {!pushConfigured && (
        <StatusBanner
          tone="info"
          title="Push is not configured"
          message="Set the VAPID keys and CRON_SECRET (docs/push-notifications-ops.md). Announcements will still show as dashboard banners."
        />
      )}
      <AnnouncementList rows={rows} />
    </div>
  );
}

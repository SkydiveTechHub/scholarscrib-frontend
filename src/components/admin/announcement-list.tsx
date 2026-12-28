"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonClass } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { StatusBanner } from "@/components/admin/status-banner";
import { describeAudience, parseStoredAudience } from "@/lib/push-audience";
import { useCancelAnnouncement } from "@/hooks/api/use-admin-announcements";
import { cn } from "@/lib/utils";
import type { AdminAnnouncementRow } from "@/lib/announcement-data";

const STATUS_LABEL: Record<string, string> = {
  QUEUED: "Queued",
  SENDING: "Sending",
  SENT: "Sent",
  CANCELLED: "Cancelled",
};

const STATUS_TONE: Record<string, string> = {
  QUEUED: "bg-tone-amber-soft text-tone-amber-ink border-tone-amber-line",
  SENDING: "bg-tone-amber-soft text-tone-amber-ink border-tone-amber-line",
  SENT: "bg-tone-green-soft text-tone-green-ink border-tone-green-line",
  CANCELLED: "bg-secondary text-muted border-border",
};

function inFlight(row: AdminAnnouncementRow) {
  return row.status === "QUEUED" || row.status === "SENDING";
}

function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold",
        STATUS_TONE[status] ?? STATUS_TONE.CANCELLED,
      )}
    >
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

function deliverySummary(row: AdminAnnouncementRow) {
  return inFlight(row)
    ? `${row.recipientCount - row.pendingCount} / ${row.recipientCount} devices`
    : `${row.sentCount} sent · ${row.failedCount} failed · ${row.recipientCount} devices`;
}

export function AnnouncementList({ rows }: { rows: AdminAnnouncementRow[] }) {
  const router = useRouter();
  const [cancelling, setCancelling] = useState<AdminAnnouncementRow | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelAnnouncement = useCancelAnnouncement();

  async function cancel() {
    if (!cancelling) return;
    setBusy(true);
    setError(null);
    try {
      await cancelAnnouncement.mutateAsync(cancelling.id);
      setCancelling(null);
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not cancel the announcement",
      );
    } finally {
      setBusy(false);
    }
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border-strong p-8 text-center">
        <p className="font-semibold text-foreground">No announcements yet</p>
        <p className="mt-1 text-sm text-muted">
          Announcements you send will be listed here with their delivery results.
        </p>
        <Link
          href="/admin/announcements/new"
          className={buttonClass("primary", "md", "mt-4")}
        >
          Create announcement
        </Link>
      </div>
    );
  }

  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-foreground">
          All announcements{" "}
          <span className="font-normal text-muted">({rows.length})</span>
        </h2>
        <Button variant="ghost" size="sm" onClick={() => router.refresh()}>
          Refresh
        </Button>
      </div>
      {error && <StatusBanner tone="error" title={error} className="mt-3" />}
      <div className="mt-3 overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[40rem] text-sm">
          <thead className="bg-secondary text-left text-xs text-muted">
            <tr>
              <th className="px-3 py-2">Announcement</th>
              <th className="px-3 py-2">Audience</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Delivered</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const audience = parseStoredAudience(row.audience);
              const audienceLabel = audience ? describeAudience(audience) : "All students";
              const open = expanded === row.id;
              const detailsId = `announcement-${row.id}`;
              const done = row.recipientCount - row.pendingCount;
              return (
                <Fragment key={row.id}>
                  <tr className="border-t border-border align-top">
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={detailsId}
                        onClick={() => setExpanded(open ? null : row.id)}
                        className="text-left font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                      >
                        {row.title}
                      </button>
                      <p className="text-xs text-muted">{row.createdAtLabel ?? "—"}</p>
                    </td>
                    <td className="px-3 py-2">{audienceLabel}</td>
                    <td className="px-3 py-2">
                      <StatusPill status={row.status} />
                    </td>
                    <td className="px-3 py-2">{deliverySummary(row)}</td>
                    <td className="px-3 py-2 text-right">
                      <div className="flex justify-end gap-2">
                        {inFlight(row) && (
                          <Button variant="outline" size="sm" onClick={() => setCancelling(row)}>
                            Cancel
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-expanded={open}
                          aria-controls={detailsId}
                          onClick={() => setExpanded(open ? null : row.id)}
                        >
                          {open ? "Hide" : "Details"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                  {open && (
                    <tr id={detailsId} className="bg-secondary/50">
                      <td colSpan={5} className="px-3 py-4">
                        <div className="grid gap-5 md:grid-cols-2">
                          <div className="min-w-0 space-y-3">
                            <div>
                              <p className="text-xs font-semibold text-muted">Message</p>
                              <p className="mt-1 whitespace-pre-wrap break-words text-foreground">
                                {row.body || "—"}
                              </p>
                            </div>
                            {row.url && (
                              <div>
                                <p className="text-xs font-semibold text-muted">Link</p>
                                <p className="mt-1 break-all text-foreground">{row.url}</p>
                              </div>
                            )}
                          </div>
                          <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                            <Detail label="Audience" value={audienceLabel} />
                            <Detail label="Status" value={STATUS_LABEL[row.status] ?? row.status} />
                            <Detail label="Created" value={row.createdAtLabel} />
                            <Detail label="Banner until" value={row.expiresAtLabel} />
                            {row.completedAtLabel && (
                              <Detail label="Finished sending" value={row.completedAtLabel} />
                            )}
                            {row.createdBy && <Detail label="Sent by" value={row.createdBy} />}
                            <div className="col-span-2">
                              <dt className="text-xs font-semibold text-muted">Delivery</dt>
                              <dd className="mt-1">
                                {row.recipientCount === 0 ? (
                                  <span className="text-muted">
                                    No devices to notify. Shown as a dashboard banner only.
                                  </span>
                                ) : (
                                  <>
                                    <div
                                      className="flex h-2 overflow-hidden rounded-full bg-border"
                                      role="img"
                                      aria-label={`${row.sentCount} sent, ${row.failedCount} failed, ${row.pendingCount} pending`}
                                    >
                                      <div
                                        className="bg-tone-green-ink"
                                        style={{ width: `${(row.sentCount / row.recipientCount) * 100}%` }}
                                      />
                                      <div
                                        className="bg-tone-red-ink"
                                        style={{ width: `${(row.failedCount / row.recipientCount) * 100}%` }}
                                      />
                                    </div>
                                    <p className="mt-1.5 text-xs text-muted">
                                      {row.sentCount} sent · {row.failedCount} failed ·{" "}
                                      {row.pendingCount} pending · {row.recipientCount} devices
                                      {inFlight(row) && ` (${done} processed)`}
                                    </p>
                                  </>
                                )}
                              </dd>
                            </div>
                          </dl>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={cancelling !== null}
        title="Cancel this announcement?"
        description="Devices that have not received it yet won't, and the dashboard banner disappears. Notifications already delivered stay delivered."
        confirmLabel="Cancel announcement"
        busy={busy}
        onConfirm={cancel}
        onCancel={() => setCancelling(null)}
      />
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold text-muted">{label}</dt>
      <dd className="mt-1 break-words text-foreground">{value ?? "—"}</dd>
    </div>
  );
}

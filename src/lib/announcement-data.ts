import { api } from "@/lib/api/server";
import { endpoints } from "@/lib/api/endpoints";
import type { AnnouncementRow, AnnouncementsOut } from "@/lib/api/types";

/**
 * Student-facing announcements, served by the backend, not read from a local
 * database. The admin console's announcement table, push queues and audience
 * previews all live behind `/admin/api/announcements` now.
 */

function asBanner(
  row: Record<string, unknown> | undefined,
): { id: string; title: string; body: string; url: string | null } | null {
  if (!row) return null;
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    body: String(row.body ?? ""),
    url: typeof row.url === "string" && row.url ? row.url : null,
  };
}

/**
 * The newest active announcement this student has not dismissed, or null.
 * `GET /api/announcements` returns undismissed, unexpired announcements
 * filtered to the caller's audience (the token identifies the student).
 */
export async function getBannerAnnouncement(): Promise<
  { id: string; title: string; body: string; url: string | null } | null
> {
  try {
    const { announcements } = await api<AnnouncementsOut>(endpoints.announcements.list);
    return asBanner(announcements[0]);
  } catch (error) {
    // A banner is decoration, not a page requirement: if the announcement
    // read fails, the dashboard renders without one rather than failing.
    console.error("Loading banner announcement failed:", error);
    return null;
  }
}

export type { AnnouncementRow };

/** Admin: a row of the announcement table as the console renders it. */
export type AdminAnnouncementRow = {
  id: string;
  title: string;
  body: string;
  /** Where tapping the notification or banner goes, if set. */
  url: string | null;
  status: string;
  audience?: unknown;
  createdAtLabel: string | null;
  expiresAtLabel: string | null;
  completedAtLabel: string | null;
  recipientCount: number;
  /** Devices still waiting: recipients minus those sent or failed. */
  pendingCount: number;
  sentCount: number;
  failedCount: number;
  /** Not returned by the backend today; shown only when it is. */
  createdBy: string | null;
};

const WHEN = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Lagos",
});

/** A backend ISO timestamp as a Lagos-time label, or null if absent or invalid. */
function whenLabel(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : WHEN.format(date);
}

function asAdminRow(row: Record<string, unknown>): AdminAnnouncementRow {
  const num = (value: unknown): number =>
    typeof value === "number" && Number.isFinite(value) ? value : 0;
  const recipientCount = num(row.recipientCount);
  const sentCount = num(row.sentCount);
  const failedCount = num(row.failedCount);
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    body: String(row.body ?? ""),
    url: typeof row.url === "string" && row.url ? row.url : null,
    status: String(row.status ?? "").toUpperCase(),
    audience: row.audience,
    createdAtLabel: whenLabel(row.createdAt),
    expiresAtLabel: whenLabel(row.expiresAt),
    completedAtLabel: whenLabel(row.completedAt),
    recipientCount,
    pendingCount: Math.max(0, recipientCount - sentCount - failedCount),
    sentCount,
    failedCount,
    createdBy:
      row.createdBy === null || row.createdBy === undefined
        ? null
        : String(row.createdBy),
  };
}

/** Admin: the announcement table, newest first. */
export async function listAnnouncements(): Promise<AdminAnnouncementRow[]> {
  // The backend returns the rows as a bare array. An `{ announcements }`
  // envelope is also accepted, so either shape of the endpoint works.
  const out = await api<
    Record<string, unknown>[] | { announcements?: Record<string, unknown>[] }
  >("/admin/api/announcements", { realm: "admin" });
  const rows = Array.isArray(out) ? out : (out.announcements ?? []);
  return rows.map(asAdminRow);
}
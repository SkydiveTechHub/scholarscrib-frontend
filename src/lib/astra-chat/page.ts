/**
 * What the reader has open, sent with each message. Only a page key and a
 * record id leave the browser: the server looks the record up itself and
 * checks the reader may see it. `label` is for the chip on screen.
 */

export type AstraPageContext = {
  page?: string;
  entity?: { type: string; id: string };
};

export type AstraPage = { context: AstraPageContext; label: string };

export type AstraRecord = { type: string; id: string; label: string };

export type AstraConsole = "admin" | "center" | "student";

/** Keys match the server's own lists. A page that is not here is not sent. */
const PAGES: Record<AstraConsole, Record<string, string>> = {
  admin: {
    home: "Dashboard",
    students: "Students",
    questions: "Questions",
    lessons: "Lessons",
    library: "Library",
    curriculum: "Curriculum",
    terms: "Academic terms",
    announcements: "Announcements",
    audit: "Audit log",
    billing: "Billing",
    calibration: "Calibration",
    centers: "Centers",
    team: "Admin team",
  },
  center: {
    home: "Center dashboard",
    roster: "Roster",
    assignments: "Assignments",
    students: "Students",
    team: "Team",
    settings: "Settings",
    billing: "Billing",
  },
  student: {
    dashboard: "Dashboard",
    classroom: "Classroom",
    practice: "Practice",
    flashcards: "Flashcards",
    library: "Library",
    performance: "Performance",
    "study-plan": "Study plan",
    achievements: "Achievements",
    assigned: "Assigned work",
    recommendations: "Recommendations",
  },
};

const ROOTS: Record<AstraConsole, string> = {
  admin: "/admin",
  center: "/center",
  student: "",
};

export function pageKey(app: AstraConsole, pathname: string): string | null {
  const root = ROOTS[app];
  if (root && pathname !== root && !pathname.startsWith(`${root}/`)) return null;
  const first = pathname.slice(root.length).split("/").filter(Boolean)[0] ?? "home";
  return Object.hasOwn(PAGES[app], first) ? first : null;
}

export function pageFor(
  app: AstraConsole,
  pathname: string,
  record: AstraRecord | null = null,
): AstraPage | null {
  const page = pageKey(app, pathname);
  if (record) {
    return {
      context: { ...(page ? { page } : {}), entity: { type: record.type, id: record.id } },
      label: record.label,
    };
  }
  return page ? { context: { page }, label: PAGES[app][page] } : null;
}

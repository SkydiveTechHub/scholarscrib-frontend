/** What Astra remembers about the student, as `GET /api/tutor/memories` sends it. */
export type TutorMemory = {
  id: string;
  kind: string;
  text: string;
  expiresAt: string;
  lastUsedAt?: string | null;
  createdAt?: string | null;
};

/** The API's limit. */
export const MEMORY_MAX_LENGTH = 300;

const DAY = 24 * 60 * 60 * 1000;
const RENEW_WITHIN_DAYS = 30;

const KIND_LABELS: Record<string, string> = {
  preference: "How you like to learn",
  goal: "Goal",
  fact: "About you",
};

export function memoryKindLabel(kind: string): string {
  return KIND_LABELS[kind] ?? "About you";
}

/** "Kept until 27 June 2027", in Lagos time like the rest of the app. */
export function keptUntil(expiresAt: string): string {
  const date = new Date(expiresAt);
  if (Number.isNaN(date.getTime())) return "";
  return `Kept until ${date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  })}`;
}

/** Keeping it longer is only worth offering once it is close to ending. */
export function endsSoon(expiresAt: string, now: number = Date.now()): boolean {
  const end = new Date(expiresAt).getTime();
  return !Number.isNaN(end) && end - now <= RENEW_WITHIN_DAYS * DAY;
}

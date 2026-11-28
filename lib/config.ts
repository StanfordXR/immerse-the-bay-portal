/** Event configuration, derived from env with sane fallbacks. */

export const EVENT_START = new Date(
  process.env.NEXT_PUBLIC_EVENT_START ?? "2026-11-13",
);
const EVENT_END = Date.parse("2026-11-16T00:00:00-08:00");

export function eventHasEnded(now = Date.now()): boolean {
  return now >= EVENT_END;
}

/** Priority-round deadline — earlier applications land in the first decision wave. */
export function priorityDeadline(): Date | null {
  const raw = process.env.NEXT_PUBLIC_PRIORITY_DEADLINE;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function priorityDeadlineLabel(): string {
  const d = priorityDeadline();
  if (!d) return "TBA";
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    timeZone: "America/Los_Angeles",
  });
}

/**
 * Original public final deadline. Unlike the admin-managed application window,
 * this never moves when organizers reopen intake for a late round.
 */
export function regularDeadline(): Date | null {
  const raw =
    process.env.NEXT_PUBLIC_REGULAR_DEADLINE ??
    process.env.NEXT_PUBLIC_APPLICATIONS_CLOSE ??
    "2026-10-16T23:59:59-07:00";
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function applicationsClose(): Date | null {
  const raw = process.env.NEXT_PUBLIC_APPLICATIONS_CLOSE;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function applicationsAreClosed(): boolean {
  const close = applicationsClose();
  return close !== null && Date.now() > close.getTime();
}

/** True while the priority round is still ahead; deadline copy pivots on it. */
export function priorityRoundOpen(): boolean {
  const cutoff = priorityDeadline();
  return cutoff !== null && Date.now() < cutoff.getTime();
}

export function closeDateLabel(close: Date | null = applicationsClose()): string {
  if (!close) return "TBA";
  return close.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    timeZone: "America/Los_Angeles",
  });
}

function plusOneWeekLabel(date: Date | null): string {
  if (!date) return "TBA";
  const d = new Date(date.getTime() + 7 * 24 * 60 * 60 * 1000);
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    timeZone: "America/Los_Angeles",
  });
}

/** Decisions land one week after each round closes — derived, so an extension moves them automatically. */
export function priorityDecisionsLabel(): string {
  return plusOneWeekLabel(priorityDeadline());
}

export function finalDecisionsLabel(close: Date | null = applicationsClose()): string {
  return plusOneWeekLabel(close);
}

/**
 * Age on the event's first day — the eligibility rule (18+ on day one).
 * Compared as calendar dates, so no timezone can shift a birthday by a day.
 */
export function ageAtEvent(dob: string | null): number | null {
  const parse = (d: string) => d.split("-").map(Number);
  if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;
  const [by, bm, bd] = parse(dob);
  const [ey, em, ed] = parse(process.env.NEXT_PUBLIC_EVENT_START ?? "2026-11-13");
  const beforeBirthday = em < bm || (em === bm && ed < bd);
  return ey - by - (beforeBirthday ? 1 : 0);
}

/**
 * Stanford students are exempt from the 18+ rule. A stanford.edu account or a
 * self-reported Stanford school counts.
 */
export function isStanfordAffiliated(email?: string | null, school?: string | null): boolean {
  return (
    /@stanford\.edu$/i.test(email?.trim() ?? "") ||
    /^stanford(\s+university)?$/i.test(school?.trim() ?? "")
  );
}

/** Under 18 on the event's first day and not exempt as a Stanford student. */
export function blockedByAgeRule(
  dob: string | null,
  who: { email?: string | null; school?: string | null },
): boolean {
  const age = ageAtEvent(dob);
  return age !== null && age < 18 && !isStanfordAffiliated(who.email, who.school);
}

/** One shared deadline for accepted hackers to confirm their spot. */
export const RSVP_DEADLINE = new Date(
  process.env.NEXT_PUBLIC_RSVP_DEADLINE ?? "2026-10-28T06:59:00.000Z",
);

export function rsvpDeadlineLabel(): string {
  return RSVP_DEADLINE.toLocaleString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Los_Angeles",
    timeZoneName: "short",
  });
}

import { COUPLE, EVENTS, type EventId } from "@/app/config/invites";

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/**
 * Generates an RFC 5545 .ics calendar file containing VEVENTs for the
 * given invite's events in Asia/Kolkata time.
 */
export function buildInviteIcs(eventIds: EventId[]): string {
  const nowStamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ruchi & Ritwik Wedding//Invite//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(`${COUPLE.displayTitle} — Wedding Celebrations`)}`,
    "X-WR-TIMEZONE:Asia/Kolkata",
  ];

  for (const id of eventIds) {
    const ev = EVENTS[id];
    const descriptionParts = [
      `${COUPLE.bride} & ${COUPLE.groom}`,
      ev.dateLabel,
      ev.subNote,
      `Dress code: ${ev.dressCode}`,
      `Venue: ${ev.venueName}`,
      `Map: ${ev.mapUrl}`,
    ].filter(Boolean);

    lines.push(
      "BEGIN:VEVENT",
      `UID:ruchi-ritwik-${ev.id}@wedding-invite`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;TZID=Asia/Kolkata:${ev.startLocal}`,
      `DTEND;TZID=Asia/Kolkata:${ev.endLocal}`,
      `SUMMARY:${escapeIcsText(`${COUPLE.displayTitle} — ${ev.title}`)}`,
      `LOCATION:${escapeIcsText(ev.address)}`,
      `DESCRIPTION:${escapeIcsText(descriptionParts.join("\n"))}`,
      `URL:${ev.mapUrl}`,
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadInviteIcs(eventIds: EventId[], filename: string): void {
  const icsContent = buildInviteIcs(eventIds);
  const blob = new Blob([icsContent], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

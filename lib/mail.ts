import "server-only";

/** MIME + .ics builders for the booking emails (no dependencies). */

function encodeSubject(subject: string) {
  return `=?UTF-8?B?${Buffer.from(subject).toString("base64")}?=`;
}

export function buildMime(opts: {
  to: string;
  subject: string;
  html: string;
  ics?: { filename: string; content: string };
}): string {
  const boundary = `b_${Math.random().toString(36).slice(2)}`;
  const lines = [
    `To: ${opts.to}`,
    `Subject: ${encodeSubject(opts.subject)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(opts.html).toString("base64"),
  ];
  if (opts.ics) {
    lines.push(
      `--${boundary}`,
      `Content-Type: text/calendar; method=REQUEST; charset="UTF-8"; name="${opts.ics.filename}"`,
      `Content-Disposition: attachment; filename="${opts.ics.filename}"`,
      "Content-Transfer-Encoding: base64",
      "",
      Buffer.from(opts.ics.content).toString("base64"),
    );
  }
  lines.push(`--${boundary}--`, "");
  return lines.join("\r\n");
}

function icsDate(iso: string) {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function buildIcs(opts: {
  uid: string;
  startIso: string;
  endIso: string;
  summary: string;
  description: string;
  location?: string;
}): string {
  const esc = (s: string) =>
    s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Nabils Cafe//Booking//EN",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:${opts.uid}`,
    `DTSTAMP:${icsDate(new Date().toISOString())}`,
    `DTSTART:${icsDate(opts.startIso)}`,
    `DTEND:${icsDate(opts.endIso)}`,
    `SUMMARY:${esc(opts.summary)}`,
    `DESCRIPTION:${esc(opts.description)}`,
    ...(opts.location ? [`LOCATION:${esc(opts.location)}`] : []),
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

/** Shared warm café-styled email shell. */
export function emailShell(title: string, bodyHtml: string) {
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#fff8f0;font-family:Segoe UI,Arial,sans-serif;color:#2b1b12">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #ecd6b8;border-radius:16px;padding:28px">
    <h2 style="margin:0 0 12px;color:#6d4626">☕ ${title}</h2>
    ${bodyHtml}
    <p style="margin-top:24px;font-size:12px;color:#ad7a45">Nabil's Café — Tauheed Ahmed Nabil · Copenhagen</p>
  </div></body></html>`;
}

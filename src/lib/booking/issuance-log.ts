/**
 * Journal of booking data issuance (R-1113): one line per request — when, who,
 * what, issued or refused. Goes to stdout, i.e. the service journal (journald
 * adds the timestamp too).
 *
 * The booking id works as the access key to the booking, so only its first
 * eight characters are written.
 */
export function logBookingIssuance(what: string, id: string, ip: string, outcome: "отдано" | "отказ") {
  console.log(
    `${new Date().toISOString()} выдача брони: ${what} · ${id.slice(0, 8)} · по ссылке, от ${ip} · ${outcome}`,
  );
}

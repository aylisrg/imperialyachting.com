/**
 * Journal of data issuance (R-1113): one line per request — when, who, what,
 * issued or refused. Goes to stdout, i.e. the service journal (journald adds the
 * timestamp too). Never pass response bodies, keys, tokens or personal data.
 */
type Outcome = "отдано" | "отказ";

/** Request values must not add lines or fields to the journal. */
function clean(value: string): string {
  return value.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029·]+/g, " ").slice(0, 120);
}

export function logIssuance(kind: string, what: string[], who: string, outcome: Outcome) {
  console.log(
    `${new Date().toISOString()} выдача ${kind}: ${[...what, who].map(clean).join(" · ")} · ${outcome}`,
  );
}

/**
 * The booking id works as the access key to the booking, so only its first
 * eight characters are written.
 */
export function logBookingIssuance(what: string, id: string, ip: string, outcome: Outcome) {
  logIssuance("брони", [what, id.slice(0, 8)], `по ссылке, от ${ip}`, outcome);
}

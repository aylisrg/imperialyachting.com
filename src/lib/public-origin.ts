import { SITE_CONFIG } from "@/lib/constants";

const PUBLIC_HOSTS = new Set([
  new URL(SITE_CONFIG.url).host,
  "new.imperialyachting.com",
  "iy-new.sazanoff.ru",
]);

/** Origin for links handed to visitors. In production the site sits behind a
 * reverse proxy, so the request URL carries the internal address. Only our own
 * host names are taken from the headers: anything else gets the public site.
 */
export function publicOrigin(request: Request): string {
  if (process.env.NODE_ENV !== "production") return new URL(request.url).origin;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  return PUBLIC_HOSTS.has(host) ? `https://${host}` : SITE_CONFIG.url;
}

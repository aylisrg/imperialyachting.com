import { SITE_CONFIG } from "@/lib/constants";

/** Origin for links handed to visitors. In production the site sits behind a
 * reverse proxy, so the request URL carries the internal address.
 */
export function publicOrigin(request: Request): string {
  return process.env.NODE_ENV === "production" ? SITE_CONFIG.url : new URL(request.url).origin;
}

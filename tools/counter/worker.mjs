/* Daily human visitors of nerdhub.tech, counted in Workers Analytics Engine. shared/analytics.js posts the page's path to
 * /here once per load, only for a page that is in view and only where analytics is on.
 *
 * Neither the IP address nor the browser's user agent is stored. A row holds a one-way code of (IP, user agent, day, secret),
 * so one browser on one network counts once a day and cannot be followed into the next. Days are India's (UTC+5:30).
 *
 * Row: index1 = code; blob1 = day, blob2 = path, blob3 = country, blob4 = device, blob5 = subject. Queries: queries.sql. */
const SITE = "https://nerdhub.tech";
/* crawlers, link previews and scripted posts. A script that lies about its browser and origin still gets through. */
const BOT = /(?<!cu)bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp\/|curl|wget|python|axios|okhttp|go-http/i;
const done = (status = 204, headers) => new Response(null, { status, headers });

export function device(ua) {
  return /iPad|Tablet|Android(?!.*Mobi)/i.test(ua) ? "tablet" : /Mobi|iPhone|Android/i.test(ua) ? "mobile" : "desktop";
}
export const dayOf = now => new Date(now + 330 * 60 * 1000).toISOString().slice(0, 10);

export default {
  async fetch(request, env) {
    if (request.method !== "POST") return done(405, { Allow: "POST" });
    const ua = request.headers.get("user-agent") || "", ip = request.headers.get("cf-connecting-ip");
    if (request.headers.get("origin") !== SITE || !ip || !ua || BOT.test(ua)) return done();
    const size = Number(request.headers.get("content-length"));
    if (!size || size > 200) return done();
    if (!env.DAILY_SALT_SECRET || !env.HUMANS) return done(503);   /* never an unsalted code */
    const asked = await request.text();
    const path = /^\/[A-Za-z0-9/._-]{0,99}$/.test(asked) ? asked : "/other";
    const day = dayOf(Date.now());
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode([ip, ua, day, env.DAILY_SALT_SECRET].join("\n")));
    const code = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
    const first = path.split("/")[1];
    env.HUMANS.writeDataPoint({
      indexes: [code],
      blobs: [day, path, request.cf?.country || "??", device(ua), !first || first === "index.html" ? "home" : first],
      doubles: [1]
    });
    return done();
  }
};

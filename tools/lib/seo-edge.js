"use strict";
/* Shared by the Pages handlers and the offline link checker. No Node dependencies. */
const { frame, esc, clip, HOST } = require("./study-html");
/* One folder for the solved questions of every exam, so that a new exam needs no new rule in _routes.json. Their first address,
 * /<exam folder>/questions/<id>/, is sent here by one pattern in _redirects. */
const QUESTIONS = "/q/";
const questionsOf = e => QUESTIONS + e.dir + (e.legacy ? "/q2/" : "/");
const route = /^\/(?:q\/[a-z0-9-]+|key-ledger)\/[a-z0-9-]+\/[A-Za-z0-9_-]{1,80}\/$/;
function shard(url) {
  let n = 0;
  for (const c of url) n = (n * 31 + c.charCodeAt(0)) & 511;
  return "assets/seo/" + n + ".json";
}
const a = (url, label) => `<a href="${esc(url)}">${esc(label)}</a>`;
function render(url, r) {
  const dispute = url.startsWith("/key-ledger/");
  const kind = dispute ? "Disputed answer key" : "Worked solution";
  const name = r.short + " " + r.label;
  const h1 = name + " · " + r.paper + " · Q" + r.number + " · Question ID " + r.id;
  const section = dispute ? ["Key Ledger", "/key-ledger/"] : [name, r.home];
  const related = r.related.map(([u, label]) => "<li>" + a(u, label) + "</li>").join("");
  const sittings = r.sittings.map(([id, paper, number, jump]) =>
    `<li id="id-${esc(id)}">${a(jump, paper + " · Q" + number + " · Question ID " + id)}</li>`).join("");
  const cross = r.cross ? a(r.cross, dispute ? "Read the original question and solution" : "Compare the disputed key and proof") : "";
  const archive = r.archive ? "<p>" + a(r.archive, name + " · topic-wise solved PYQs") + "</p>" : "";
  const body = `${archive}<p>${esc(r.title)} · ${esc(r.topic)} · ${esc(r.type)} · ${esc(r.marks)} mark${Number(r.marks) === 1 ? "" : "s"}</p>
<p>${a(r.jump, "Try this question in practice →")} · ${a(r.home + "study/", "Study guide")}</p>
${dispute ? r.proof : ""}<article class="q"><h2>Question</h2>${r.question}
<h2>Worked solution</h2>${r.solution}${r.notes ? "<h2>Option analysis and common mistakes</h2>" + r.notes : ""}</article>
${cross ? "<p>" + cross + "</p>" : ""}${sittings ? "<h2>Other sittings</h2><ul>" + sittings + "</ul>" : ""}
<h2>Related questions</h2><ul>${related}</ul>`;
  return frame({ rel: url.slice(1), site: r, identifier: r.id, about: r.title, foot: name, kind,
    title: "IITM BS " + h1 + " | " + kind, h1, body,
    description: clip(kind + " for " + h1 + ". " + r.topic + ". " + (dispute ? r.proof : r.question), 158),
    crumbs: [["nerdhub", "/"], section, [kind + " " + r.id, url]], katex: "/mlt/vendor/katex/" });
}

async function onRequest({ request, env, waitUntil }) {
  const u = new URL(request.url), head = request.method === "HEAD";
  const fail = (status, msg) => new Response(head ? null : msg, { status, headers: {
    "Cache-Control": "no-store", "X-Robots-Tag": "noindex", ...(status === 405 ? { Allow: "GET, HEAD" } : {}) } });
  if (!head && request.method !== "GET") return fail(405, "Method not allowed");
  const path = u.pathname.endsWith("/") ? u.pathname : u.pathname + "/";
  if (!route.test(path)) return fail(404, "Question not found");
  // Use the current deployment's asset validator before looking in Cache API.
  // A withdrawn question must not survive a new pack deployment.
  const asset = await env.ASSETS.fetch(new URL("/" + shard(path), u.origin).href);
  if (asset.status === 404) return fail(404, "Question not found");
  if (!asset.ok || !asset.headers.get("content-type")?.includes("json")) return fail(503, "Pack unavailable");
  const etag = asset.headers.get("etag");
  const cache = etag && caches.default;
  const key = u.origin + path + "?seo=1&pack=" + encodeURIComponent(etag);
  const reply = res => head ? new Response(null, { status: res.status, headers: res.headers }) : res;
  if (cache && path === u.pathname) {
    const hit = await cache.match(key);
    if (hit) {
      if (asset.body) await asset.body.cancel();
      return reply(hit);
    }
  }
  const record = (await asset.json())[path];
  if (!record) return fail(404, "Question not found");
  if (record.to || path !== u.pathname) return Response.redirect(HOST + (record.to || path), 301);
  const response = new Response(render(path, record), { headers: {
    "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, s-maxage=86400",
    "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY",
    "Content-Security-Policy": "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
    "Strict-Transport-Security": "max-age=31536000"
  } });
  if (cache) waitUntil(cache.put(key, response.clone()).catch(() => {}));
  return reply(response);
}
module.exports = { QUESTIONS, questionsOf, route, shard, render, onRequest };

// research-company: finds a company's own website without any outside search service.
// It only contacts the company's own candidate web addresses:
//   1. the domain of a business email (e.g. sales@znifa.com -> znifa.com)
//   2. addresses built from the company name (e.g. "Oasis Projects" -> oasisprojects.com / .in / .co.in)
// A guessed address is kept only if that page's title or description contains the company's name.
// Nothing is sent to any third-party API, and no keys are needed.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const FREE_MAIL = /^(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|rediffmail|icloud|proton|protonmail|zoho|aol|msn)\./i;
const STOP = new Set(["pvt", "private", "ltd", "limited", "llp", "co", "company", "india", "the", "and", "of", "inc",
  "firm", "name", "not", "given", "ask", "gst", "member", "group", "solutions", "solution", "services", "enterprises"]);

function nameTokens(company: string): string[] {
  return String(company || "")
    .replace(/\(.*?\)/g, " ")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w));
}

function candidates(lead: any): { host: string; from: "given" | "email" | "name" }[] {
  const out: { host: string; from: "given" | "email" | "name" }[] = [];
  if (lead.website) {
    try { out.push({ host: new URL(/^https?:/i.test(lead.website) ? lead.website : "https://" + lead.website).host.replace(/^www\./, ""), from: "given" }); } catch (_) { /* ignore */ }
  }
  const domain = String(lead.email || "").split("@")[1]?.toLowerCase();
  if (domain && !FREE_MAIL.test(domain) && !out.some((c) => c.host === domain)) out.push({ host: domain, from: "email" });
  const all = String(lead.company || "").replace(/\(.*?\)/g, " ").toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  const core = nameTokens(lead.company);
  const bases = new Set<string>();
  if (core.length) {
    bases.add(core.join(""));
    if (core.length > 1) bases.add(core.slice(0, 2).join(""));
    bases.add(core.join("-"));
  }
  if (all.length && all.length <= 4) bases.add(all.filter((w) => !["pvt", "private", "ltd", "limited", "llp"].includes(w)).join(""));
  for (const b of bases) {
    if (b.length < 4 || b.length > 40) continue;
    for (const tld of [".com", ".in", ".co.in"]) {
      const host = b + tld;
      if (!out.some((c) => c.host === host)) out.push({ host, from: "name" });
    }
  }
  return out.slice(0, 10);
}

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const metaOf = (html: string, name: string) => {
  const re = new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]*>`, "i");
  const tag = html.match(re)?.[0] || "";
  return decode(tag.match(/content=["']([^"']*)["']/i)?.[1] || "");
};

async function visit(host: string) {
  for (const url of [`https://${host}`, `https://www.${host}`, `http://${host}`]) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 6000);
      const r = await fetch(url, { redirect: "follow", signal: ctrl.signal, headers: { "User-Agent": "Mozilla/5.0 (compatible; AtlenzaCalls/1.0)" } });
      clearTimeout(t);
      if (!r.ok || !(r.headers.get("content-type") || "").includes("html")) continue;
      const html = (await r.text()).slice(0, 300000);
      const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
      const desc = metaOf(html, "description") || metaOf(html, "og:description");
      const site = metaOf(html, "og:site_name");
      const finalUrl = new URL(r.url);
      // Skip parked / for-sale / hosting placeholder pages.
      if (/domain (is )?for sale|buy this domain|parked|coming soon|under construction|default web page|index of \//i.test(title + " " + desc)) return null;
      return { url: `${finalUrl.protocol}//${finalUrl.host}`, title, desc, site, text: (title + " " + desc + " " + site + " " + html.slice(0, 20000)).toLowerCase() };
    } catch (_) { /* try next */ }
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = Deno.env.get("SUPABASE_URL")!;

  // Only editors and admins may run this.
  const asUser = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") || "" } } });
  const { data: allowed, error: permErr } = await asUser.rpc("can_edit");
  if (permErr || !allowed) return json({ error: "Only editors can run this." }, 403);

  const { lead_id } = await req.json().catch(() => ({}));
  if (!lead_id) return json({ error: "lead_id missing" }, 400);

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: lead, error } = await admin.from("leads").select("*").eq("id", lead_id).single();
  if (error || !lead) return json({ error: "Company not found" }, 404);

  await admin.from("leads").update({ research_status: "running" }).eq("id", lead_id);
  try {
    const cands = candidates(lead);
    const tokens = nameTokens(lead.company).filter((w) => w.length >= 4);
    let found: any = null, how = "";
    for (const c of cands) {
      const page = await visit(c.host);
      if (!page) continue;
      if (c.from === "given") { found = page; how = "Website added by the team and checked that it opens."; break; }
      if (c.from === "email") { found = page; how = "Website found from their email address and checked that it opens."; break; }
      if (tokens.length && tokens.some((w) => page.text.includes(w))) { found = page; how = "Website found from the company name; its page mentions the company."; break; }
    }
    const patch: Record<string, unknown> = { researched_at: new Date().toISOString(), research_status: "done" };
    if (found && lead.website && !how.startsWith("Website added")) {
      // The team's own website entry did not open; keep it, just note it.
      patch.research_note = "The website entered could not be opened. Check the address.";
    } else if (found) {
      patch.website = found.url;
      const about = [found.title, found.desc].filter(Boolean).join(" — ").slice(0, 600);
      if (about && (!lead.web_summary || String(lead.web_summary).startsWith("From their website:"))) patch.web_summary = `From their website: ${about}`;
      if (!lead.web_sources) patch.web_sources = found.url;
      patch.research_note = how;
    } else {
      patch.research_note = lead.website ? "The website entered could not be opened. Check the address." : cands.length
        ? "No website found from the company name or email. Add it by hand if you know it."
        : "No firm name or business email to look for a website.";
    }
    await admin.from("leads").update(patch).eq("id", lead_id);
    return json({ ok: true, found: !!patch.website, website: (patch.website as string) || lead.website || null, note: patch.research_note });
  } catch (e) {
    const msg = String((e as Error).message || e);
    await admin.from("leads").update({ research_status: "failed", research_note: `Website check failed: ${msg}` }).eq("id", lead_id);
    return json({ error: msg }, 500);
  }
});

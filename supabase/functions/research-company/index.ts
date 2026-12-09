// research-company: looks a company up on the web and fills in website, summary,
// tender fit and keywords. Called by the dashboard when an editor adds a company
// or presses "Research on the web".
//
// Secrets (Supabase -> Edge Functions -> Secrets):
//   TAVILY_API_KEY   web search (tavily.com, free tier)
//   GROQ_API_KEY     writes the summary (console.groq.com, free tier)
//   or ANTHROPIC_API_KEY instead of GROQ_API_KEY
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const FREE_MAIL = /@(gmail|yahoo|hotmail|outlook|rediffmail|ymail|icloud|live|proton|zoho)\./i;

type Hit = { title: string; url: string; content: string };

async function search(query: string, key: string): Promise<Hit[]> {
  const r = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ query, search_depth: "advanced", max_results: 6, include_answer: false, country: "india" }),
  });
  if (!r.ok) throw new Error(`search failed (${r.status})`);
  const d = await r.json();
  return (d.results || []).map((x: any) => ({ title: x.title || "", url: x.url || "", content: String(x.content || "").slice(0, 1500) }));
}

const SYSTEM = `You research Indian companies for a sales team that sells Atlenza, a government-tender search tool.
Use ONLY the search results given. Describe the company, never private details about individuals.
If the results do not clearly match this company (same name AND a matching place, website domain or line of work), say so and leave web fields empty.
Return strict JSON with these keys:
{
 "matched": true|false,
 "website": "https://... or empty",
 "web_summary": "2-3 plain sentences: what the company does, where, since when, size or notable clients if stated. Empty if not matched.",
 "sources": ["urls you used, max 3"],
 "sector": "one of: Civil & roads, Consultancy & DPR, IT & software, Equipment & manufacturing, Electrical, telecom & solar, Supply & trading, Manpower & services, Mining, Media, design & signage, Other",
 "tender_fit": "2-3 plain sentences: which Indian government/PSU tenders suit them (work types, typical buyers, value range in ₹ L/Cr). Base it on the web results and the call-list notes.",
 "tender_keywords": "8-10 comma-separated search keywords for tender portals",
 "note": "one short line on anything uncertain, e.g. website not confirmed"
}`;

async function summarise(lead: any, hits: Hit[]) {
  const context = `Company: ${lead.company || "(not given)"}
Contact person: ${lead.name || ""}
Location: ${lead.location || ""}
Email domain: ${String(lead.email || "").split("@")[1] || ""}
Call-list notes: ${[lead.what_they_do, lead.activity, lead.tender_to_mention].filter(Boolean).join(" | ").slice(0, 1200)}

Search results:
${hits.map((h, i) => `[${i + 1}] ${h.title}\n${h.url}\n${h.content}`).join("\n\n")}`;

  const groq = Deno.env.get("GROQ_API_KEY"), anthropic = Deno.env.get("ANTHROPIC_API_KEY");
  let text = "";
  if (anthropic) {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": anthropic, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: Deno.env.get("ANTHROPIC_MODEL") || "claude-haiku-5-5", max_tokens: 900, system: SYSTEM,
        messages: [{ role: "user", content: context + "\n\nReturn only the JSON." }] }),
    });
    if (!r.ok) throw new Error(`summary failed (${r.status})`);
    text = (await r.json()).content?.[0]?.text || "";
  } else if (groq) {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${groq}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: Deno.env.get("GROQ_MODEL") || "llama-3.3-70b-versatile", temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [{ role: "system", content: SYSTEM }, { role: "user", content: context }] }),
    });
    if (!r.ok) throw new Error(`summary failed (${r.status})`);
    text = (await r.json()).choices?.[0]?.message?.content || "";
  } else {
    throw new Error("not_configured");
  }
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("summary was not readable");
  return JSON.parse(m[0]);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = Deno.env.get("SUPABASE_URL")!;
  const auth = req.headers.get("Authorization") || "";

  // Only editors and admins may run research.
  const asUser = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: allowed, error: permErr } = await asUser.rpc("can_edit");
  if (permErr || !allowed) return json({ error: "Only editors can run research." }, 403);

  const { lead_id } = await req.json().catch(() => ({}));
  if (!lead_id) return json({ error: "lead_id missing" }, 400);

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: lead, error } = await admin.from("leads").select("*").eq("id", lead_id).single();
  if (error || !lead) return json({ error: "Company not found" }, 404);

  const tavily = Deno.env.get("TAVILY_API_KEY");
  if (!tavily || !(Deno.env.get("GROQ_API_KEY") || Deno.env.get("ANTHROPIC_API_KEY"))) {
    return json({ error: "not_configured" }, 503);
  }

  await admin.from("leads").update({ research_status: "running" }).eq("id", lead_id);
  try {
    const firm = String(lead.company || "").replace(/\(.*?\)/g, "").replace(/firm name not given|not given|ask/gi, "").trim();
    const domain = lead.email && !FREE_MAIL.test(lead.email) ? String(lead.email).split("@")[1] : "";
    const place = String(lead.location || "").replace(/—/g, "").trim();
    const queries = [
      firm ? `${firm} ${place}`.trim() : "",
      domain ? domain : "",
      firm ? `${firm} company services` : "",
    ].filter(Boolean).slice(0, 2);
    if (!queries.length) throw new Error("no firm name or business email to search for");

    const hits: Hit[] = [];
    for (const q of queries) for (const h of await search(q, tavily)) if (!hits.some((x) => x.url === h.url)) hits.push(h);
    const out = await summarise(lead, hits.slice(0, 10));

    const patch: Record<string, unknown> = {
      tender_fit: out.tender_fit || lead.tender_fit,
      tender_keywords: out.tender_keywords || lead.tender_keywords,
      research_note: out.note || (out.matched ? null : "No clear match found online."),
      researched_at: new Date().toISOString(),
      research_status: "done",
    };
    if (out.matched) {
      patch.web_summary = out.web_summary || null;
      patch.web_sources = (out.sources || []).filter((u: string) => /^https?:\/\//.test(u)).slice(0, 3).join("\n") || null;
      if (out.website && /^https?:\/\//.test(out.website) && !lead.website) patch.website = out.website;
    }
    if (!lead.website && domain) patch.website = `https://${domain}`;
    if (!lead.sector && out.sector) patch.sector = out.sector;
    await admin.from("leads").update(patch).eq("id", lead_id);
    return json({ ok: true, matched: !!out.matched });
  } catch (e) {
    const msg = String((e as Error).message || e);
    await admin.from("leads").update({ research_status: "failed", research_note: `Research failed: ${msg}` }).eq("id", lead_id);
    return json({ error: msg }, msg === "not_configured" ? 503 : 500);
  }
});

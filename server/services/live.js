// Live data: Gemini with Google Search if available, otherwise Google News RSS headlines.
async function gemini(question) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: question }] }], tools: [{ google_search: {} }] }),
    signal: AbortSignal.timeout(30000),
  });
  if (!r.ok) { console.warn("Gemini search unavailable:", r.status); return null; }
  const c = (await r.json()).candidates?.[0];
  const answer = c?.content?.parts?.map((p) => p.text || "").join("");
  if (!answer) return null;
  const meta = c.groundingMetadata || {};
  return {
    answer,
    sources: (meta.groundingChunks || []).filter((g) => g.web).map((g) => ({ title: g.web.title, url: g.web.uri })).slice(0, 6),
    suggestions: meta.searchEntryPoint?.renderedContent || "",
  };
}

const decode = (s = "") => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

async function news(question) {
  const q = question.replace(/\b(what|what's|who|is|are|the|a|an|of|in|on|about|please|tell|me|latest|news|today|current)\b/gi, " ")
    .replace(/[?!.,]/g, " ").replace(/\s+/g, " ").trim().slice(0, 150) || "top stories";
  const r = await fetch(`https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`, { signal: AbortSignal.timeout(10000) });
  if (!r.ok) return [];
  return [...(await r.text()).matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 6).map(([, item]) => {
    const tag = (n) => decode(item.match(new RegExp(`<${n}[^>]*>([\\s\\S]*?)</${n}>`))?.[1]);
    return { title: tag("title"), url: tag("link"), date: tag("pubDate") };
  });
}

module.exports = { gemini, news };

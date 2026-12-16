const SYSTEM = "You are a helpful assistant. Answer in clear Markdown: a short direct answer first, then headings, lists, tables or fenced code only where they help. Reply in the user's language.";

// Streams reply text chunks from OpenRouter.
async function* stream(messages, signal) {
  const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` },
    body: JSON.stringify({ model: process.env.OPENROUTER_MODEL || "openrouter/free", messages: [{ role: "system", content: SYSTEM }, ...messages], stream: true, max_tokens: 2048 }),
    signal,
  });
  if (!r.ok) {
    console.error("OpenRouter:", r.status, (await r.text()).slice(0, 300));
    throw new Error(r.status === 429 ? "Free model limit reached. Try again later." : r.status === 401 ? "The OpenRouter API key was rejected. Check .env." : "The AI service is unavailable. Try again.");
  }
  const decoder = new TextDecoder();
  let buffer = "";
  for await (const chunk of r.body) {
    buffer += decoder.decode(chunk, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop();
    for (const line of lines) {
      if (!line.startsWith("data: ") || line.includes("[DONE]")) continue;
      let data;
      try { data = JSON.parse(line.slice(6)); } catch { continue; }
      if (data.error) throw new Error("The model stopped with an error. Try again.");
      const t = data.choices?.[0]?.delta?.content;
      if (t) yield t;
    }
  }
}

module.exports = { stream };

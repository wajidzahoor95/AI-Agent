const $ = (id) => document.getElementById(id);
const log = $("log");
let sessionId = null, doc = "", busy = false;

const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || "", textContent: text || "" });

async function api(url, options = {}) {
  const r = await fetch(url, options);
  if (r.status === 401) location.href = "/login";
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Request failed.");
  return r;
}
const json = async (url, o) => (await api(url, o)).json();

function markdown(box, text) {
  box.innerHTML = DOMPurify.sanitize(marked.parse(text), { FORBID_TAGS: ["img", "style", "form", "input"] });
  box.querySelectorAll("a").forEach((a) => Object.assign(a, { target: "_blank", rel: "noopener noreferrer" }));
  box.querySelectorAll("pre").forEach((pre) => {
    const b = el("button", "copy", "Copy code"), code = pre.textContent;
    b.onclick = () => navigator.clipboard.writeText(code).then(() => (b.textContent = "Copied"));
    pre.before(b);
  });
}

function bubble(role, content) {
  const wrap = el("article", `msg ${role}`), body = el("div");
  role === "user" ? (body.textContent = content) : markdown(body, content);
  wrap.append(body);
  log.append(wrap);
  log.scrollTop = log.scrollHeight;
  return { wrap, body };
}

function sources(wrap, list, suggestions) {
  const box = el("div", "sources"), ol = el("ol");
  for (const s of list) {
    if (!/^https?:\/\//.test(s.url)) continue;
    const li = el("li"), a = el("a", "", s.title);
    Object.assign(a, { href: s.url, target: "_blank", rel: "noopener noreferrer" });
    li.append(a);
    ol.append(li);
  }
  box.append(el("b", "", "Sources"), ol);
  if (suggestions) {
    // Google's search suggestions, isolated from the page (no scripts)
    const f = el("iframe");
    f.sandbox = "allow-popups allow-popups-to-escape-sandbox";
    f.srcdoc = '<base target="_blank">' + suggestions;
    box.append(f);
  }
  wrap.append(box);
}

async function sessions() {
  const { sessions } = await json("/api/chat/sessions");
  $("list").replaceChildren(...sessions.map((s) => {
    const row = el("div", "item" + (s.sessionId === sessionId ? " on" : ""));
    const openBtn = el("button", "", s.sessionName), del = el("button", "", "✕");
    openBtn.onclick = () => open(s.sessionId);
    del.ariaLabel = "Delete chat";
    del.onclick = async () => {
      if (busy || !confirm("Delete this chat?")) return;
      await api(`/api/chat/sessions/${s.sessionId}`, { method: "DELETE" });
      s.sessionId === sessionId ? reset() : sessions_();
    };
    row.append(openBtn, del);
    return row;
  }));
}
const sessions_ = () => sessions();

async function open(id) {
  if (busy) return;
  const { session } = await json(`/api/chat/sessions/${id}`);
  sessionId = id;
  $("title").textContent = session.sessionName;
  log.replaceChildren();
  session.messages.forEach((m) => bubble(m.role, m.content));
  $("side").classList.remove("open");
  sessions();
}

function reset() {
  if (busy) return;
  sessionId = null;
  $("title").textContent = "New chat";
  log.replaceChildren(el("p", "", "Ask a question, attach a document, or turn on live data for recent news."));
  $("side").classList.remove("open");
  sessions();
}

$("form").onsubmit = async (e) => {
  e.preventDefault();
  const message = $("input").value.trim();
  if (!message || busy) return;
  busy = $("send").disabled = true;
  if (!sessionId) { log.replaceChildren(); $("title").textContent = message.slice(0, 40); }
  bubble("user", message);
  $("input").value = "";
  const reply = bubble("assistant", "Thinking…");
  let text = "";
  try {
    const r = await api("/api/chat/message", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, sessionId, document: doc, useLive: $("live").checked }) });
    const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = "", done = false;
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      const lines = (buffer + chunk.value).split("\n");
      buffer = lines.pop();
      for (const d of lines.map((l) => JSON.parse(l))) {
        if (d.error) throw new Error(d.error);
        if (d.text) { text += d.text; markdown(reply.body, text); log.scrollTop = log.scrollHeight; }
        if (d.sources) sources(reply.wrap, d.sources, d.suggestions);
        if (d.notice) reply.wrap.prepend(el("small", "", d.notice));
        if (d.done) { done = true; sessionId = d.sessionId; }
      }
    }
    if (!done) throw new Error("The connection dropped. Try again.");
    sessions();
  } catch (err) {
    reply.wrap.append(el("p", "", err.message));
    if (!text) reply.body.textContent = "";
    $("input").value = message;
  } finally {
    busy = $("send").disabled = false;
  }
};

$("input").onkeydown = (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("form").requestSubmit(); }
};
$("pick").onchange = async () => {
  const body = new FormData();
  body.append("file", $("pick").files[0]);
  try {
    const d = await json("/api/chat/upload", { method: "POST", body });
    doc = d.content;
    $("file").hidden = false;
    $("file").firstElementChild.textContent = $("pick").files[0].name + (d.truncated ? " (first part only)" : "");
  } catch (err) { alert(err.message); }
  $("pick").value = "";
};
$("file").querySelector("button").onclick = () => { doc = ""; $("file").hidden = true; };
$("new").onclick = reset;
$("menu").onclick = () => $("side").classList.toggle("open");
$("logout").onclick = async () => { await fetch("/api/auth/logout", { method: "POST" }); location.href = "/login"; };

json("/api/auth/me").then((u) => { $("user").textContent = u.username; reset(); });

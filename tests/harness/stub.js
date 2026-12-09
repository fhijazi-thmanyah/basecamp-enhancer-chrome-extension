// Chrome reports background/occluded tabs as hidden; the runway must still render (v1.25.1)
Object.defineProperty(document, "hidden", { get: () => true });
Object.defineProperty(document, "visibilityState", { get: () => "hidden" });
window.__log = [];
const drafts = [
  { file: "a.md", kind: "comment", target: "https://app.basecamp.com/4149173/buckets/1/messages/222#__recording_333", project: null, age: "2h",
    body: "هلا محمود، تمام نمشي بحل Databricks + Metabase\n\n- الجدول جاهز\n- باقي الداشبورد",
    html: '<p dir="auto">هلا <bc-attachment sgid="SG1" content-type="application/vnd.basecamp.mention"></bc-attachment> تمام</p><ul dir="auto"><li>الجدول جاهز</li></ul>' },
  { file: "b.md", kind: "chat", target: "10184496423", project: "48437449", age: "3d", body: "هلا محمد، رح اخلص قبل نهاية المهلة ان شاء الله", html: '<p dir="auto">هلا محمد، رح اخلص</p>' },
  { file: "c.md", kind: "comment", target: "https://app.basecamp.com/4149173/buckets/9/card_tables/cards/777", project: null, age: "5d", body: "unrelated card reply", html: "<p>unrelated card reply</p>" },
  { file: "0.md", kind: "comment", target: "https://app.basecamp.com/4149173/buckets/1/messages/222", project: null, age: "9d", body: "older draft, same thread", html: "<p>older</p>" },
];
window.__drafts = drafts;
// reply.html lives on its own thread (messages/223) with one draft of its own
if (location.pathname.includes("/messages/223")) drafts.splice(0, drafts.length,
  { file: "r.md", kind: "comment", target: "https://app.basecamp.com/4149173/buckets/1/messages/223", project: null, age: "1h", body: "رد مقترح", html: "<p>رد مقترح</p>" });
window.__events = []; // posthog.capture calls: the training-signal events under test
const ph = new Proxy(function () {}, {
  get: (_, k) => (k === "capture" ? (e, props) => window.__events.push({ e, ...props }) : ph),
  apply: () => ph,
});
window.posthog = ph;
window.chrome = {
  runtime: {
    id: "stub",
    getManifest: () => ({ version: "test" }),
    getURL: (p) => "/ext/" + p,
    sendMessage: async (msg) => {
      window.__log.push(msg);
      if (msg.type === "hqRunway") return { ok: true, runway: drafts };
      if (msg.type === "ghStatus") {
        // one fixture per state the GitHub-link-status icon can show (keyed by PR/issue number)
        const N = (n) => ({ __typename: n.t || "PullRequest", isDraft: false, stateReason: null, title: "fixture", repository: { isArchived: false }, ...n });
        const fx = { 1: N({ state: "OPEN" }), 2: N({ state: "OPEN", isDraft: true }), 3: N({ state: "MERGED" }), 4: N({ state: "CLOSED" }),
          5: N({ t: "Issue", state: "OPEN" }), 6: N({ t: "Issue", state: "CLOSED", stateReason: "COMPLETED" }),
          7: N({ t: "Issue", state: "CLOSED", stateReason: "NOT_PLANNED" }), 8: N({ state: "MERGED", repository: { isArchived: true } }) };
        return { ok: true, statuses: Object.fromEntries(msg.urls.map((u) => [u, fx[u.split("/").pop()] || null])) };
      }
      if (msg.type === "hqDraft") {
        // HQ's worker "parks" a draft for this thread a moment later
        setTimeout(() => drafts.push({ file: "d.md", kind: "comment", target: "https://app.basecamp.com/4149173/buckets/1/messages/222", project: null, age: "0m", body: "مسودة جديدة", html: "<p>مسودة جديدة</p>" }), 1000);
        return { ok: true, session: "hq-draft-reply-messages-222-1", reused: false };
      }
      if (msg.type === "hqDraftCancel") return { ok: true };
      if (msg.type === "hqAction") {
        const p = msg.payload;
        if (["send", "reject", "posted"].includes(p.action)) { const i = drafts.findIndex((d) => d.file === p.file); drafts.splice(i, 1); }
        if (p.action === "revise" && p.instruction === "async") { // the author session revises later
          setTimeout(() => { const d = drafts.find((x) => x.file === p.file); d.body = "author rewrite"; d.html = "<p>author rewrite</p>"; }, 300);
          return { ok: true, author: "thmanyah-metrics" };
        }
        if (p.action === "revise") return { ok: true, body: "revised: " + p.instruction, html: "<p>revised: " + p.instruction + "</p>" };
        const d = drafts.find((x) => x.file === p.file);
        // like HQ: a save rewrites the file, so the next poll serves his text back
        if (p.action === "edit" && d && p.html) { Object.assign(d, { body: "md:" + p.html, html: p.html }); return { ok: true, body: d.body, html: d.html }; }
        if (p.action === "apply_suggestion" && d) { Object.assign(d, { body: d.suggested.body, html: d.suggested.html, suggested: null }); return { ok: true, body: d.body, html: d.html }; }
        if (p.action === "dismiss_suggestion" && d) { Object.assign(d, { suggested: null, suggested_drop: null }); return { ok: true, body: d.body, html: d.html }; }
        return { ok: true, body: p.body, html: p.html };
      }
      return { ok: true, workers: [] };
    },
  },
  storage: {
    sync: { get: (d, cb) => cb(typeof d === "object" ? d : {}), set: () => {} },
    local: { get: (k, cb) => cb({ bceCcFlags: { launcher: true, hqLink: true }, ccSessions: [] }), set: () => {} },
    onChanged: { addListener: () => {} },
  },
};

// Chrome reports background/occluded tabs as hidden; the runway must still render (v1.25.1)
Object.defineProperty(document, "hidden", { get: () => true });
Object.defineProperty(document, "visibilityState", { get: () => "hidden" });
window.__log = [];
window.__local = JSON.parse(sessionStorage.getItem("bceLocal") || "{}");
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
// panel.html (messages/224): the filter/sort/tag/version/refresh fixtures, shaped like /api/runway
const now = Date.now() / 1000;
const P = (file, o) => ({ file, kind: "comment", project: null, age: "1h", html: "<p>x</p>", tags: [], version: 1,
  versions: [{ v: 1, by: "claude:drafted", at: new Date((now - 7200) * 1000).toISOString() }], ...o });
if (location.pathname.includes("/messages/224")) drafts.splice(0, drafts.length,
  P("p1.md", { target: "https://app.basecamp.com/4149173/buckets/5/card_tables/cards/501", body: "هلا عمّار، التنبيه جاهز", created: now - 600, drafted: now - 60,
    thread: { title: "مراقبة Pixop", board: "مخيم الكشافة", created: now - 86400 * 9, last_active: now - 300, last_by: "عمار", waiting: true, new_lines: 2 },
    labels: { project: "فرقة البث", kind: "comment", people: ["عمار الطحان"], age: "<1h", board: "مخيم الكشافة", waiting: true, replied: false, edited: false, update: false },
    tags: ["urgent"] }),
  P("p2.md", { kind: "chat", target: "777", project: "6", body: "تمام نكمل بكرة", created: now - 90000, drafted: now - 80000,
    thread: { title: "نعيم", board: "ping", last_active: now - 50000, waiting: false, new_lines: 0 },
    labels: { project: "نعيم", kind: "ping", people: [], age: ">24h", board: "ping", waiting: false, replied: true, edited: true, update: true },
    suggested: { by: "amend", at: "t", body: "s", html: "<p>s</p>" }, version: 2,
    versions: [{ v: 1, by: "claude:drafted", at: new Date((now - 90000) * 1000).toISOString() }, { v: 2, by: "faris", at: new Date((now - 3000) * 1000).toISOString() }] }),
  P("p3.md", { target: "https://app.basecamp.com/4149173/buckets/5/todos/503", body: "the dashboard is live", created: now - 7200, drafted: now - 7000,
    thread: { title: "Dashboard todo", board: "todos", created: now - 86400, last_active: now - 3600, waiting: true, new_lines: 1 },
    labels: { project: "فرقة البث", kind: "comment", people: [], age: "today", board: "todos", waiting: true, replied: false, edited: false, update: false } }));
// panel-many.html (messages/225): real-data shape, 28 drafts and 15 people, so the people group overflows
const PEOPLE = ["عبدالهادي", "عبدالقدوس", "أحمد العطوان", "عمار الطحان", "نعيم أشلحي", "هادي حفني", "جوانا التويم", "فهد الغامدي",
  "محمد عصام", "معاذ الهمشري", "طلال السراني", "خالد جبران", "نوره الرشيد", "يسرى العنيزان", "ريان الدعفس"];
const BOARDS = ["مخيم الكشافة", "todos", "ping", "الاستكشاف", "البث"];
if (location.pathname.includes("/messages/225")) drafts.splice(0, drafts.length, ...Array.from({ length: 28 }, (_, i) => P(`m${i}.md`, {
  target: `https://app.basecamp.com/4149173/buckets/5/card_tables/cards/${600 + i}`, body: `مسودة رقم ${i} عن ${PEOPLE[i % 15]}`,
  created: now - 3600 * (i + 1), drafted: now - 3000 * (i + 1),
  thread: { title: `بطاقة ${i}`, board: BOARDS[i % 5], created: now - 86400 * i, last_active: now - 1800 * i },
  labels: { project: ["فرقة البث", "نعيم", "الاستكشاف"][i % 3], kind: i % 4 ? "comment" : "ping", people: [PEOPLE[i % 15]], age: ["<1h", "today", ">24h"][i % 3],
    board: BOARDS[i % 5], waiting: i % 2 === 0, replied: i % 3 === 0, edited: i % 5 === 0, update: i % 7 === 0 },
  tags: i % 6 ? [] : ["urgent"] })));
// author sessions as HQ sends them: one per state, then none
if (location.pathname.includes("/messages/225")) drafts.forEach((d, i) => Object.assign(d, i % 7 === 6 ? {} : {
  session: ["hq-draft-0", "metrics", "hq-desk-1", "hq-old-1", "streaming", "hq-x-1"][i % 7],
  session_state: ["working", "waiting", "idle", "done", "gone", "unknown"][i % 7],
  ...[["https://claude.ai/code/session_aaa", "remote"], ["https://claude.ai/code/session_bbb", "remote"], ["/#session=IDLE%2F1", "hq"],
    ["/#session=OLD1", "hq"], [], [null, null]][i % 7].reduce((o, v, k) => ({ ...o, [k ? "session_url_kind" : "session_url"]: v }), {}) }));
// avatars as HQ sends them: one loads, one is a dead URL (initials), أحمد العطوان has none (initials)
if (location.pathname.includes("/messages/225")) for (const d of drafts) d.labels.avatars = {
  "عبدالهادي": "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="#2a7"/></svg>'),
  "عبدالقدوس": "/no-such-avatar.png" };
// by / to / priority / ask / due as HQ sends them (v1.37.0)
const day = (n) => new Date((now + n * 86400) * 1000).toISOString().slice(0, 10);
const who = (id, name) => ({ id, name, avatar_url: null });
if (location.pathname.includes("/messages/224")) {
  Object.assign(drafts[0], { waiting_days: 3.2, nudges: 2, squad: "البث", topic: "Pixop alerts" });
  Object.assign(drafts[2], { waiting_days: 0.4, nudges: 0, topic: "dashboard" });
  Object.assign(drafts[0], { by: [who(5, "عمار الطحان")], to: [who(5, "عمار الطحان")], ask: "confirm the alert threshold", due: day(-1),
    priority: { level: "P1", reason: "عمار الطحان is his manager or a key stakeholder", source: "rules" } });
  Object.assign(drafts[1], { by: [who(8, "نعيم أشلحي")], to: [who(8, "نعيم أشلحي"), who(9, "هادي حفني"), who(10, "محمد عصام")],
    priority: { level: "P3", reason: "no rule matched", source: "rules" } });
  Object.assign(drafts[2], { by: [who(6, "جوانا التويم")], to: [], ask: "is the dashboard final?", due: day(5),
    priority: { level: "P2", reason: "asked a direct question", source: "claude" } });
}
// runway.html#rich: the thread's own draft carries every detail, for the bar's strip (v1.44.0)
if (location.pathname.includes("/messages/222") && location.hash === "#rich") Object.assign(drafts[0], {
  by: [who(5, "عمار الطحان")], to: [who(5, "عمار الطحان"), who(9, "هادي حفني")], ask: "confirm the alert threshold", due: day(-1),
  priority: { level: "P1", reason: "manager", source: "rules" }, waiting_days: 3.2, nudges: 2, squad: "البث", topic: "Pixop alerts",
  labels: { board: "مخيم الكشافة", project: "فرقة البث" }, tags: ["urgent"],
  summary: "CH02 has been dark for 3 days. The draft asks Abdulhadi to confirm the pager reaches him." });
if (location.pathname.includes("/messages/225")) drafts.forEach((d, i) => Object.assign(d, {
  by: [who(100 + (i % 15), PEOPLE[i % 15])], to: [who(100 + (i % 15), PEOPLE[i % 15]), who(200 + (i % 4), PEOPLE[(i + 3) % 15])],
  priority: { level: ["P1", "P2", "P3"][i % 3], reason: "r", source: i % 2 ? "claude" : "rules" }, ...(i % 4 ? {} : { due: day(i - 8), ask: "ask " + i }),
  squad: ["البث", "الاستكشاف", null][i % 3], topic: ["Amplitude", "CH01 alerts", "AWS IDR", null][i % 4], waiting_days: i % 3 ? i / 2 : null, nudges: i % 5 }));
const bodies = { "p2.md": ["تمام نكمل بكرة (v1)", "تمام نكمل بكرة"] };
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
        await new Promise((r) => setTimeout(r, 1000)); // the loading dot must show meanwhile
        if (location.search.includes("fail")) return { ok: false, error: "github.com unreachable" };
        // one fixture per state the GitHub-link-status icon can show (keyed by PR/issue number)
        const N = (n) => ({ __typename: n.t || "PullRequest", isDraft: false, stateReason: null, title: "fixture", repository: { isArchived: false }, ...n });
        const fx = { 1: N({ state: "OPEN" }), 2: N({ state: "OPEN", isDraft: true }), 3: N({ state: "MERGED" }), 4: N({ state: "CLOSED" }),
          5: N({ t: "Issue", state: "OPEN" }), 6: N({ t: "Issue", state: "CLOSED", stateReason: "COMPLETED" }),
          7: N({ t: "Issue", state: "CLOSED", stateReason: "NOT_PLANNED" }), 8: N({ state: "MERGED", repository: { isArchived: true } }) };
        return { ok: true, statuses: Object.fromEntries(msg.urls.map((u) => [u, fx[u.split("/").pop()] || null])) };
      }
      if (msg.type === "bcStatus") {
        await new Promise((r) => setTimeout(r, 1000)); // HQ asks Basecamp live: the loading pill must show meanwhile
        // one fixture per pill state (keyed by item id); HQ answers canonical app.basecamp.com URLs
        const P = (name) => ({ name, avatar: "" }); // no avatar url: initials
        const C = (o) => ({ kind: "card", completed: false, status: "active", title: "fixture", column: "تحت التطوير",
          assignees: [P("هادي حفني"), P("Sara Ali")], creator: P("علي السعو"), board: "بداية الدورة 9", project: "فرقة البث",
          due: "2026-12-01", created: "2026-12-01T10:00:00Z", updated: "2026-12-10T10:00:00Z", comments: 3, steps: [1, 4], ...o });
        const T = (o) => ({ kind: "todo", completed: false, status: "active", title: "fixture", list: "المهام", assignees: [P("نعيم أشلحي")], creator: P("Omar"), ...o });
        const fx = { 11: C(), 12: C({ column: "Ready for QA", assignees: [] }), 13: C({ completed: true, column: "تم" }), 14: C({ status: "trashed" }),
          21: T(), 22: T({ completed: true }) };
        // 98 = Basecamp timed out on that item: HQ leaves it out of the answer
        return { ok: true, statuses: Object.fromEntries(msg.urls.filter((u) => !u.endsWith("/98")).map((u) => [u, fx[u.split("/").pop()] || null])) };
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
        if (p.action === "tag") { d.tags = p.tags; return { ok: true, tags: p.tags }; }
        if (p.action === "refresh") { // HQ's queue: queued now, done (new version) a moment later
          for (const f of p.files) { const x = drafts.find((y) => y.file === f); x.revising = { state: "queued", msg: "waiting for its turn" };
            setTimeout(() => Object.assign(x, { revising: { state: "done", msg: "refreshed", at: 1 }, version: x.version + 1, body: x.body + " (refreshed)" }), 600); }
          return { ok: true, queued: p.files };
        }
        if (p.action === "version_get") return { ok: true, v: p.version, body: bodies[p.file][p.version - 1], html: "<p>v</p>" };
        if (p.action === "version_restore") { Object.assign(d, { body: bodies[p.file][p.version - 1], version: d.version + 1 }); return { ok: true, body: d.body, html: "<p>r</p>" }; }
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
    // ?allfields ticks every card-link field (tests/harness/bcstatus.html)
    sync: { get: (d, cb) => cb(typeof d === "object" ? (location.search.includes("allfields") && d.bcFields ? { ...d, bcFields: d.bcFields.map((f) => ({ ...f, on: true })) } : d) : {}), set: () => {} },
    // a real store, so the panel's persisted state (bceRwUi) round-trips
    local: {
      get: (k, cb) => { const v = { bceCcFlags: { launcher: true, hqLink: true }, ccSessions: [], ...(typeof k === "object" && k), ...window.__local }; return cb ? cb(v) : Promise.resolve(v); },
      set: (o) => { Object.assign(window.__local, JSON.parse(JSON.stringify(o))); },
    },
    onChanged: { addListener: () => {} },
  },
};

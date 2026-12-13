// Basecamp link status: URL canonicalization + HQ answer and the popup's
// enabled fields -> what draws after the link (content.js BC_LINK_RE / bcUrl
// / bcView). The HQ side is tested in career-coach tests/bc_status_test.py.
//
// Run:  node tests/bcstatus_test.mjs

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "content.js"), "utf8");
const grab = (start, end) => { const i = src.indexOf(start); if (i < 0) throw new Error(start); return src.slice(i, src.indexOf(end, i) + end.length); };
const C = await import("data:text/javascript;base64," + Buffer.from(
  grab("const BC_LINK_RE =", ";\n") + grab("function bcUrl(", "\n  }") + "\n" + grab("function rwAge(", "\n  }") + "\n" +
  grab("const bcEpoch =", ";\n") + grab("const bcDay =", ";\n") + grab("function bcView(", "\n  }") +
  "\nexport { bcUrl, bcView };").toString("base64"));

let failures = 0;
const eq = (name, got, want) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g !== w) { failures++; console.error(`FAIL ${name}: got ${g}, want ${w}`); } else console.log(`ok   ${name}`);
};

const CARD = "https://app.basecamp.com/1/buckets/2/card_tables/cards/3";
eq("card", C.bcUrl({ href: CARD }), CARD);
eq("card on 3. host with fragment", C.bcUrl({ href: "https://3.basecamp.com/1/buckets/2/card_tables/cards/3#__recording_9" }), CARD);
eq("todo with query", C.bcUrl({ href: "https://app.basecamp.com/1/buckets/2/todos/4?x" }), "https://app.basecamp.com/1/buckets/2/todos/4");
eq("message is not a status link", C.bcUrl({ href: "https://app.basecamp.com/1/buckets/2/messages/5" }), null);
eq("todolist is not a todo", C.bcUrl({ href: "https://app.basecamp.com/1/buckets/2/todolists/5" }), null);

const SARA = { name: "Sara Ali", avatar: "https://cdn.example/s.png" };
const card = (o) => ({ kind: "card", completed: false, status: "active", column: "تحت التطوير", assignees: [SARA], creator: { name: "Omar", avatar: "" },
  board: "Sprint 9", project: "Squad", due: "2000-01-02", created: new Date(Date.now() - 3 * 86400e3).toISOString(), updated: null, comments: 2, steps: [1, 4], ...o });
const DEF = ["status", "assignees"];
const parts = (s, f = DEF) => C.bcView(s, f).parts;

eq("default: status + assignees", parts(card()), [{ k: "status", state: "open", text: "تحت التطوير" }, { k: "assignees", people: [SARA] }]);
eq("completed card", parts(card({ completed: true, column: "Done" }), ["status"]), [{ k: "status", state: "done", text: "✓ Done" }]);
eq("archived done card keeps its column", parts(card({ completed: true, column: "Done", status: "archived" }), ["status"])[0].text, "✓ Done");
eq("trashed card", parts(card({ status: "trashed" }), ["status"]), [{ k: "status", state: "gone", text: "trashed" }]);
eq("unassigned draws no assignee part", parts(card({ assignees: [] })).map((p) => p.k), ["status"]);
eq("order follows the popup", parts(card(), ["project", "status"]).map((p) => p.k), ["project", "status"]);
eq("every field", parts(card(), ["creator", "board", "project", "due", "created", "updated", "comments", "steps"]), [
  { k: "creator", people: [{ name: "Omar", avatar: "" }], text: "by" }, { k: "board", text: "Sprint 9" }, { k: "project", text: "Squad" },
  { k: "due", text: "due 2 Jan", warn: true }, { k: "created", text: "created 3d" }, { k: "comments", text: "💬 2" }, { k: "steps", text: "☑ 1/4" }]);
eq("done card is never overdue", parts(card({ completed: true }), ["due"])[0].warn, false);
eq("hover lists everything", C.bcView(card(), []).label, "Column: تحت التطوير\nAssigned: Sara Ali\nCreated by Omar\nBoard: Sprint 9\nProject: Squad\nDue 2 Jan (overdue)");
eq("nothing ticked draws nothing", parts(card(), []), []);
const todo = (o) => ({ kind: "todo", completed: false, status: "active", list: "L", assignees: [], ...o });
eq("open todo", parts(todo())[0].text, "○");
eq("done todo, list as board", parts(todo({ completed: true }), ["status", "board"]), [{ k: "status", state: "done", text: "✓" }, { k: "board", text: "L" }]);
eq("gone / no access", C.bcView(null, DEF), null);

if (failures) { console.error(`${failures} failed`); process.exit(1); }
console.log("all passed");

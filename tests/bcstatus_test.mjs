// Basecamp link status: URL canonicalization + HQ answer -> pill (content.js
// BC_LINK_RE / bcUrl / bcView). The HQ side is tested in career-coach
// tests/bc_status_test.py.
//
// Run:  node tests/bcstatus_test.mjs

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "content.js"), "utf8");
const grab = (start, end) => { const i = src.indexOf(start); return src.slice(i, src.indexOf(end, i) + end.length); };
const C = await import("data:text/javascript;base64," + Buffer.from(
  grab("const BC_LINK_RE =", ";\n") + grab("function bcUrl(", "\n  }") + "\n" + grab("function bcView(", "\n  }") +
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

const card = (o) => ({ kind: "card", completed: false, status: "active", column: "تحت التطوير", ...o });
eq("open card", C.bcView(card()), { key: "open|تحت التطوير", state: "open", text: "تحت التطوير", label: "Column: تحت التطوير" });
eq("completed card", C.bcView(card({ completed: true, column: "Done" })).text, "✓ Done");
eq("trashed card", C.bcView(card({ status: "trashed" })), { key: "gone|trashed", state: "gone", text: "trashed", label: "Column: تحت التطوير · trashed" });
const todo = (o) => ({ kind: "todo", completed: false, status: "active", list: "L", ...o });
eq("archived done card keeps its column", C.bcView(card({ completed: true, column: "Done", status: "archived" })), { key: "done|✓ Done", state: "done", text: "✓ Done", label: "Column: Done · archived" });
eq("open todo", C.bcView(todo()).text, "○");
eq("done todo", C.bcView(todo({ completed: true })), { key: "done|✓", state: "done", text: "✓", label: "To-do in L: done" });
eq("gone / no access", C.bcView(null), null);

if (failures) { console.error(`${failures} failed`); process.exit(1); }
console.log("all passed");

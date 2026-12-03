// PAGE-world half of "suggested replies in the composer". Basecamp's editors keep
// their API on the element as JS properties (Lexxy's `value`, Trix's `editor`),
// which the content script's isolated world cannot see, so content.js puts the
// HTML in data-bce-load and fires `bce-editor-load`; this loads it the way
// Basecamp loads a saved comment and sets data-bce-loaded when done.
//
// Lexxy renders a <bc-attachment> mention as a chip only when it carries the
// chip markup in `content` (else it shows an "unknown file" box). That markup is
// what the @-picker inserts: <template type="editor" sgid="…"> in the editor's
// own mention prompt (`lexxy-prompt[name=mention]` src), so we fetch it from there.
const bcePrompts = new Map(); // prompt src -> Promise<Document>

async function bceMentionChips(el, html) {
  if (!/vnd\.basecamp\.mention/.test(html)) return html;
  const src = el.querySelector("lexxy-prompt[name=mention]")?.getAttribute("src");
  if (!src) return html;
  if (!bcePrompts.has(src)) {
    bcePrompts.set(src, fetch(src, { credentials: "same-origin" }).then((r) => r.text())
      .then((t) => new DOMParser().parseFromString(t, "text/html")).catch(() => null));
  }
  const prompts = await bcePrompts.get(src);
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll('bc-attachment[content-type="application/vnd.basecamp.mention"]:not([content])').forEach((a) => {
    const t = prompts && prompts.querySelector(`template[type=editor][sgid="${CSS.escape(a.getAttribute("sgid"))}"]`);
    if (t) a.setAttribute("content", t.innerHTML.trim());
  });
  return doc.body.innerHTML;
}

document.addEventListener("bce-editor-load", async (e) => {
  const el = e.target;
  const html = el.getAttribute("data-bce-load") || "";
  el.removeAttribute("data-bce-load");
  el.removeAttribute("data-bce-loaded");
  try {
    if (el.tagName === "LEXXY-EDITOR") {
      el.value = await bceMentionChips(el, html);
    } else if (el.editor && typeof el.editor.loadHTML === "function") {
      el.editor.loadHTML(html);
      el.editor.setSelectedRange(el.editor.getDocument().getLength() - 1);
    } else {
      el.focus();
      document.execCommand("selectAll");
      document.execCommand("insertHTML", false, html);
    }
  } finally {
    el.setAttribute("data-bce-loaded", "1");
  }
}, true);

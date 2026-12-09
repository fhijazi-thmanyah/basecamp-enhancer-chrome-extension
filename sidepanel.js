// HQ inside Chrome's side panel: iframe the first HQ server from the popup's
// list that answers. The active one (hqBase) is tried first.
const clean = (u) => String(u || "").trim().replace(/\/+$/, "");
const msg = document.getElementById("msg");

chrome.storage.sync.get({ hqBase: "http://127.0.0.1:8377", hqBases: [] }, async ({ hqBase, hqBases }) => {
  const list = [...new Set([hqBase, ...(hqBases || [])].map(clean).filter(Boolean))];
  for (const base of list) {
    try {
      const r = await fetch(base + "/api/runway", { signal: AbortSignal.timeout(4000) });
      if (!r.ok) continue;
      const f = document.getElementById("hq");
      f.src = base + "/hq";
      f.hidden = false;
      msg.textContent = "";
      return;
    } catch { /* next server */ }
  }
  msg.textContent = "No HQ server answered (" + list.join(", ") + "). Check the servers in the extension popup.";
});

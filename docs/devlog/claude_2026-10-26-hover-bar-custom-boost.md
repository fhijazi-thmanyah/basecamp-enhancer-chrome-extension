# Hover bar: "+" custom boost (v1.26.3)

**Problem:** the custom-boost "+" never showed in the hover bar. The bar's
reactions are our preset emoji only, and `fillHoverMenu` drops
`.chat-line-reactions` from the lifted "…" menu (that row is where Basecamp's
own "+" lived), so a chat line / comment had no way to send a custom boost
from the hover bar.

**Fix (content.js):** `buildReactionBar(custom)` appends a `.bce-react-custom`
"+" when the bar is a hover bar (`setReactionBar(parent, lead=true)`). The
delegated reaction click handler clicks the record's native
`.boosts__new-boost` for it, so Basecamp's own Turbo opens the custom-boost
form (DOM clicks cross the isolated world; `window.Turbo` does not).
Standalone `.boosts` bars are unchanged (the native "+" is right there).

**Verified:** `tests/harness/boosts.html` in headless Chrome: the "+" exists in
the hover bar only, is visible on hover, and clicking it clicks the native
link exactly once without posting a preset. `tests/*_test.mjs` and
`scripts/runway-harness.sh` still pass.

**Not verified live:** that Basecamp's form renders well inside a chat line's
hover-revealed boost row. Reload the unpacked extension and try "+" on a chat
line and on a comment.

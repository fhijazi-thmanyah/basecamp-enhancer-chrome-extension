# Suggested replies move into Basecamp's own composer (v1.27.0)

Ask (Faris, 2026-12-03): the suggestion should be rich text INSIDE the normal comment/ping
composer so he edits it in place and sees mentions rendered; one suggestion, not several;
PostHog tracking of edits (before/after) and sends, to teach the drafter.

- HQ `/api/runway` gained `html` (`draft_html`); actions gained `posted`, and `edit` takes
  `html` (`html_to_md`, round-trip tested incl. mention chips). The outbox stays the only
  store; a composer send archives `.sent` with `original_body` + `edited` in meta.
- Real drafts used `[@Name](person:ID)` as well as `@First.Last`; both render as chips
  (live: 7 of 16 pending drafts carried mentions, 0 left unresolved).
- Page-world bridge needed: Trix's `el.editor` is invisible to the isolated content script.
- Harness (`scripts/runway-harness.sh`) passes 26 checks against a mocked Trix `.editor`.

Live on real Basecamp (VM Chrome, card 10478967557, nothing posted, box cleared after):
the composers are **Lexxy**, not Trix; a bare mention attachment rendered as an "unknown
file" box until the bridge copied the chip markup from the mention prompt's templates;
then the real draft rendered with a mention chip, bullets and a link. FormData carried the
mention + a typed edit; Lexxy fired `lexxy:change` (no `input`).
NOT verified: an actual send (needs a real post) and the chat Enter path; both are covered
only by the harness.

Follow-up ask the same day: send/reject/revise go back to the draft's author session
(`tell_author` in hq/main.py, tested against a scratch tmux session).

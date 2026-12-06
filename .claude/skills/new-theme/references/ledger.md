# The run ledger: `.tmp/new-theme/<id>/ledger.md`

The working log beside the brief's committed Progress. It is not committed (`.tmp/` is ignored), so everything that
must survive another machine goes in the brief's Progress instead; this holds the detail that makes a resumed run
quick. Append, never rewrite history; correct a line by adding one below it.

```markdown
# <Name> (`<id>`): run ledger

Branch: theme/<id> from develop at <sha>. Bar: 8.

## Now

Stage: <stage> · Family: <prefix or none> · Step: <what was running> · Since: <date>

## Decisions

- <date> <stage>: <the decision> · because <why> · price <what it costs, or what was given up>

## Codex calls

| Date | Call | Answer | Verdict | Acted on |
| --- | --- | --- | --- | --- |
| <date> | overlap | .tmp/new-theme/<id>/codex/overlap-1.out | revise (2 high) | brief: hero and pricing moves changed |

## Families

| Family | Design loop ledger | Distinctness | Sent back | Notes |
| --- | --- | --- | --- | --- |
| hero | .tmp/rdi/<id>-family-hero/ledger.md | distinct | | |

## Findings declined

- <date> <source>: <finding> · declined because <reason>
```

On resume, read "Now" first: it says what was running when the run stopped.

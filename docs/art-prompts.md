# Art prompts — generation queue (hand-off list)

A running list of art that still needs real PNGs. Everything here currently renders with an
in-style **SVG placeholder**, so the game is playable without it — these just upgrade the look.

## How to generate (on the machine with the Replicate token)

```bash
# .env at repo root must contain: REPLICATE_API_TOKEN=r8_...
npm run art -- <id1> <id2> ...   # generate specific ids (skips ones already present)
npm run art:bg                   # strip backgrounds on the new PNGs
git add public/art && git commit -m "art: <what>" && git push
```

The prompts themselves live in `scripts/art-manifest.json` (a shared style preamble is auto-prepended,
so each entry is just the subject). This file is the human-readable **to-do** view of what's pending.

## Pending (added this session — v5 entities)

| id | what | prompt (subject) |
|----|------|------------------|
| `side_vagabond` | Vagabond companion | A scrawny young vagabond in patched ragged brown clothes, an oversized worn satchel and a bulging loot sack slung over one shoulder, timid hopeful posture, gripping a crude wooden flail. |
| `enemy_cutpurse` | Cutpurse foe | A lean nimble thief in a dark hooded cloak with a cloth wrap across the eyes, crouched sneaking posture, a small bulging coin pouch and a short dagger at the belt. |
| `enemy_deserter` | Deserter foe | A weary deserter soldier in dented worn steel armor and a tattered cloak, holding a battered sword and a small round shield, grim tired stance. |

`card_flail` reuses `card_bash` (alias — no generation needed).

## Done
- The original 98 ids already have committed PNGs in `public/art/`.

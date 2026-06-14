# Art prompts — generation queue (hand-off list)

> **For the art agent (Joe's brother's Claude):** the whole job is three steps —
> 1. `git checkout main && git pull`
> 2. Ensure `.env` has `REPLICATE_API_TOKEN=r8_…`, then run **`npm run art && npm run art:bg`**
>    (`npm run art` reads `scripts/art-manifest.json` and generates only the PNGs that are missing,
>    so it's safe to re-run anytime; `art:bg` strips backgrounds).
> 3. `git add public/art && git commit -m "art: new sprites" && git push`
>
> That's it — the game auto-uses any PNG in `public/art/`. The table below is just the human view of
> what's currently un-generated; you don't need to copy prompts by hand, the manifest already has them.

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

## Pending (weapon variety pass)

| id | what | prompt (subject) |
|----|------|------------------|
| `item_dagger` | Rusty Dagger | A small rusty dagger with a worn leather-wrapped grip and a short pitted blade, lying flat. |
| `item_hatchet` | Hatchet | A one-handed hatchet with a stout wooden haft and a single chipped iron axe head, lying flat. |
| `item_battle_axe` | Battle Axe | A two-handed battle axe with a long wooden haft and a broad curved double-bit steel head, lying flat. |
| `item_warhammer` | Warhammer | A heavy two-handed warhammer with a thick wooden haft and a massive blunt squared iron head, lying flat. |

The new attack cards (Jab/Hack/Cleave/Crush) reuse existing card art for now — no generation needed.

## Pending (defensive variety pass)

| id | what | prompt (subject) |
|----|------|------------------|
| `item_spiked_shield` | Spiked Shield | A round wooden shield reinforced with iron bands and a ring of short sharp iron spikes around the rim, a metal boss at the center, facing forward. |
| `item_leather_jerkin` | Leather Jerkin | A simple sleeveless brown leather jerkin (light body armor) with visible stitching and worn straps, laid flat and facing forward. |

The new skill cards (Guard/Riposte) reuse existing card art for now.

## Pending (enemy variety pass)

| id | what | prompt (subject) |
|----|------|------------------|
| `enemy_knight` | Plated Knight (Tower elite) | A heavily armored knight in full dented steel plate with a closed great-helm and a tower shield, imposing immovable stance. |
| `enemy_hexer` | Marsh Hexer (Fen foe) | A gaunt swamp hexer in a tattered dark hooded robe, sickly grey-green skin, holding a glowing bog-green orb, sinister hunched posture. |

## Done
- The original 98 ids already have committed PNGs in `public/art/`.

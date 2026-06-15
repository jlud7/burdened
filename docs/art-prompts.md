# Art prompts — generation queue (hand-off list)

> **For the art agent (Joe's brother's Claude):** the whole job is three steps —
> 1. `git checkout main && git pull`
> 2. Ensure `.env` has `REPLICATE_API_TOKEN=r8_…`, then run
>    **`npm run art && npm run art:bg && npm run art:resize`**
>    (`npm run art` reads `scripts/art-manifest.json` and generates only the PNGs that are missing,
>    so it's safe to re-run anytime; `art:bg` strips backgrounds; `art:resize` shrinks everything to
>    ≤320px). **Don't skip `art:resize`** — the model returns ~1024px/2MB images and the game only ever
>    draws art at ~130px, so shipping the originals (≈100MB) makes the live build load slowly and fall
>    back to the placeholder SVGs. The resize step is pure Node, no token needed, and safe to re-run.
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
npm run art:resize               # shrink every PNG to ≤320px — don't skip this
git add public/art && git commit -m "art: <what>" && git push
```

The prompts themselves live in `scripts/art-manifest.json` (a shared style preamble is auto-prepended,
so each entry is just the subject). This file is the human-readable **to-do** view of what's pending.

## Pending

_Queue is empty._ Re-running `npm run art` stays safe — it regenerates only PNGs that
are missing from `public/art/`. Add new subjects to `scripts/art-manifest.json` and list
them here when there's a fresh batch to hand off.

## Done
- The original 98 ids have committed PNGs in `public/art/`.
- **2026-06-14** (commit `f51e907`) — generated the v5 batch via GPT Image 2.0 and stripped
  backgrounds: `side_vagabond`, `enemy_cutpurse`, `enemy_deserter`, `item_dagger`,
  `item_hatchet`, `item_battle_axe`, `item_warhammer`, `item_spiked_shield`,
  `item_leather_jerkin`, `enemy_knight`, `enemy_hexer`, plus the `card_flail` alias
  (→ `card_bash`). 110 PNGs total in `public/art/`.

# Wanderer's Burden — GDD v5 (DRAFT / PROPOSED) — "The Long Way Home"

> **Status: DRAFT. Not yet built. Does NOT supersede [gdd-v4.md](gdd-v4.md) yet.**
> v4 remains the authoritative build spec until this direction is greenlit and implemented.
> This document is a *variant* exploring a sharper take on the game's founding fantasy. When it
> is approved and shipped it becomes v5 and supersedes v4; until then, treat it as a proposal.
>
> Lineage: [design-doc.md](design-doc.md) → [gdd-v2.md](gdd-v2.md) → [gdd-v3.md](gdd-v3.md) →
> [gdd-v4.md](gdd-v4.md) → **gdd-v5-draft.md (proposed)**.

## 0. Why this draft exists

The founding intent — written in the very first draft and then, by my own admission, never properly
documented — is the feeling of **having to drag your loot back to town.** Picture hauling a sack of
treasure out of a chest, then having to *set it down* to fight, worrying the whole time that
something might run off with it.

v4's **fluid Weight & Encumbrance** system captures this *abstractly*: weight crosses a threshold,
the deck gets some Burden cards. It works, but it's a number on a bar. It doesn't make you *feel*
the chalice in your hands. v5 makes the burden **physical and present in the fight**, and reshapes
the journey so greed is a commitment you make up front, not a safe loop you farm.

**Three changes define v5. Everything else inherits from v4 unless this doc says otherwise.**

1. **Every item you pack is also a card.** The grid inventory stays — packing is still the puzzle —
   but now *everything* you carry injects its card(s) into the combat deck, not just weapons. A
   treasure becomes a throwable; an apple becomes *Eat Apple*, and *Rotten Apple* once it spoils.
   Your bag is your deck, completely (§3).
2. **The overworld is a hub.** The village sits at the **center**; you **drop a pin** to choose
   where and how far you go, and the path is generated out to it (§2).
3. **You commit to the journey.** No bailing early. You only turn for home once you reach the end
   of the path — daytime is no longer a safe farm (§2.3).

The encumbrance cards, meanwhile, stop being mild "burdens" and become genuine **Curses** — fewer,
but crippling (§4).

What we are **not** throwing away: the validated core loop (prep → day out → dusk → night home →
extract), the v4 multi-enemy combat with rows/targeting/companion-HP (shipped and good — keep it),
the meta/town economy, and the central thesis that **the loaded night return is where the game is
decided.** v5 sharpens that thesis; it does not replace it.

---

## 1. The pillars, re-stated

1. **Your bag IS your deck — literally and completely now.** Spatial grid packing is still the
   deckbuilding puzzle (rotation, repack, the mule grid — all kept). But every item you pack — gear,
   loot, *and food* — is now *cards you will draw mid-fight*. What you carry is exactly what you hold
   in your hands. Nothing in the bag is invisible to the fight.
2. **Greed is a weight you feel every turn.** Every treasure is a clutter card and a step toward the
   crippling curse tiers. Knowing *when to hurl your fortune at a goblin's head* — and lose it — is
   the skill.
3. **The hard backtrack, now pre-committed.** You choose how deep to go before you leave. Reaching
   the pin is the point of no return; the loaded night walk home is the whole game.

---

## 2. The Overworld — village at the center, drop a pin `[NEW v5 — headline]`

Replaces the fixed left→right `DESTINATIONS` track. The map becomes a **hub-and-spoke overworld.**

### 2.1 The hub

- The **village sits at the center** of the overworld.
- The **biomes/zones radiate outward** as *headings* from town — Whispering Woods one way, the
  Broken Tower another, the Sunken Fen another, future zones filling more of the compass. Direction
  = which biome you're walking into.
- Distance from the village = **danger and reward.** The deep wilds are far from the hearth.

### 2.2 Dropping the pin `[NEW v5]`

Embark is no longer "pick one of three fixed dungeons." Instead:

- The player **drops a pin** on the overworld: a **heading** (which biome) and a **distance** (how
  far out — the journey length).
- The game then **populates a path** of nodes from the village out to the pin — the *spoke*. The
  number of columns equals the chosen distance. Mid-path the spoke still **branches 2–3 wide** so
  route choice (the v3/v4 node DAG) survives untouched — pin-drop sets the *endpoint and depth*; the
  generator fills the spaces between.
- The pin itself is the **destination / Apex** of the run. Reaching it triggers **dusk → night**,
  and the **same spoke becomes the walk home** (§2.3).

> Build note. Mechanically this is still the column DAG we already generate — col 0 = nearest the
> village, col N−1 = the pin. So `combat.ts`, movement, corruption, and extraction are largely
> unchanged. What changes:
> - `generateExpedition(zoneId, length, …)` takes a **chosen length** instead of `dest.length`.
> - `DestinationDef` splits into a **`ZoneDef`** (biome flavor, enemy/loot/night/elite pools, Apex,
>   heading on the compass) with **no fixed `length`**; length is a per-run choice.
> - `Expedition` gains `length: number` and `heading`/`zoneId`.
> - `src/screens/map.ts` gets two new responsibilities: the **pin-drop overworld** (a centered
>   village with selectable headings + a distance slider/rings) at embark, and a **radial render**
>   of the active spoke (village glyph centered, the path fanning outward toward the pin, the night
>   return folding back along it). The combat-facing parts of the screen are unchanged.

### 2.3 You commit to the journey — no early bail `[NEW v5][design intent]`

The point of the centered hub + chosen distance is that **the greed decision happens at pin-drop.**
So:

- **Remove `turnBack()`** — the mid-journey "Turn back for good" button is gone. You cannot decide,
  three safe daytime nodes in, that you've seen enough and scurry home.
- **Night begins only when you reach the end of the path** (the pin / final column) — the existing
  `maybeNightfall()` trigger becomes the *sole* way day flips to night.
- You walk out to the depth **you chose**, and only then does the world darken and the haul home
  begin. Daytime safety is bounded entirely by how greedy you were when you dropped the pin.

This kills the "farm the first few nodes in the safety of daylight and retreat" exploit the current
build allows, and makes distance a real pre-commitment instead of a dial you fidget with in-run.

### 2.4 Length as the risk/reward dial `[OPEN QUESTION — proposed, not locked]`

> This is the one decision deferred during design review. Written here as the **recommended**
> direction; confirm before building.

Since the player now *chooses* the length, length should be the **core greed knob**:

- **Longer pin → more columns →** more loot nodes, denser treasure, a deeper Apex... **and** a
  longer, deadlier night return: more corruption rolls on the way back, more Paranoia stacks (v4
  §10), night enemies scaled up with depth.
- **Reward scales with distance:** the richest loot tables, guaranteed treasure caches, and the
  **Apex Trophy** (v4 §8.2) live only at the far pins. A short pin is a safe, modest payday; a far
  pin is a fortune you may not survive carrying back.
- Short floor and long ceiling are tuned by the harness (§6), same as zones are today.

**Alternative (if rejected):** length is *pacing only* — node count changes, but per-zone
difficulty/loot tables stay flat regardless of distance. Simpler, but it wastes the strongest new
greed lever the pin gives us. Recommendation: **length scales risk & reward.**

---

## 3. Every item is also cards — the bag you draw from `[NEW v5 — the headline mechanic]`

**The grid inventory stays.** Spatial packing — sizes, rotation, repack-on-pickup, the mule's
side-grid, the badge/trinket slots — is the deckbuilding puzzle and it is *not* going anywhere. What
changes is the relationship between the grid and the deck: **every item you pack now injects its
card(s) into the combat deck.** v4 already does this for *gear* (a sword grants Strike). v5 extends
it to **everything you carry — loot, food, crates** — so the deck is a faithful, complete readout of
the bag. Pack a heavy haul and you'll be *holding* it, card by card, while you fight.

### 3.1 Gear `[CORE — unchanged]`

Weapons, shields, runestones, charms grant their cards exactly as in v4 (Strike, Bulwark, Fireball…).
This is the model we're generalizing from, not changing.

### 3.2 Loot → set it down, or hurl it `[NEW v5]`

- Every carried **loot item** (kind `loot`) — and every **crate** (kind `crate`) — injects a card
  tagged to that physical item (`CombatCard.sourceUid`, which already exists for the Torch). A
  9-weight chalice in your pack is a *Heave the Chalice* card in your draw pile. Six treasures = six
  cards.
- The loot card is **throwable** and **Exhaust**: playing it **hurls the item at the focused enemy**
  for **weight-scaled damage** (`THROW_DMG = round(item.weight)`, tunable; ~1 energy), then the item
  — **and its banked value** — is gone for good. You just threw 35 gold at a goblin's head.
- Otherwise it is **dead weight in your hand**: you can't "play" your treasure usefully, it just sits
  there occupying a slot your sword wanted. You set the sack down to fight and it is *in the way.*
  Clear the clutter only by **throwing it** (lose the value) or **dropping it** (forfeit it).

| loot | wt | throw dmg | value forfeited if thrown |
|---|---|---|---|
| Bag of Coins | 6 | ~6 | 15 gold |
| Golden Chalice | 9 | ~9 | 35 gold |
| Small Chest | 18 | ~18 (a nuke) | 70 gold |
| Ornate Box (crate) | 18 | ~18 | the whole unopened crate |
| Treasure Chest (crate) | 30 | ~30 (desperation) | a fortune, unseen |

This makes pillar 1 literal: **the loot in your bag is the clutter in your hand.** A maximal haul
doesn't nudge a bar; it buries your good cards under treasure you're terrified to lose.

### 3.3 Consumables → eat it, or throw it once it rots `[NEW v5]`

Food and potions become cards too — and this is the example that crystallizes the whole idea:

- A carried consumable injects a card whose effect is its **current stage**. Playing it **consumes
  the item** (the card is **Exhaust**, and because the underlying item is destroyed it's gone from
  every future fight this run too — the "permanent exhaust"):
  - **Fresh Apple** → *Eat Apple* (0E, Exhaust: heal 5).
  - **Ripe Apple** → *Eat Apple* (0E, Exhaust: heal 3, +1 energy).
  - **Spoiled Apple** → *Rotten Apple* (0E, Exhaust: hurl at the focus for **Poison 3**).
- **Aging is now live in your deck.** Food still ages one step per battle (existing
  `ageConsumables`), so the *card itself transforms* as the food rots in your pack — the heal you
  were saving quietly curdles into a thrown poison. Provisioning becomes a drawable, decaying
  resource, not a side menu.
- **This folds the in-combat pack panel into the deck.** Today eating/throwing is a separate side
  UI during combat; in v5 those are just cards you draw and play. Cooking at a campfire (raw→cooked
  meat) still happens on the map and the resulting card reflects the cooked stage; eating the
  Hunk of Meat still leaves a Sharp Bone, which injects its own attack card — already consistent
  with this model.
- **Texture & tension:** your potion is only useful if you *draw* it. A well-provisioned bag is a
  deck full of good-but-diluting cards. (Open question §8: do consumable cards get a Retain /
  always-castable treatment so healing isn't purely draw-luck, or is the draw the gate?)

> Build notes.
> - `CardType` gains `'loot'` and the consumable cards reuse the existing `stages`/`heal`/
>   `throwPoison`/`gainEnergy` data — the stage already encodes the card; we just surface it as one.
> - Cards are **templated from the source item** at resolve/render time (name + effect from
>   `ITEMS[uid]` and its stage), so we don't hand-author a card per treasure or per food.
> - `buildDeck()` pushes a card per carried `loot`/`crate`/`consumable` item, `sourceUid` set
>   (gear already handled).
> - New `throwLoot(uid)` / a unified `playItemCard(uid)` in `combat.ts`: resolve the effect,
>   `destroyItem(sourceUid)`, reconcile (§4), exhaust the card. Existing `consume()` /
>   `combatConsume` logic mostly moves behind the card.
> - `combatDrop`/`extract` already destroy items; reconciliation keeps the deck honest. Loot
>   reaching home un-thrown banks normally — the tension is *keep dragging it vs. spend it now.*

### 3.4 Pilfering — "worrying it might be pilfered" `[NEW v5]`

The other half of the founding image: you set your loot down, and you're afraid something takes it.

- Introduce a **pilfer** enemy behavior. A **Bandit / Goblin Thief** (new foe), and tie-in to the
  Night Terror "Collector" (v4 §8.3), can **steal a loot card** out of your draw/hand on a
  successful hit — the item is *carried off* and lost on extraction unless you **kill the thief
  before it flees** (kill it → recover the stolen loot card; let it escape → the loot is gone).
- This gives the loot cards a second tension axis: a thief in the fight is a reason to **throw a
  treasure pre-emptively** (deny the thief, take the tempo) versus clutching it and risking the
  steal. "Set it down to fight, and pray" — exactly the founding feeling.
- Scope note: pilfering is the *most* additive piece. If we want a smaller first pass, ship the
  item→card model (§3.1–3.3) + curses (§4), and add thieves as the immediate follow-up.

> Build note. `EnemyMove` gains a `pilfer?: boolean`/`steal?` flag; stolen cards move to an
> enemy-held stash on the `EnemyInstance`; `checkWin`/flee resolves recovery vs. loss.

---

## 4. Encumbrance cards → Curses `[CHANGED v5]`

The fluid weight system **stays** (weight is still what tips a heavy haul over the thresholds — and
loot now feeds *both* the curse tiers *and* its own clutter card, so heavy treasure is doubly felt,
which is the entire point). What changes is that the injected cards stop being mild "burdens" and
become a distinct, **crippling Curse card type.**

- New `CardType` `'curse'`. Curses are **unplayable**, **un-removable except by shedding weight**
  (the live reconcile, renamed `syncEncumbrance`, still pulls them the instant you drop/throw/eat
  below a threshold), and they bite **harder** than v4's burdens. Fewer knobs, more teeth.

| Load | Tier | Curse (2×) | v5 effect — meaner than v4 |
|---|---|---|---|
| 0–49% | Light | — | — |
| 50–74% | **Encumbered** | **Aching Back** | Unplayable, **Retain**. While in hand: −1 hand size **and drains 1 energy each turn it sits.** A steady tax, not a one-off. |
| 75–99% | **Heavily Encumbered** | **Dead Weight** | Unplayable, **Retain**. On draw: **−2 energy** — and because it Retains, the hit can recur until you lighten. |
| 100%+ | **Overencumbered** | **Crushed** | Unplayable, **does NOT exhaust** (clogs until you drop weight). On draw: **skip your turn + take +50% damage this turn.** You can barely move under it. |

The split is deliberate: **curses are the abstract greed tax** (you're simply over capacity);
**loot cards are the concrete one** (these specific objects, in your hands). At a maximal haul your
hand is a wall of un-throwable Curses *and* precious, throwable Loot, with your real cards buried
underneath — and the only relief is to **jettison fortune.** Pillar 2 becomes a turn-by-turn,
in-combat decision, which is exactly where we want the greed knife.

> Build notes.
> - `CardType` adds `'curse'`. The three curse defs replace `sluggish`/`heavily_encumbered`/
>   `complete_exhaustion` (or are retuned in place), keeping `WEIGHT_TIERS` → cardId mapping.
> - `complete_exhaustion`'s "+50% damage taken this turn" is the long-promised penalty from v4 §3.3
>   — implement it for real here.
> - `syncBurdens` → `syncEncumbrance`: reconcile **both** the weight-tier curses **and** the
>   per-item loot cards live, in one pass, whenever the pack changes mid-fight.

---

## 5. Ripple effects to plan for `[engineering]`

These systems all move when §2–§4 land. Calling them out so the build isn't surprised:

- **`scripts/playtest.ts` (the harness is part of the spec).** It must learn the full **item→card**
  mapping (gear *plus* loot, crates, and aging consumables all emit cards), variable journey
  **length**, an AI that decides when to *throw* loot or *eat* a drawn consumable, the harsher
  **curse** effects, and pilfering attrition. The v4 balance curves (survival falls with greed;
  banked value climbs then turns over) are the targets, but **every number will shift** — re-tune
  from scratch against §6.
- **Deck/draw math is now the central tuning variable.** Gear + loot + consumables + crates + curses
  all add cards, so a fat bag is a fat, sometimes unwieldy deck. Revisit base-deck strength, hand
  size, and reshuffle so a *moderate* haul is tense-but-playable and only a *greedy* haul chokes you;
  make sure useful cards (heals, key attacks) aren't permanently buried. The single biggest tuning
  risk — lean on the harness.
- **The in-combat pack panel is largely retired.** Eat / throw are cards now (§3.3), so
  `combatScreen.ts`'s `combatPack` shrinks or goes away. Keep a minimal non-card path to **drop
  weight** mid-fight if the harness shows players need to shed a curse tier they can't otherwise
  reach (open question §8).
- **`buildDeck` / `types.ts` / `state.ts`.** New card types (`'loot'`, `'curse'`); loot/crate/
  consumable items all emit `sourceUid`-tagged cards; the item→card resolver reads the live stage;
  `ZoneDef` vs. per-run `length`; `Expedition.length`/`heading`.
- **`combat.ts`.** Unified `playItemCard`/`throwLoot`, the +50%-damage curse, pilfer resolution,
  `syncEncumbrance`. The grid/packing code in `state.ts` is **untouched** — packing stays.
- **`expedition.ts`.** Drop `turnBack`; nightfall only at the pin; embark takes (zone, length).
- **`src/screens/map.ts`.** Pin-drop overworld embark UI + radial spoke render. (Combat screen
  changes are mostly the *removal* of the pack panel.)
- **Onboarding / tutorial.** The first run must teach: drop a pin, you can't turn back, your loot is
  in your hand, throwing it costs you the gold. The current first-run polish (commit `9089d54`)
  should be revisited against the new flow.

---

## 6. Balance targets & the harness loop `[CORE — inherited from v4 §12]`

Unchanged in spirit; the bar moves because the mechanics do. After any `data.ts` change, run
`npm run playtest` and check:

1. **Greed slopes smoothly** — survival falls as the haul grows; banked value climbs into *greedy*,
   turns over at *reckless* (you choked on clutter and curses, or threw your fortune to live).
2. **Deaths are a night phenomenon** — ≥70% of deaths on the loaded walk home.
3. **Distance matters** — a far pin must out-reward a near one *and* out-kill it; the length dial
   should produce a clean risk/reward spread (the §2.4 bar).
4. **Loot clutter is felt, not fatal at low haul** — a 1–2 treasure run is tense; a max haul is a
   genuine "do I throw the chalice?" crisis. Measure hand-dilution and throw frequency.
5. **Curses cripple as advertised** — the 100% tier should show a sharp, measurable survival cliff,
   not a rounding error.

---

## 7. Suggested build order `[roadmap — when greenlit]`

1. **Item→card model + curses (§3.1–3.3, §4).** The headline fantasy: every item emits its card,
   loot throws, food eats/rots, curses cripple. Mostly `data.ts`/`state.ts`/`combat.ts` and harness
   work; the grid/packing code is untouched. Highest value, contained blast radius. Re-tune.
2. **Commit-to-the-journey (§2.3).** Tiny: remove `turnBack`, gate nightfall to the pin. Do early so
   the harness models the real loop.
3. **Length as the dial (§2.4)** — pending the open-question sign-off. Per-run length + scaling.
4. **The pin-drop overworld (§2.1–2.2).** The big UI lift: centered hub embark + radial render.
   Mechanically the same DAG, so it can land after the systems are proven on the existing track.
5. **Pilfering (§3.4).** The most additive piece; ship once the item→card model feels good.

Re-run `npm run playtest` after each step.

---

## 8. Open questions for sign-off

1. **§2.4 — does journey length scale risk & reward, or is it pacing only?** (Recommended: scales.)
2. **§3.2 — throw cost & damage curve.** Is `round(weight)` damage at 1 energy the right desperation
   knob, or should heavy treasures cost more energy to hurl? (Decide by harness.)
3. **§3.3 — do consumable cards get a Retain / always-castable treatment** so healing isn't pure
   draw-luck, or is drawing them the gate?
4. **§3.4 — pilfering in v5, or held as the immediate follow-up?**
5. **Do crates throw like loot, or are they too unwieldy to hurl** (clutter-only, drop-to-shed)?
6. **Does any of this retire the v4 weight bar UI,** or do we keep the bar *and* the cards as two
   readouts of the same greed?

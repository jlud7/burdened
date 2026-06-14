# Wanderer's Burden — GDD v5 (DRAFT / PROPOSED) — "The Long Way Home"

> **Status: DRAFT. Not yet built. Does NOT supersede [gdd-v4.md](gdd-v4.md) yet.**
> v4 remains the authoritative build spec until this direction is greenlit and implemented.
> This document is a *variant* exploring a sharper take on the game's founding fantasy. When it
> is approved and shipped it becomes v5 and supersedes v4; until then, treat it as a proposal.
>
> Lineage: [design-doc.md](design-doc.md) → [gdd-v2.md](gdd-v2.md) → [gdd-v3.md](gdd-v3.md) →
> [gdd-v4.md](gdd-v4.md) → **gdd-v5-draft.md (proposed)**.
>
> The long-horizon vision that grows out of this spec — the seeded hand-drawn overworld, the story
> (the sundering, Lacrima, the Caretaker), deepened town meta, cursed items, richer encounters, and
> badges-as-classes — is banked separately in [gdd-v6-vision.md](gdd-v6-vision.md), sorted by build
> horizon. This doc stays the focused, buildable-next core; that doc is the north star.
>
> **Decisions locked (2026-06-14):** build the **v5 core first** and validate on the harness before
> the bigger surface area; **defer the full radial overworld** — keep the simple pin → per-run spoke
> for now (the hand-drawn seeded world is a later [MID] pass); Lacrima will grant **"tainted" boons**
> (power with a subtle foreshadowing cost) when that system lands; the impending-raid day-clock is
> **deferred** (today's post-extract raid stays). Implementation underway on branch
> `claude/loot-encumbrance-journey-6xjlr9`, starting with the item→card model (§3) and curses (§4).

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
- Short floor and long ceiling are tuned by the harness (§7), same as zones are today.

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
  deck full of good-but-diluting cards. (Open question §9: do consumable cards get a Retain /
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

## 5. Prep tension — the loadout economy `[NEW v5]`

The stocking-up screen should feel like a **budget, not a buffet.** Today you grab the best of
everything and the best companion and walk out fully kitted. v5 makes **coin the master constraint
at prep**: hiring a companion, recharging a runestone, restocking spent consumables, and repairing a
raided building all draw from the same purse. You should leave town having made trade-offs —
deliberately under-equipped on *some* axis — and that under-equipping is what the run is about.

This also re-frames the meta loop: a successful haul doesn't just buy permanent buildings, it
**refills the consumable/charge/hire budget** the next run spends. Greed pays for greed.

### 5.1 Companions cost coin — cheap bodies to dear specialists `[CHANGED v5]`

- Hiring is **per-run, paid in coin**, on a clear **cheap → expensive** ladder. The free Kennel dog
  stays as the floor so a broke player still fields *something*.
- Companions split along two axes — **combat strength** and **utility (loot-hauling / abilities)** —
  and cost tracks both. You generally afford **one**, so the pick is a real fork.

| id | name | hire | hp | role | cards / grid |
|---|---|---|---|---|---|
| `dog` | Kennel Dog | free | 18 | weak free body | 2× Bite (4), Fetch |
| `vagabond` `[NEW]` | Vagabond | ~4g | 12 | **cheap loot-hauler** | small **2×2 bag grid**; 1× Flail (2) — feeble |
| `hound` | Hound | ~8g | 14 | cheap aggression | 2× Bite (4), Fetch |
| `cleric` | Cleric | ~14g | 16 | healer (dear) | 2× Minor Heal, Smite |
| `soldier` | Soldier | ~16g | 24 | tank front-liner (dear) | 2× Brace, Shield Bash |
| `mule` | Pack Mule | ~dear | 28 | premium hauler | +3×3 grid, +40 cap, the Cower curses |

- The **Vagabond** is the headline add you described: a scrawny youth who lugs a loot bag (a small
  companion-owned grid, so you carry *more*) but whose attacks are near-useless. Budget capacity, not
  muscle.
- Crucially, in the v5 card model **carrying capacity has a combat cost**: a hauler lets you grab more
  loot, and more loot is **more clutter cards** in the fight (§3). So "hire the Vagabond, grab
  everything" is not free power — you're trading a fighter for a fuller, more unwieldy deck. Capacity
  vs. power vs. coin, all in one decision.
- Companion-owned grids inherit v4 §4.3: if the companion is incapacitated mid-fight, **the loot in
  its bag is lost.** A cheap hauler is also a cheap *liability*.

### 5.2 Runestones — rare, and they run dry `[CHANGED v5]`

- Runestones become **rare finds**, not cheap shop stock — pulled from elite/event/crate drops and
  the occasional pricey special order, rather than sitting in the Apothecary's default inventory.
- Each runestone holds **charges** (e.g. 3). Its spell card can be cast up to that many times across a
  run; **each cast spends a charge.** At zero charges the runestone is **inert — it injects no card**
  — until **recharged back at the village**, a **coin sink** (the second sink you asked for).
- In the card model: a charged runestone injects its spell card; casting Exhausts the card for that
  combat and decrements a charge; at 0 it stops injecting entirely. Recharge between runs.
- Effect on prep & run: **magic is now metered and premium.** A fully-charged Fire Runestone is a
  rationed burst, not a card you spam — and topping it up competes with the potion/companion budget.
  Finding a *charged* runestone mid-run is a genuine windfall.

### 5.3 Wielded weapons — primary & secondary, swap on a good find `[CHANGED v5 — realizes v4 §3.1]` `[BUILT]`

- A weapon grants its cards **only while wielded.** You can wield up to **two** at once — a
  **primary and a secondary** (`MAX_WIELD = 2`). A weapon merely **stored in the grid injects no
  cards** — it's dead weight you're hauling home to sell, or a backup.
- **Non-weapon gear is unchanged:** shields, runestones, charms still grant their cards from the grid
  (and most things you pick up still become cards — §3). The wield gate is **weapons-specific**, per
  the design call: equipped weapons grant cards, inventory weapons don't.
- **Default wield:** carried weapons auto-fill free wield slots, so a packed sword works out of the
  box (no silent dead weapon). The gate only bites once you carry a **third** weapon — the extra is
  haul-weight until you swap.
- **Swap between nodes** (never mid-combat) — and in town: wield a found weapon and the older one is
  sheathed to make room. This is the **power-up-along-the-run** lever: find an Iron Sword at dusk,
  wield it for the night, haul the Simple Sword home to sell.
- **Weight still differentiates** a heavier wield: a Great Blade's big cards come with a heavier,
  darker night — picking it up is choosing a harder walk home.
- *Implemented & then superseded by §5.5:* the wield gate moved from an in-grid toggle to real
  Equipment slots — equipping a weapon in Primary/Off-hand IS "wielding" it.

### 5.5 The Equipment panel — gear lives outside the grid `[BUILT]`

- Equipment sits in **four dedicated slots outside the packing grid: Primary Weapon · Off-hand
  (weapon or shield) · Armor · Badge.** Only **slotted** gear grants its cards. This cleanly separates
  **build** (Equipment) from **haul** (the grid is now purely loot, food, and utility like torch/runes).
- **Weight still counts.** Equipped gear no longer eats grid *cells*, but its weight is still part of
  your carried total — a Warhammer in the Primary slot still makes for a brutal night. (Design call,
  2026-06-14: keeps the weight-vs-greed tension fully intact.)
- **Drag & drop** in town: drag gear from the Stash into a slot (or slot→slot to swap); drag a slotted
  item back to the Stash, or click it, to unequip. On the road, tapping a found piece field-equips it
  (displacing the old one to the pack). Picked-up gear auto-equips into any empty slot.
- *Implemented:* `EquipSlot` type, `grid: 'equip'` + `ItemInstance.slot`; `slotsFor`/`equipItem`/
  `unequipItem`/`fieldEquip`/`reconcileEquip` in `state.ts`; `buildDeck` grants cards only for slotted
  equipment; HTML5 DnD wired through `bindRoot`; Equipment panel in the village; field-equip strip on
  the map; starting loadout pre-equipped. Utility gear (torch, runestones) stays in the grid.
- Because a stored backup is pure weight, **carrying two weapons is itself a greed choice** — and the
  swap means a hard fight can *arm you* for the dark, exactly the "I earned this, now I'm ready"
  feeling you're after.

### 5.4 Player-like enemies `[NEW v5]`

Broaden the bestiary beyond monsters with **people who want what you have** — richer thematically and
mechanically synergistic with everything above:

| id | name | reads as | hook |
|---|---|---|---|
| `cutpurse` `[NEW]` | Cutpurse | nimble thief | low HP; **pilfers a loot card** (ties to §3.4) then flees — kill it to recover. |
| `deserter` `[NEW]` | Deserter | ex-soldier | blocks then strikes; **drops a wieldable weapon/shield** (feeds the §5.3 swap). |
| `highwayman` `[NEW]` | Highwayman | toll-taker | "pay gold or fight"; hits hard, drops coin. |
| `rival` `[NEW]` | Rival Wanderer | a mirror of you | wields a weapon archetype, **carries loot**; drops gear + loot. |

- They reinforce v5's themes: the Cutpurse *is* the pilfer-fear made flesh; the Deserter and Rival
  feed the mid-run weapon upgrade; the road feels **populated**, not a monster gauntlet.
- Humanoid foes can run the player's own systems (block, weapon patterns, even hurling loot), so they
  read as "player-like," and their drops are a big part of the run's power-up economy.

---

## 6. Ripple effects to plan for `[engineering]`

These systems all move when §2–§5 land. Calling them out so the build isn't surprised:

- **`scripts/playtest.ts` (the harness is part of the spec).** It must learn the full **item→card**
  mapping (gear *plus* loot, crates, and aging consumables all emit cards), variable journey
  **length**, an AI that decides when to *throw* loot or *eat* a drawn consumable, the harsher
  **curse** effects, and pilfering attrition. The v4 balance curves (survival falls with greed;
  banked value climbs then turns over) are the targets, but **every number will shift** — re-tune
  from scratch against §7. It must also reflect the **prep budget** (§5): the AI should buy/recharge/
  hire within a coin allowance, not assume a free full kit.
- **Prep economy (§5).** `SidekickDef` gains a real `cost` ladder and a **Vagabond** with a small
  companion-owned grid (re-using the v4 §4.3 "lose the bag if incapacitated" rule). Runestones gain
  `ItemInstance.charges` + a **village recharge** action (coin sink) and move from shop stock to drop
  pools. The **Main Hand** becomes a real equipped slot (`G.equipped.mainhand`): `buildDeck` grants
  weapon cards **only** from it, stored weapons grant none, and `expedition.ts` gets a **swap-at-node**
  action. New **player-like** `EnemyDef`s (Cutpurse/Deserter/Highwayman/Rival) with weapon/coin drops
  and the pilfer flag.
- **Deck/draw math is now the central tuning variable.** Gear + loot + consumables + crates + curses
  all add cards, so a fat bag is a fat, sometimes unwieldy deck. Revisit base-deck strength, hand
  size, and reshuffle so a *moderate* haul is tense-but-playable and only a *greedy* haul chokes you;
  make sure useful cards (heals, key attacks) aren't permanently buried. The single biggest tuning
  risk — lean on the harness.
- **The in-combat pack panel is largely retired.** Eat / throw are cards now (§3.3), so
  `combatScreen.ts`'s `combatPack` shrinks or goes away. Keep a minimal non-card path to **drop
  weight** mid-fight if the harness shows players need to shed a curse tier they can't otherwise
  reach (open question §9).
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

## 7. Balance targets & the harness loop `[CORE — inherited from v4 §12]`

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

## 8. Suggested build order `[roadmap — in progress]`

1. **✅ DONE — Item→card model + curses (§3.1–3.3, §4).** The headline fantasy: every item emits its
   card, loot throws, food eats/rots, curses cripple. Built; grid/packing untouched. Harness
   modeling + retune still pending (it remains a conservative floor).
2. **✅ DONE — Wielded weapons + swap (§5.3).** Pairs naturally with the card model
   and immediately makes good weapon finds matter.
3. **✅ DONE — Commit-to-the-journey + choose length (§2.3, a first cut of §2.4).** Removed early
   `turnBack`; night falls only at the path's end. Added an embark **journey-length picker**
   (Short / Standard / Long, relative to each zone's baseline, clamped 3–9 cols) so committing to the
   road is the player's own greed call. Length currently = node count only; risk/reward *scaling*
   (the full §2.4) is still the open question.
4. **✅ DONE — Prep economy (§5.1–5.2).** Companion cost ladder + the Vagabond (cheap loot-hauler,
   +25 capacity, feeble Flail); runestone **charges** (3) that gate the spell card and **recharge for
   coin** at the village (gated behind the Apothecary for now; the Hermit's Hut is the later home).
   Rarity/drop-pool changes for runes still pending. Re-tune the meta loop once the harness models it.
5. **✅ DONE (first pass) — Player-like enemies (§5.4).** Cutpurse (its Snatch pilfers a loot card out
   of the fight — §3.4) and Deserter (guards then strikes, drops a wieldable Club). Highwayman/Rival
   and permanent-theft-on-flee are follow-ups.
6. **Length *scaling* (§2.4)** — pending the open-question sign-off. Make a far pin out-reward AND
   out-kill a near one (loot density + night length), beyond just node count.
7. **The pin-drop overworld (§2.1–2.2).** The big UI lift: centered hub embark + radial render.
   Mechanically the same DAG, so it can land after the systems are proven on the existing track.

Harness modeling of the v5 mechanics (item-card clutter, harsher curses, the wield cap) + a full
retune is the cross-cutting task before steps 4–6 get balanced numbers.

Re-run `npm run playtest` after each step.

---

## 9. Open questions for sign-off

1. **§2.4 — does journey length scale risk & reward, or is it pacing only?** (Recommended: scales.)
2. **§3.2 — throw cost & damage curve.** Is `round(weight)` damage at 1 energy the right desperation
   knob, or should heavy treasures cost more energy to hurl? (Decide by harness.)
3. **§3.3 — do consumable cards get a Retain / always-castable treatment** so healing isn't pure
   draw-luck, or is drawing them the gate?
4. **§3.4 — pilfering in v5, or held as the immediate follow-up?**
5. **Do crates throw like loot, or are they too unwieldy to hurl** (clutter-only, drop-to-shed)?
6. **Does any of this retire the v4 weight bar UI,** or do we keep the bar *and* the cards as two
   readouts of the same greed?
7. **§5.2 — runestone recharge currency:** pure coin (the sink you asked for), essence (ties to the
   magic economy), or coin with an essence discount? And how many charges per stone?
8. **§5.3 — do we standardize *all* main weapons to exactly 3 cards,** or let heavy weapons keep
   fewer-but-bigger cards (e.g. Great Blade = 2× big) and only target ~3 as the norm?
9. **§5.1 — is one companion per run the right cap,** or should deep-pocket runs field two (a fighter
   *and* a hauler) as a late-meta luxury?

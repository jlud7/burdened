# Wanderer's Burden — v6 Vision: "The Living World" (HORIZON / NORTH STAR)

> **Status: NORTH STAR — not a build spec.** This is the long-horizon vision banked from design
> discussion, deliberately bigger than any single build. The buildable near-term spec remains
> [gdd-v5-draft.md](gdd-v5-draft.md); this is where that world grows into a full game. Every system
> here carries a horizon tag — **[NEAR]** (build soon, slots onto the v5 core), **[MID]** (a real new
> system, after the core proves out), **[FAR]** (large / endgame / narrative spine). Story is
> *provisional canon* — to be expanded into a full bible later. If any of it threatens the validated
> loop, the loop wins.

---

## 0. Honest scope note (read this first)

You asked me to flag if scope is running away — so, plainly: today's ideas move us from "a sharper
v5" to "the entire game, including its ending." That is a *good* thing to have written down. But if we
tried to build it all at once we'd stall, and the proven core would rot while we chased the horizon.
So this doc banks everything and sorts it. Recommended **cut line:**

- **Build now — the v5 core** (already spec'd in gdd-v5-draft): item→card model, curses, main-hand
  swap, prep economy, committed journeys.
- **Build next [NEAR]:** the light battle-position swap (§7), cursed items (§8), the between-node
  party panel (§6), a first wave of richer encounters (§9), badge appearance + class-feel (§10), the
  Inn & Hermit's Hut (§11).
- **Build after [MID]:** the hand-drawn seeded overworld + biome-themed pins (§4), watchtower tiers &
  Covering Fire (§11), impending/telegraphed raids (§5), the Lacrima collectible + the Tower (§3, §11).
- **Build last [FAR]:** persistent open-world exploration (§4), the full Caretaker arc & final boss
  (§1–§2), quest/bounty-gated badges (§10).

Nothing here is rejected — it's queued. Dial any of it back and I'll re-sort the horizons.

---

## 1. The world — sundered islands & the World Rend `[story / FAR]`

- The world is **sundered**: shattered into **floating islands** that drift in the sky, ranging from a
  single tiny town to whole continents.
- The **World Rend**: long before the present, a **primordial blade of legend** cleaved the world.
  From that wound the world **bleeds its lifeblood** — and leaks **Lacrima**, "world tears," into the
  land.
- Since the sundering, **monsters** walk the islands: things that came through the wound, or local
  flora and fauna **morphed** into monsters. (This is the in-world reason your quiet woods are full of
  teeth — diegetic cover for the bestiary.)
- **Tone guardrail — not arcane horror.** Eerie, melancholic, storybook. Uncanny, not Lovecraftian.
  The hand-drawn warmth holds even at the dark beats; restraint over gore.

## 2. The Caretaker — the kind old man who is the true boss `[story / FAR]`

- The town has a **Caretaker**: gentle, harmless-looking, kind. The player is never told what he is.
- He asks you to bring **Lacrima** to power an **ancient artifact** in town — a **decrepit arcane
  tower** carved with runes. Deliver more, and the runes **begin to glow.**
- **The reveal (true final fight):** the Caretaker is an old man who **consumed Lacrima** — thought to
  be lethal — survived, and was left with an **overwhelming hunger** for it. Once you've gathered
  enough, he **thanks you for your service** and **morphs**: his eyes **glow**, he **levitates**
  slightly off the ground. Restrained and uncanny — *not* a gore-beast.
- **Design weight of this:** the whole meta-progression — collecting Lacrima to "help the town" — is a
  slow, unwitting march toward **feeding the final boss.** The twist recontextualizes every run you've
  played. That's the spine the long game hangs on.

## 3. Lacrima — the meta-currency you don't understand yet `[system / MID]`

- **Lacrima** is a **weightless meta-progression collectible** — a **purple, ooze-like substance.** You
  gather it without knowing what it is.
- **Sources:** **springs** welling out of the earth — sometimes appearing **after a boss fight**, or at
  **random overworld locations** (a reason to wander off the obvious path).
- **Sink (for now):** feed it to **the Tower** (the Caretaker's artifact, §11). The runes glow brighter
  as your total climbs — a diegetic progress bar that is *also* foreshadowing.
- It sits **apart from** the existing Gold / Wood / Stone / Essence / Memories economy: Lacrima is the
  *story* currency, gated to the Tower track, not general upkeep.
- **Decision point:** does Lacrima **also grant power** (spend at the Tower for permanent boons), or is
  feeding it **purely narrative** until the reveal? *Recommend small permanent boons* — so the player
  is mechanically **complicit in arming their own final boss**, which makes the twist land harder.

## 4. The overworld — a hand-drawn, seeded, semi-open world `[system / MID → FAR]`

Deepens gdd-v5 §2. The pin-drop becomes exploration of a believable, persistent place.

- **Look:** a **hand-drawn map** in the established risograph / storybook style — parchment, ink
  linework, the muted palette. Not a node-graph; *a map you'd find folded in a drawer.*
- **Seeded once, like Terraria:** the overworld is **randomly generated and seeded at first play**,
  then **persistent for that save.** Your town sits on its island; biomes and regions surround it.
- **Drop the pin anywhere — the place decides the danger:**
  - Pin an **open field** → basic nodes (forage, the odd weak foe): a quiet payday.
  - Pin a **forest** → you might march into a **goblin war camp**: rich and deadly.
  - The **region you point at sets the enemy/loot/elite tables and the Apex**; **distance** sets length
    and scaling (v5 §2.4). *Where* and *how far* become two independent greed dials.
- **The feel:** genuine open-world **exploration in a deckbuilder/roguelike** — which, as you noted, is
  a form we haven't really seen. You pick a destination on a living map, not "Dungeon B" off a list.
- **Reconciling with v5:** two layers. The **macro world is persistent & seeded** (regions, biomes,
  fixed landmarks you come to know); the **micro path** — the spoke of nodes out to your pin — still
  **generates per-run.** A durable world, fresh routes through it.
- **Decision point — how persistent is exploration?** *The single biggest architecture call in this
  whole doc.*
  - (a) **Layout persists, path regenerates every run.** Lightest; the map is a flavorful chooser.
  - (b) **Discovered regions/landmarks unlock and stay revealed** (fog of war that stays lifted).
    *Recommended* — a known, opening world without the weight of (c).
  - (c) **Full persistent traversal** — you physically extend your town's reach across islands over
    many runs. The richest, and by far the most expensive. **[FAR]**

## 5. Impending raids — trouble you can learn to see coming `[system / MID]`

Reworks v4/v5 raids from a post-extract dice-roll into **scheduled, telegraphed events.**

- Raids become **impending events** on a town **timeline**: they're coming regardless of whether you
  see them. Hauling heavy heat home still *feeds* them (more/worse raids).
- **Unseen by default.** Upgrading the **Watchtower** lets you **see raids coming, with X days'
  heads-up** — higher tiers give more warning and eventually composition/strength.
- This promotes the Watchtower from "reveal map nodes" to a **strategic-foresight** building and gives
  raids **counter-play**: bank and fortify, hire defenders, or risk one more sortie before they hit.
- **Decision point:** does "days" imply a real **day/calendar clock** (each run advances time)?
  Introducing time-between-runs is a meaningful new system — worth it for the foresight loop, but
  confirm we want the calendar before we build to it.

## 6. Between nodes — the party & camp panel `[system / NEAR]`

Replaces the thin current map panel with a **party view** for the calm moments on the road:

- See **the Boy and the companion** side by side, each with **their own bag/inventory grid.**
- **Swap their positions** (front/back — feeds the light positioning model, §7).
- **Use/consume items** from either bag — bandage, apple, bread, potion — for healing and upkeep
  between fights (the quiet-moment counterpart to the in-combat item cards of v5 §3.3).
- **Swap the Main Hand** (v5 §5.3) and re-pack here.
- This is where the party reads as **people**, not a stat block — and where most non-combat item use
  lives.

## 7. Battle positioning — kept deliberately light `[system / NEAR]`

You've said positioning isn't the star, so it stays **spice, not the entrée** (the deliberate opposite
of Darkest Dungeon's positioning-is-everything):

- **Always swap** the Boy's and companion's positions for **1 energy** — unless one is **Pinned** or
  **Rooted.**
- **Some attacks force a swap:** e.g. **Shove** (a cheap basic that knocks an enemy out of position),
  and a few enemy moves that disrupt *your* formation.
- Front absorbs the bulk of "party" attacks and back-row gates melee (inherit v4 rows) — but we **add
  no further positioning rules.** A light tactical wrinkle, and no more. It should *never* become the
  primary battle driver.

## 8. Cursed items — the card that begs to be played `[system / NEAR]`

A standout in-combat mechanic, and a clean extension of v5's item→card model:

- **Cursed items are very rare finds.** They inject **powerful / unusual cards** — *and* a **"cursed
  item" card** named for the item (a Ring → **Cursed Ring**).
- The curse card **compels you to play it.** UI: a **purple glow** and a **jitter / writhe** animation —
  it visibly *wants* out.
- **Play it →** it **hurts you** (HP loss, a debuff, or unblockable "absolute" damage).
- **Don't play it that turn →** it **auto-plays at end of turn, with the negative effect doubled.** So
  every turn you carry the relic is a squeeze: *take the small bite, or eat the big one.*
- The fantasy: a relic too powerful to simply set down mid-fight, exacting its price each round. Pairs
  with the greed knife — you may *want* to drop the cursed item to be free of it, but its power is so
  good you keep bleeding for it.
- **Build note:** extends the curse card type (v5 §4) with a `compel` / auto-play-at-EOT behavior and a
  doubling-on-neglect; tie the card to its `sourceUid` so dropping the item clears it.

## 9. Encounters — a living, interactive road `[system / NEAR → MID]`

You want agency and a world that feels alive. Broaden the v3/v4 "?" event system into a large,
**item-and-companion-interactive encounter catalog.** Banked examples:

- **Injured traveler / broken cart.** Spend an item (a **bandage**, food) to help → reward / goodwill;
  or walk on. *Item-gated kindness.*
- **The runestone-eyed statue (very rare).** A statue with **two runestone eyes**; take the **left or
  the right** — and the act wakes a **Stone Guardian** that turns **the eye you didn't take** against
  you. An identity choice plus a themed fight.
- **Freshly-turned soil.** **Dig** if you carry a **shovel** (or brought the **Hound**) → buried loot.
  *Rewards specific kit / companions.*
- **Defend nodes.** A **farmer or traveler** needs protection → a fight on their behalf for reward /
  reputation.
- **Ambush / scouting-party nodes.** An enemy that tries to **flee after X turns**; if it **escapes,
  the next node becomes its miniboss** (it warned its friends). Race-the-clock combat with map stakes.
- **Peaceful field nodes.** Drop your pin on an empty field to **harvest wheat / vegetables in peace** —
  but the **night walk home still finds you** (bandits, goblins). Calm, with a tax.
- **Principle:** *not everything is combat.* Encounters should reward **what you brought** (items,
  companions, badges) and offer real choices, so the road feels authored, reactive, and alive.

## 10. Badges as classes — juice the identity system `[system / NEAR → MID]`

Make badges the closest thing to RPG classes — with more freedom than a rigid class system:

- **Appearance:** a worn badge **recolors the Boy's outfit** (palette swap for now) — identity visible
  at a glance.
- **Playstyle-defining:** badges **alter playstyle like classes** (v4 §6d transforms + passives), but
  with room to do more — e.g. the **Officer's Badge** *enhances any **soldier-type companions*** you
  hire (buffs their cards / HP), a synergy a fixed class list couldn't express.
- **Unlock-gated:** some badges are **locked behind specific encounters / interactions** now, and later
  behind a **quest / bounty** system — earning a badge becomes a goal, not a shop default.
- Net: badges stay "one per run = your build," but gain **visible identity, companion synergies, and
  acquisition stories.**

## 11. Town, deepened — buildings, upkeep & the Tower `[system / NEAR (Inn, Hermit) → MID (tiers, Tower)]`

Extends v4 §11 / v5 §5. The town becomes a place you invest in *and must maintain.*

- **Watchtower — multi-tier `[MID]`.** Upgradable repeatedly. Example tier: bring **3 bows + coin + a
  Marksman's Badge** → **archers man the tower**; while you fight **near town** you have a **% chance to
  draw "Covering Fire"** — a card that hits **all enemies** for ranged damage **+ Bleed.** Higher tiers
  unlock raid foresight (§5) and stronger town cards.
- **The Inn — rest & upkeep `[NEAR]`.** **Resting costs coin.** **Not resting** between runs **lowers the
  player's HP and weight/carrying capacity** (fatigue). A recurring coin sink and a reason the haul
  must keep paying: *you raid to afford to rest so you can raid.*
- **The Hermit's Hut — recharge runestones `[NEAR]`.** The in-world home of v5 §5.2 runestone recharge
  (coin sink): a reclusive old caster who tops up your stones.
- **The Tower (the Caretaker's artifact) `[MID / story]`.** The **Lacrima sink** (§3): deliver Lacrima,
  watch the runes glow. Mechanically the meta-progression spine that — unknown to the player — builds
  toward the §2 reveal.
- The v4 buildings (Blacksmith / Apothecary / Kennel / Forge / Shrine / Tinkerer) carry over.

## 12. Decision points worth your steer (gathered)

The calls that most change what we build:

1. **§4 — persistence of the open world:** regenerate-path-only / discovered-regions-persist / full
   traversal? *(Recommend the middle.)* The biggest architectural decision in this doc.
2. **§5 — do we introduce a day/calendar clock** so raids can be "X days out"?
3. **§3 — does Lacrima grant power** (permanent boons), or stay **purely narrative** until the reveal?
   *(Recommend small boons — makes the player complicit.)*
4. **Scope / cut line (§0):** happy to build the v5 core first and treat §4–5, the Tower, and the
   Caretaker arc as MID/FAR — or is there a piece you want pulled forward into the near-term?
5. **Tone:** confirm the **"eerie storybook, not arcane horror"** guardrail across all of it.

## 13. What this does NOT change

The v5 core (item→card, curses, main-hand, prep economy, committed journeys) and the validated v4
combat/loop stand. This is the world they live in, growing outward — not a rewrite. Where the horizon
and the proven loop ever conflict, the loop wins.
</content>

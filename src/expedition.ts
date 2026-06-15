import { DESTINATIONS, SIDEKICKS, MULE_COST, ITEMS, ENEMIES } from './data';
import {
  G, generateExpedition, isNight, pick, rand, weightedPick, regenerateReturn, extract,
  spawnItem, autoPlace, destroyItem, perish, save, nodeById, reachable,
  consume, healPlayer, ageConsumables, carried,
} from './state';
import type { MapNode } from './types';
import { startCombat } from './combat';
import { startRaid } from './raid';
import { rerender } from './router';

export interface LootEntry {
  itemId: string;
  state: 'pending' | 'taken' | 'left' | 'noroom';
  /** the pack had to be rearranged to fit it */
  repacked?: boolean;
}

export let currentOffer: { title: string; entries: LootEntry[] } | null = null;
export let noteText: string | null = null;
export let packOpen = false;

export function togglePack() {
  packOpen = !packOpen;
  if (!packOpen) pendingDropUid = null;
  rerender();
}

export function setNote(t: string | null) {
  noteText = t;
}

// ---------- embark / movement ----------

export function embark(destId: string, sidekickId: string | null, mule: boolean, cols?: number) {
  let cost = 0;
  if (sidekickId) cost += SIDEKICKS[sidekickId].cost;
  if (mule) cost += MULE_COST;
  if (G.resources.gold < cost) return;
  G.resources.gold -= cost;
  G.expedition = generateExpedition(destId, sidekickId, mule, cols);
  currentOffer = null;
  noteText = null;
  packOpen = false;
  pendingDropUid = null;
  currentEvent = null;
  campfireTending = false;
  G.screen = 'map';
  save(); // persists nothing mid-run, but locks in the gold spend if they refresh
  rerender();
}

export function currentNode(): MapNode | null {
  const exp = G.expedition!;
  return exp.pos >= 0 ? nodeById(exp.pos) : null;
}

/** the current node no longer demands anything — travel is open */
export function nodeResolved(): boolean {
  const node = currentNode();
  return !node || node.cleared || node.corrupted;
}

/** step to a connected node (out by day, back by night) */
export function moveTo(nodeId: number) {
  const exp = G.expedition!;
  if (!nodeResolved() || currentOffer) return;
  if (!reachable().some((n) => n.id === nodeId)) return;
  exp.pos = nodeId;
  noteText = null;
  currentEvent = null;
  campfireTending = false;
  const node = nodeById(nodeId);

  // both legs resolve a node the same way; the night map is just fresh, fogged encounters
  if (!node.cleared && (node.type === 'combat' || node.type === 'elite')) {
    fightNode({ elite: node.type === 'elite' });
  } else if (exp.returning && !node.cleared) {
    noteText = 'You step into the dark, not knowing what waits.';
  }
  rerender();
}

/** flip day to night the moment there's nothing deeper to walk toward */
function maybeNightfall() {
  const exp = G.expedition!;
  if (exp.returning) return;
  const node = currentNode();
  if (node && node.col === exp.cols - 1 && node.cleared) {
    exp.returning = true;
    regenerateReturn(); // the way back is a fresh, fogged night gauntlet (GDD v6)
    noteText = 'This is as deep as the path goes. Night falls — and the road home is not the one you walked in on.';
  }
}

/** the last step: from a first-column node into the village */
export function stepHome() {
  const exp = G.expedition!;
  const node = currentNode();
  if (!exp.returning || !node || node.col !== 0 || !nodeResolved()) return;
  const heat = extract();
  if (heat != null) startRaid(heat);
  rerender();
}

// ---------- node resolution ----------

function destDef() {
  return DESTINATIONS[G.expedition!.destId];
}

/**
 * Day pack size, weighted so the early game isn't a coin-flip into a brutal triple (GDD v5 tuning):
 * singles near the village, pairs grow with depth, and 3-enemy packs only appear once you're a couple
 * nodes deep AND past your first run — and even then they ramp from rare to ~1-in-5.
 */
function dayPackSize(): number {
  const exp = G.expedition!;
  const node = currentNode()!;
  const lastCol = Math.max(1, exp.cols - 1);
  const depthPct = (node.col / lastCol) * 100; // 0 at the doorstep → 100 at the end
  const roll = rand(100); // 0..99
  const allowTriple = node.col >= 2 && G.runsCompleted >= 1;
  const tripleChance = allowTriple ? Math.min(20, Math.max(0, depthPct - 25) * 0.4) : 0;
  if (roll < tripleChance) return 3;
  const doubleChance = 22 + depthPct * 0.45; // pairs get more common deeper in
  return roll < tripleChance + doubleChance ? 2 : 1;
}

function fightNode(opts: { elite?: boolean } = {}) {
  const dest = destDef();
  const exp = G.expedition!;
  const node = currentNode()!;
  // a pack of enemies (GDD v4 §4.1) — elites and bosses come alone
  let enemyIds: string[];
  if (opts.elite) {
    const boss = node.col === exp.cols - 1 && dest.finaleBoss ? dest.finaleBoss : pick(dest.elites);
    enemyIds = [boss];
  } else if (isNight()) {
    const count = 1 + rand(2); // 1-2 on the dark road home
    enemyIds = Array.from({ length: count }, () => pick(dest.nightEnemies));
  } else {
    const count = dayPackSize(); // weighted: gentle near home and early, packs build with depth
    enemyIds = Array.from({ length: count }, () => pick(dest.enemies));
  }
  startCombat(enemyIds, {
    elite: opts.elite,
    onWin: () => {
      node.cleared = true;
      G.screen = 'map';
      ageConsumables(); // food ages by battles fought
      const drops: string[] = [];
      let title: string;
      if (opts.elite) {
        exp.heat += dest.finaleBoss === enemyIds[0] ? 2 : 1;
        drops.push(dest.eliteReward);
        title = 'Its hoard is yours — if you can carry it.';
      } else if (isNight()) {
        drops.push(weightedPick(dest.lootTable).itemId);
        title = 'It falls. The dark gives up what it took.';
      } else {
        drops.push(weightedPick(dest.lootTable).itemId);
        title = 'Spoils of the fight.';
      }
      // each enemy in the pack rolls its own bonus drop
      for (const eid of enemyIds) {
        const enemy = ENEMIES[eid];
        if (enemy.drop && Math.random() < enemy.drop.chance) drops.push(enemy.drop.itemId);
        if (enemy.essence) drops.push('essence_vial');
      }
      openOffer(title, drops);
      maybeNightfall();
    },
  });
}

export function gatherHere() {
  const node = currentNode()!;
  node.cleared = true;
  openOffer('You gather what you can.', [weightedPick(destDef().gatherTable).itemId]);
  maybeNightfall();
  rerender();
}

export function openTreasure() {
  const node = currentNode()!;
  node.cleared = true;
  const t = destDef().lootTable;
  openOffer('A cache, half-buried.', [weightedPick(t).itemId, weightedPick(t).itemId]);
  maybeNightfall();
  rerender();
}

export function skipNode() {
  currentNode()!.cleared = true;
  noteText = 'You leave it be.';
  currentEvent = null;
  campfireTending = false;
  maybeNightfall();
  rerender();
}

// ---------- "?" events: scenarios with choices (GDD v3 §4) ----------

export interface EventChoice {
  label: string;
  hint?: string;
  enabled?: () => boolean;
  run: () => string;
}
export interface EventDef {
  text: string;
  choices: EventChoice[];
}

const runestones = ['fire_runestone', 'frost_runestone', 'dark_runestone'];

const EVENTS: EventDef[] = [
  {
    text: 'A beggar huddles by the path, eyeing your pack. "Spare a bite, and I\'ll spare a secret."',
    choices: [
      {
        label: 'Give an Apple',
        hint: 'he trades you a runestone',
        enabled: () => carried().some((i) => i.itemId === 'apple'),
        run: () => {
          const apple = carried().find((i) => i.itemId === 'apple')!;
          destroyItem(apple.uid);
          openOffer('He presses a cold stone into your hand.', [pick(runestones)]);
          return 'He devours the apple, core and all.';
        },
      },
      { label: 'Ignore him', run: () => 'He watches you go, saying nothing.' },
    ],
  },
  {
    text: 'A forgotten shrine hums under the moss. Coins glint in the offering bowl.',
    choices: [
      { label: 'Kneel a moment', hint: 'heal 8', run: () => `Warmth spreads through you. Healed ${healPlayer(8)} HP.` },
      {
        label: 'Pry out the offerings',
        hint: 'take the coins',
        run: () => {
          openOffer('The shrine goes quiet.', ['coin_bag']);
          return 'You feel watched all the same.';
        },
      },
    ],
  },
  {
    text: 'A snare, hidden well. It bites your ankle before you cut free.',
    choices: [
      {
        label: 'Cut yourself loose',
        run: () => {
          G.hp -= 6;
          return 'Lost 6 HP. The rope was new — someone hunts these woods.';
        },
      },
    ],
  },
  {
    text: 'A hollow stump, and inside — someone\'s stash, long abandoned.',
    choices: [
      {
        label: 'Take it',
        run: () => {
          openOffer('Finders keepers.', ['coin_bag']);
          return 'Whoever hid it isn\'t coming back.';
        },
      },
      { label: 'Leave it be', run: () => 'Maybe they\'ll return for it. Maybe.' },
    ],
  },
  {
    text: 'A peddler hurries the other way, half his wares abandoned. "Take it off my hands — ten gold, no questions."',
    choices: [
      {
        label: 'Pay 10 gold',
        hint: 'an unopened Ornate Box',
        enabled: () => G.resources.gold >= 10,
        run: () => {
          G.resources.gold -= 10;
          openOffer('He doesn\'t look back.', ['ornate_box']);
          return 'No questions, then. It\'s heavy.';
        },
      },
      { label: 'Wave him on', run: () => 'Whatever he\'s running from, you\'re walking toward it.' },
    ],
  },
  {
    text: 'A fox, caught in an old snare, gnaws at the cord and watches you with bright, wary eyes.',
    choices: [
      {
        label: 'Free it',
        hint: 'it might lead you somewhere',
        run: () => {
          openOffer('It darts off — then stops, looking back, where the brush hides a small chest.', ['small_chest']);
          return 'The fox slips into the trees.';
        },
      },
      { label: 'Leave it be', run: () => 'Not your problem. It watches you walk on.' },
    ],
  },
  {
    text: 'Mushrooms ring a flat stone, faintly glowing. Some you know. Some you don\'t.',
    choices: [
      {
        label: 'Eat a handful',
        hint: 'heal 10 — probably',
        run: () => {
          if (Math.random() < 0.6) return `Earthy and restorative. Healed ${healPlayer(10)} HP.`;
          G.hp -= 7;
          return 'The wrong ones. Your gut twists — lost 7 HP.';
        },
      },
      {
        label: 'Pocket a few',
        hint: 'carry them out',
        run: () => {
          openOffer('You wrap them carefully.', ['berries']);
          return 'Maybe someone back home knows which is which.';
        },
      },
      { label: 'Step around them', run: () => 'Best not. You move on.' },
    ],
  },
  {
    text: 'A courier, days dead, satchel still buckled. The wax seal is official.',
    choices: [
      {
        label: 'Take the satchel',
        hint: 'coin, and questions',
        run: () => {
          openOffer('Coins, and a letter you won\'t read.', ['coin_bag', 'coin_bag']);
          return 'Someone was waiting on this delivery. Not anymore.';
        },
      },
      { label: 'Leave the courier in peace', run: () => 'You say a word over them and walk on. It\'s the decent thing.' },
    ],
  },
  {
    text: 'The fog thickens. A figure stands just off the path — too still to be living.',
    choices: [
      {
        label: 'Approach it',
        hint: 'a gift, or a wound',
        run: () => {
          if (Math.random() < 0.5) {
            openOffer('Cold fingers press a stone into your palm.', [pick(runestones)]);
            return 'It was only waiting to give this away.';
          }
          G.hp -= 8;
          return 'It turns toward you — wrongly — and you flee. Lost 8 HP.';
        },
      },
      { label: 'Keep to the path', run: () => 'You don\'t look back. The fog closes over it.' },
    ],
  },
];

export let currentEvent: EventDef | null = null;

export function investigate() {
  currentEvent = pick(EVENTS);
  rerender();
}

export function chooseEvent(idx: number) {
  if (!currentEvent) return;
  const choice = currentEvent.choices[idx];
  if (!choice || (choice.enabled && !choice.enabled())) return;
  const node = currentNode()!;
  node.cleared = true;
  const result = choice.run();
  currentEvent = null;
  if (G.hp <= 0) {
    perish();
    rerender();
    return;
  }
  noteText = result;
  maybeNightfall();
  rerender();
}

// ---------- campfire: rest, or tend provisions (GDD v3 §4) ----------

export let campfireTending = false;

export function campRest() {
  const node = currentNode()!;
  node.cleared = true;
  const healed = healPlayer(12);
  noteText = `You sleep an hour by the embers. Healed ${healed} HP.`;
  maybeNightfall();
  rerender();
}

export function campTendList() {
  campfireTending = true;
  rerender();
}

/** items the campfire can improve: raw meat to cook, aging food to refresh */
export function tendable() {
  return carried().filter((i) => {
    const def = ITEMS[i.itemId];
    return (def.cookable && !i.cooked) || (def.stages && (i.age ?? 0) > 0);
  });
}

export function campTend(uid: number) {
  const inst = carried().find((i) => i.uid === uid);
  if (!inst) return;
  const def = ITEMS[inst.itemId];
  const node = currentNode()!;
  if (def.cookable && !inst.cooked) {
    inst.cooked = true;
    noteText = `The ${def.name.toLowerCase()} sizzles over the fire. Cooked!`;
  } else if (def.stages) {
    inst.age = 0;
    noteText = `You trim and wrap the ${def.name.toLowerCase()}. Fresh as the day you found it.`;
  } else {
    return;
  }
  node.cleared = true;
  campfireTending = false;
  maybeNightfall();
  rerender();
}

// ---------- loot offers ----------

function openOffer(title: string, itemIds: string[]) {
  currentOffer = { title, entries: itemIds.map((itemId) => ({ itemId, state: 'pending' })) };
}

export function takeLoot(idx: number) {
  if (!currentOffer) return;
  const entry = currentOffer.entries[idx];
  const inst = spawnItem(entry.itemId);
  const placed = autoPlace(inst);
  if (placed) {
    entry.state = 'taken';
    entry.repacked = placed === 'repacked';
    G.expedition?.lootedUids.push(inst.uid);
  } else {
    destroyItem(inst.uid);
    entry.state = 'noroom'; // the offer shows a discard picker for this entry
    packOpen = true;
  }
  maybeCloseOffer();
  rerender();
}

export function leaveLoot(idx: number) {
  if (!currentOffer) return;
  currentOffer.entries[idx].state = 'left';
  maybeCloseOffer();
  rerender();
}

export function retryLoot(idx: number) {
  if (!currentOffer) return;
  currentOffer.entries[idx].state = 'pending';
  takeLoot(idx);
}

function maybeCloseOffer() {
  if (currentOffer && currentOffer.entries.every((e) => e.state === 'taken' || e.state === 'left')) {
    currentOffer = null;
  }
}

/** drop a carried item mid-run (badges and your equipped weapon/shield can't be abandoned) */
export function dropLoot(uid: number) {
  const inst = G.items.find((i) => i.uid === uid);
  if (!inst || inst.grid === 'stash') return;
  const kind = ITEMS[inst.itemId].kind;
  if (kind === 'badge' || (kind === 'gear' && inst.grid === 'equip')) return;
  destroyItem(uid);
  if (pendingDropUid === uid) pendingDropUid = null;
  rerender();
}

/** eat/drink something from the pack while on the road */
export function mapConsume(uid: number) {
  const res = consume(uid, false);
  noteText = res.msg;
  if (pendingDropUid === uid) pendingDropUid = null;
  rerender();
}

/** drop something to make room, then immediately retry the blocked offer entry */
export function dropAndRetry(entryIdx: number, uid: number) {
  const inst = G.items.find((i) => i.uid === uid);
  if (!inst || inst.grid === 'stash') return;
  const kind = ITEMS[inst.itemId].kind;
  if (kind === 'badge' || (kind === 'gear' && inst.grid === 'equip')) return;
  destroyItem(uid);
  if (pendingDropUid === uid) pendingDropUid = null;
  retryLoot(entryIdx);
}

// two-step confirm for dropping loot straight from the pack panel (misclick insurance)
export let pendingDropUid: number | null = null;

export function requestDrop(uid: number) {
  pendingDropUid = pendingDropUid === uid ? null : uid;
  rerender();
}

export function cancelDrop() {
  pendingDropUid = null;
  rerender();
}

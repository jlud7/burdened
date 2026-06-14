import { ENEMIES, DESTINATIONS, ITEMS } from '../data';
import { G, stageOf, displayName, carriedWeight, weightCapacity, cardDef } from '../state';
import { playCard, endTurn, intent, setFocus, livingEnemyIdxs, combatConsume, combatDrop } from '../combat';
import { raidMeta } from '../raid';
import { action, renderCard, hpBar, renderDeckList, statusChips, weightBar, itemChips } from '../ui';
import { art } from '../art';
import { flushFx, slideBars } from '../fx';
import { rerender } from '../router';
import { timePill } from './map';
import { tipBanner } from '../tutorial';
import type { CombatCard } from '../types';

let pileOpen: 'draw' | 'discard' | null = null;
let packOpenC = false;
let pendingUidC: number | null = null;

action('c-play', (arg) => playCard(Number(arg)));
action('c-end-turn', () => endTurn());
action('c-target', (arg) => setFocus(Number(arg)));
action('c-pile', (arg) => {
  pileOpen = pileOpen === arg ? null : (arg as 'draw' | 'discard');
  rerender();
});
action('c-pack', () => {
  packOpenC = !packOpenC;
  pendingUidC = null;
  rerender();
});
action('c-item', (arg) => {
  const uid = Number(arg);
  pendingUidC = pendingUidC === uid ? null : uid;
  rerender();
});
action('c-eat', (arg) => { pendingUidC = null; combatConsume(Number(arg)); });
action('c-throw', (arg) => { pendingUidC = null; combatConsume(Number(arg)); });
action('c-drop', (arg) => { pendingUidC = null; combatDrop(Number(arg)); });
action('c-cancel', () => { pendingUidC = null; rerender(); });

document.addEventListener('keydown', (e) => {
  const c = G.combat;
  if (G.screen !== 'combat' || !c) return;
  if (e.key === 'Escape') {
    if (pendingUidC != null) { pendingUidC = null; rerender(); return; }
    if (packOpenC) { packOpenC = false; rerender(); return; }
    if (pileOpen) { pileOpen = null; rerender(); return; }
  }
  if (c.over) return;
  if (e.key === 'Tab') {
    // cycle the targeted enemy
    e.preventDefault();
    const alive = livingEnemyIdxs();
    if (alive.length) {
      const at = alive.indexOf(c.focus);
      setFocus(alive[(at + 1) % alive.length]);
    }
  } else if (e.key >= '1' && e.key <= '9') {
    const card = c.hand[Number(e.key) - 1];
    if (card) playCard(card.uid);
  } else if (e.key === 'e' || e.key === 'E') {
    endTurn();
  }
});

/** curse cards explain themselves in terms of the pack */
function burdenDesc(card: CombatCard): string | undefined {
  const def = cardDef(card.defId);
  if (def.type !== 'curse') return undefined;
  return `${def.desc} (⚖ ${carriedWeight()}/${weightCapacity()} — lighten the pack to shed this.)`;
}

/** the intent pill for enemy i, including who it's aimed at */
function intentHtml(i: number): string {
  const c = G.combat!;
  const e = c.enemies[i];
  const { move, attack } = intent(i);
  const blind = (e.statuses.blind ?? 0) > 0;
  const aimComp = e.targetCompanion && !!c.companion?.alive;
  const aim = aimComp ? `<span class="intent-aim" title="aimed at your companion">↣ ${c.companion!.name}</span>` : '';
  const pill = move.attack
    ? `<div class="intent intent-attack" title="${move.name}${move.hits ? `, ${move.hits} hits` : ''}${blind ? ' — blinded, it will miss' : ''}">
        ⚔ ${blind ? '<s>' : ''}${attack}${(move.hits ?? 1) > 1 ? `×${move.hits}` : ''}${blind ? '</s>' : ''} <small>${move.name}</small></div>`
    : move.block
      ? `<div class="intent intent-block" title="${move.name}">🛡 ${move.block} <small>${move.name}</small></div>`
      : `<div class="intent intent-debuff" title="${move.name} — it's readying something foul">✷ <small>${move.name}</small></div>`;
  return pill + aim;
}

/** one enemy combatant box (click to target) */
function enemyBox(i: number): string {
  const c = G.combat!;
  const e = c.enemies[i];
  const enemy = ENEMIES[e.enemyId];
  const dead = e.hp <= 0;
  const focused = i === c.focus && !dead;
  const tap = dead ? '' : `data-action="c-target" data-arg="${i}"`;
  return `<div class="combatant enemy${focused ? ' focused' : ''}${dead ? ' enemy-dead' : ''}" id="enemy-box-${i}" ${tap}>
    ${dead ? '' : intentHtml(i)}
    ${hpBar(e.hp, e.maxHp, e.block, 'enemy-' + i)}
    ${statusChips(e.statuses)}
    ${art(enemy.art, 'art-xl')}
    <div class="combatant-label">${enemy.name}</div>
  </div>`;
}

/** in-combat pack strip: abandon things to shed weight NOW (eating/throwing are cards — §3) */
function combatPack(): string {
  const carriedItems = G.items.filter((i) => i.grid === 'pack' || i.grid === 'mule');
  const rows = carriedItems
    .map((inst) => {
      const def = ITEMS[inst.itemId];
      const stage = stageOf(inst);
      const fixed = def.kind === 'gear' || def.kind === 'badge';
      if (pendingUidC === inst.uid && !fixed) {
        return `<div class="cpack-item cpack-confirm">
          ${art(def.art, 'art-sm')}<span>${displayName(inst)}</span>
          <button class="btn btn-warn btn-sm" data-action="c-drop" data-arg="${inst.uid}">drop</button>
          <button class="btn btn-ghost btn-sm" data-action="c-cancel">×</button></div>`;
      }
      return `<button class="cpack-item${fixed ? ' static' : ''}" ${fixed ? '' : `data-action="c-item" data-arg="${inst.uid}"`}
        title="${displayName(inst)} — ${stage ? stage.desc : def.desc}">
        ${art(def.art, 'art-sm')}<span>${displayName(inst)}</span>${itemChips(def)}</button>`;
    })
    .join('');
  return `<div class="pack-panel cpack">
    <h3>The pack, mid-fight <span class="hint">— drop loot to shed weight (eat &amp; throw are cards in your hand now)</span></h3>
    ${weightBar()}
    <div class="cpack-list">${rows || '<small class="hint">You carry nothing.</small>'}</div>
  </div>`;
}

export function renderCombat(root: HTMLElement) {
  const c = G.combat!;
  const exp = G.expedition;
  const dest = exp ? DESTINATIONS[exp.destId] : null;
  const comp = c.companion;

  // fanned hand, per the concept battle layout: tilted, overlapping, arced
  const n = c.hand.length;
  const handHtml = c.hand
    .map((card, i) => {
      const off = i - (n - 1) / 2;
      return `<div class="fan" style="--tilt:${(off * 2.4).toFixed(1)}deg;--lift:${(off * off * 1.6).toFixed(1)}px">
        ${renderCard(card.defId, card.uid, 'c-play', burdenDesc(card))}</div>`;
    })
    .join('');

  const raidBanner = c.raid && raidMeta
    ? `<div class="raid-banner">⚑ VILLAGE RAID — wave ${raidMeta.totalWaves - (c.waves?.length ?? 0)}/${raidMeta.totalWaves}</div>`
    : '';

  const bg = c.raid ? 'scene_raid' : dest?.art ?? 'dest_woods';

  const companionBox = comp
    ? `<div class="combatant companion-box${comp.alive ? '' : ' down'}" id="companion-box">
        ${hpBar(comp.hp, comp.maxHp, 0, 'companion')}
        ${art(comp.art, 'art-xl')}
        <div class="combatant-label">${comp.name}${comp.alive ? '' : ' — down'}</div>
      </div>`
    : '';

  root.innerHTML = `
    <header class="topbar">
      <h1>${c.raid ? 'The Village Gate' : dest?.name ?? 'Combat'}</h1>
      <div class="topbar-mid">${c.raid ? '' : timePill()}</div>
      <div class="topbar-right">
        ${c.raid ? '' : `<button class="btn btn-sm" data-action="c-pack">${packOpenC ? 'close pack' : 'pack'}</button>`}
        <span class="hint">turn ${c.turn}</span>
      </div>
    </header>
    ${raidBanner}
    ${tipBanner('combat')}
    <main class="combat-main">
      <div class="battlefield">
        <img class="battle-bg" src="art/${bg}.png" alt="" onerror="this.remove()"/>
        <div class="party">
          <div class="combatant" id="player-box">
            ${hpBar(G.hp, G.maxHp, c.playerBlock, 'player')}
            ${statusChips(c.playerStatuses)}
            <div class="duo">
              ${exp?.mule ? `<span class="mule-back" title="Pack Mule (cowering)">${art('mule', 'art-md')}</span>` : ''}
              ${art('hero', 'art-xl')}
            </div>
            <div class="combatant-label">You</div>
          </div>
          ${companionBox}
        </div>
        <div class="enemies">
          ${c.enemies.map((_, i) => enemyBox(i)).join('')}
        </div>
      </div>
      ${c.over ? `<div class="victory">${c.raid ? 'The village holds!' : 'Victory!'}</div>` : ''}
      ${c.exhausted ? '<div class="exhausted-banner">Completely exhausted — you cannot play cards this turn.</div>' : ''}
      <div class="hand-row${c.resolving ? ' resolving' : ''}">
        <div class="energy" id="energy-orb" title="Energy — cards cost this to play">${c.energy}/${c.maxEnergy}</div>
        <div class="hand">${c.resolving ? '<span class="enemy-turn-note">the enemy moves…</span>' : handHtml || '<span class="hint">No cards in hand.</span>'}</div>
        <div class="hand-side">
          <button class="pile-btn" data-action="c-pile" data-arg="draw" title="Draw pile">⬒ ${c.draw.length}</button>
          <button class="pile-btn" data-action="c-pile" data-arg="discard" title="Discard pile">⬓ ${c.discard.length}</button>
          <button class="btn" data-action="c-end-turn" ${c.over || c.resolving ? 'disabled' : ''}>End Turn</button>
          <span class="kbd-hint">1–9 play · Tab target · E end turn</span>
        </div>
      </div>
      ${packOpenC && !c.raid ? combatPack() : ''}
      ${pileOpen ? `<div class="deck-list pile-list"><h3>${pileOpen} pile</h3>${renderDeckList(pileOpen === 'draw' ? c.draw : c.discard)}</div>` : ''}
    </main>`;

  slideBars(); // animate HP fills from their previous width
  flushFx(); // now that the board is rebuilt, let the queued hit reactions play on it
}

/**
 * First-run onboarding: a one-time intro modal and per-screen coach marks.
 * State lives in its own localStorage key (separate from the save) and is
 * cleared on a village reset so a fresh start re-teaches. Kept deliberately
 * light — a banner you dismiss once per screen, never nagging again.
 */
import { action } from './ui';
import { rerender } from './router';

const KEY = 'burdened-tips-v1';

function seenSet(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { return new Set(); }
}
function persist(s: Set<string>) {
  try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch { /* private mode */ }
}
export function hasSeen(id: string): boolean { return seenSet().has(id); }
export function markSeen(id: string) { const s = seenSet(); s.add(id); persist(s); }
export function resetTips() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }

interface Tip { id: string; title: string; body: string; }

const TIPS: Record<string, Tip> = {
  village: {
    id: 'tip-village', title: 'Equip your build',
    body: 'Drag gear from the Stash into the Equipment slots — a Primary weapon, an Off-hand (weapon or shield), Armor, and a Badge. Equipped gear adds its cards to your deck. Pack supplies (food, runes, loot) into the grid below. Everything you carry — equipped or packed — has weight.',
  },
  map: {
    id: 'tip-map', title: 'What you carry, you draw',
    body: 'Every treasure and scrap of food you pack becomes a card in the fight — a chalice you can hurl (losing its gold), an apple you can eat. Push past the weight marks and crippling Curse cards pile on top. Loot greedily — but the heavier you are, the more your hand clogs.',
  },
  combat: {
    id: 'tip-combat', title: 'Your loot is in your hands',
    body: 'Loot and food show up as cards: Hurl a treasure at the focus for damage (but you lose it), or Eat food to heal. Greyed Curse cards are pure dead weight — drop treasure via “pack” to shed them. The instant you dip under a weight line, the curses leave your deck.',
  },
  night: {
    id: 'tip-night', title: 'The road home',
    body: 'Night has fallen and the road home is not the one you walked in on — fresh encounters, hidden in fog. You can’t see what waits until you’re on it. A lit Torch reveals your next step; the Watchtower reveals everything. Reach the village gate to bank your haul.',
  },
};

/** a dismissible coach mark for a screen, shown only on first encounter */
export function tipBanner(screen: keyof typeof TIPS): string {
  const tip = TIPS[screen];
  if (!tip || hasSeen(tip.id)) return '';
  return `<div class="coach">
    <div class="coach-text"><strong>${tip.title}</strong> ${tip.body}</div>
    <button class="btn btn-sm" data-action="tip-dismiss" data-arg="${tip.id}">got it</button>
  </div>`;
}

/** the one-time first-run intro modal */
export function introModal(): string {
  if (hasSeen('intro')) return '';
  return `<div class="intro-overlay">
    <div class="intro-card">
      <h1>BURDENED</h1>
      <p class="intro-tag">A deckbuilder where your own greed is the enemy.</p>
      <ul class="intro-points">
        <li><strong>What you carry, you draw.</strong> Pack items into a grid — gear, treasure and food all become cards in the fight.</li>
        <li><strong>Treasure is heavy.</strong> Loot clogs your hand, and too much weight piles on crippling Curse cards.</li>
        <li><strong>Get in, grab loot, get home.</strong> At nightfall the road back turns against you.</li>
      </ul>
      <button class="btn btn-big" data-action="tip-intro">Step out the door</button>
    </div>
  </div>`;
}

action('tip-dismiss', (arg) => { markSeen(arg); rerender(); });
action('tip-intro', () => { markSeen('intro'); rerender(); });

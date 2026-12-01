export const UNO_COLORS = ['red', 'blue', 'green', 'yellow'];

export const COLOR_THEMES = {
  red: {
    label: 'Strawberry',
    short: 'Red',
    bg: '#F36D82',
    border: '#C8485E',
    soft: '#FFE5EA',
    text: '#A62D43',
  },
  blue: {
    label: 'Sky',
    short: 'Blue',
    bg: '#5CA7F0',
    border: '#377BBF',
    soft: '#E3F2FF',
    text: '#245B96',
  },
  green: {
    label: 'Matcha',
    short: 'Green',
    bg: '#5CC387',
    border: '#3B9561',
    soft: '#E3F8EC',
    text: '#266E44',
  },
  yellow: {
    label: 'Honey',
    short: 'Yellow',
    bg: '#F4C144',
    border: '#C7921C',
    soft: '#FFF5D6',
    text: '#8D5F0B',
  },
  wild: {
    label: 'Wild',
    short: 'Wild',
    bg: '#483D6B',
    border: '#2D254A',
    soft: '#F0EBFF',
    text: '#483D6B',
  },
};

export function shuffleDeck(cards) {
  const arr = [...cards];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Creates a full standard 108-card Uno deck across 4 colors + Wild / Wild +4.
 */
export function createDeck() {
  const deck = [];
  let uid = 1;

  for (const color of UNO_COLORS) {
    deck.push({ id: `c_${uid++}`, color, value: '0', kind: 'number' });
    for (let n = 1; n <= 9; n++) {
      deck.push({ id: `c_${uid++}`, color, value: String(n), kind: 'number' });
      deck.push({ id: `c_${uid++}`, color, value: String(n), kind: 'number' });
    }
    for (let copy = 0; copy < 2; copy++) {
      deck.push({ id: `c_${uid++}`, color, value: 'skip', kind: 'action' });
      deck.push({ id: `c_${uid++}`, color, value: 'reverse', kind: 'action' });
      deck.push({ id: `c_${uid++}`, color, value: 'draw2', kind: 'action' });
    }
  }

  for (let w = 0; w < 4; w++) {
    deck.push({ id: `c_${uid++}`, color: 'wild', value: 'wild', kind: 'wild' });
    deck.push({ id: `c_${uid++}`, color: 'wild', value: 'wild4', kind: 'wild' });
  }

  return shuffleDeck(deck);
}

/**
 * Deals 7 cards each and ensures a friendly colored number card begins the discard pile.
 */
export function dealNewGame() {
  let deck = createDeck();
  const playerHand = deck.splice(0, 7);
  const bearHand = deck.splice(0, 7);

  // Pick the first standard colored number card to start the discard pile
  let startIdx = deck.findIndex((c) => c.kind === 'number');
  if (startIdx === -1) startIdx = 0;
  const [starter] = deck.splice(startIdx, 1);

  return {
    drawPile: deck,
    discardPile: [starter],
    playerHand,
    bearHand,
    activeColor: starter.color,
    turn: 'player',
  };
}

/**
 * Standard Uno playability check:
 * - Wild / Wild +4 are always playable
 * - Colored cards match either the activeColor or the top discard value/symbol
 */
export function isCardPlayable(card, topCard, activeColor) {
  if (!card || !topCard) return false;
  if (card.kind === 'wild') return true;
  if (card.color === activeColor) return true;
  if (card.value === topCard.value) return true;
  return false;
}

/**
 * Draws `count` cards from drawPile, automatically reshuffling the discard pile
 * (leaving the top discard card intact) whenever the draw pile runs low.
 */
export function drawFromPiles(drawPile, discardPile, count) {
  let nextDraw = [...drawPile];
  let nextDiscard = [...discardPile];
  const drawn = [];
  let reshuffled = false;

  for (let i = 0; i < count; i++) {
    if (nextDraw.length === 0) {
      if (nextDiscard.length <= 1) break;
      const topCard = nextDiscard[nextDiscard.length - 1];
      const recycled = nextDiscard.slice(0, -1);
      nextDraw = shuffleDeck(recycled);
      nextDiscard = [topCard];
      reshuffled = true;
    }
    const card = nextDraw.shift();
    if (card) drawn.push(card);
  }

  return { drawn, drawPile: nextDraw, discardPile: nextDiscard, reshuffled };
}

/**
 * Computes the 2-player Uno effect of playing `card` by `actor` ('player' | 'bear').
 * Important 2-player rule: Reverse acts identically to Skip (immediately grants another turn).
 */
export function getCardEffect(card, actor) {
  const opponent = actor === 'player' ? 'bear' : 'player';
  switch (card.value) {
    case 'skip':
      return { nextTurn: actor, drawCount: 0, label: 'Skip! Go again! ⊘' };
    case 'reverse':
      return { nextTurn: actor, drawCount: 0, label: 'Reverse = Skip! Go again! ⇄' };
    case 'draw2':
      return { nextTurn: actor, drawCount: 2, label: '+2 Cards!' };
    case 'wild4':
      return { nextTurn: actor, drawCount: 4, label: 'Wild +4 Cards!' };
    case 'wild':
      return { nextTurn: opponent, drawCount: 0, label: 'Wild Color!' };
    default:
      return { nextTurn: opponent, drawCount: 0, label: '' };
  }
}

/**
 * Friendly, smart Bear AI card selection.
 * Picks colored cards first, uses attack/skip cards tactically when Honey is low,
 * and selects the most frequent color in hand when playing Wilds.
 */
export function chooseBearMove(bearHand, topCard, activeColor, playerCardCount) {
  const playable = bearHand.filter((c) => isCardPlayable(c, topCard, activeColor));
  if (playable.length === 0) return null;

  const colored = playable.filter((c) => c.kind !== 'wild');
  const wilds = playable.filter((c) => c.kind === 'wild');

  let chosen;
  if (playerCardCount <= 2) {
    // Try to slow Honey down with +2, Wild +4, or Skip/Reverse!
    const attacks = playable.filter(
      (c) => c.value === 'draw2' || c.value === 'wild4' || c.value === 'skip' || c.value === 'reverse'
    );
    chosen = attacks[0] || colored[0] || wilds[0];
  } else if (colored.length > 0) {
    // Prefer action cards ~45% of the time or highest matching color card
    const actions = colored.filter((c) => c.kind === 'action');
    const numbers = colored.filter((c) => c.kind === 'number');
    if (actions.length > 0 && (numbers.length === 0 || Math.random() < 0.45)) {
      chosen = actions[0];
    } else {
      // Pick highest number card to shed points
      chosen = [...numbers].sort((a, b) => Number(b.value) - Number(a.value))[0] || colored[0];
    }
  } else {
    // Only wilds playable — prefer regular Wild before Wild +4 unless saving isn't needed
    chosen = wilds.find((c) => c.value === 'wild') || wilds[0];
  }

  let chosenColor = chosen.color;
  if (chosen.kind === 'wild') {
    const counts = { red: 0, blue: 0, green: 0, yellow: 0 };
    for (const c of bearHand) {
      if (c.id !== chosen.id && c.kind !== 'wild') {
        counts[c.color] += 1;
      }
    }
    const maxCount = Math.max(...Object.values(counts));
    const bestColors = UNO_COLORS.filter((col) => counts[col] === maxCount);
    chosenColor = bestColors[Math.floor(Math.random() * bestColors.length)];
  }

  return { card: chosen, chosenColor };
}

export function formatCardSymbol(value) {
  switch (value) {
    case 'skip':
      return '⊘';
    case 'reverse':
      return '⇄';
    case 'draw2':
      return '+2';
    case 'wild':
      return '★';
    case 'wild4':
      return '+4';
    default:
      return value;
  }
}

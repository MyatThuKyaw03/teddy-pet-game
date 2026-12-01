export const WARDROBE_STORAGE_KEY = 'koko_cozy_wardrobe_v1';
export const MAX_CUSTOM_SHIRTS = 5;

export const WARDROBE_SLOTS = [
  { id: 'head', label: 'Head', emoji: '🎩' },
  { id: 'eyewear', label: 'Eyes', emoji: '🕶️' },
  { id: 'neck', label: 'Neck', emoji: '🎀' },
  { id: 'outfit', label: 'Outfit', emoji: '👕' },
  { id: 'diy', label: 'DIY', emoji: '🎨' },
];

/**
 * Percentage-based anchor boxes mapped directly to public/assets/bear.png (624x800).
 * Every item renders inside an overlay container locked 1:1 to bear.png's dimensions,
 * so accessories stay aligned across all viewports and CSS animations.
 */
export const WARDROBE_ITEMS = [
  // --- HEAD SLOT ---
  {
    id: 'beret',
    slot: 'head',
    name: 'Pastel Beret',
    cost: 0,
    anchor: { left: '21%', top: '-4.5%', width: '56%', height: '19.5%' },
    reaction: 'Ooh la la! Ko Ko Bear feels so artsy in this cozy beret, Honey! 🎨',
  },
  {
    id: 'frog-hat',
    slot: 'head',
    name: 'Frog Hat',
    cost: 20,
    anchor: { left: '22%', top: '-7.5%', width: '55%', height: '24%' },
    reaction: 'Ribbit ribbit! Hopping straight into your heart, Honey! 🐸💚',
  },
  {
    id: 'crown',
    slot: 'head',
    name: 'Royal Crown',
    cost: 30,
    anchor: { left: '34%', top: '-7%', width: '31%', height: '16.5%' },
    reaction: 'Your royal cuddle highness reporting for duty, Honey! 👑✨',
  },
  {
    id: 'daisy-bow',
    slot: 'head',
    name: 'Gingham Bow',
    cost: 15,
    anchor: { left: '56%', top: '-1.5%', width: '28%', height: '15%' },
    reaction: 'Cute little ear bow! Do I look extra sweet, Honey? 🎀💕',
  },

  // --- EYEWEAR SLOT ---
  {
    id: 'round-glasses',
    slot: 'eyewear',
    name: 'Round Glasses',
    cost: 0,
    anchor: { left: '22%', top: '24.2%', width: '63%', height: '16.5%' },
    reaction: 'Hmm yes, scientifically proven: Honey is 100% the cutest! 🤓💛',
  },
  {
    id: 'heart-shades',
    slot: 'eyewear',
    name: 'Heart Sunnies',
    cost: 18,
    anchor: { left: '21.5%', top: '23.8%', width: '64%', height: '17.2%' },
    reaction: 'Heart-shaped shades because all I see is love for Honey! 💖🕶️',
  },
  {
    id: 'star-shades',
    slot: 'eyewear',
    name: 'Star Shades',
    cost: 22,
    anchor: { left: '21.5%', top: '23.2%', width: '64%', height: '18%' },
    reaction: 'Superstar Ko Ko Bear mode activated! ✨⭐',
  },

  // --- NECK / CHEST SLOT ---
  {
    id: 'red-bowtie',
    slot: 'neck',
    name: 'Red Bow Tie',
    cost: 0,
    anchor: { left: '38.5%', top: '50.2%', width: '30%', height: '11.5%' },
    reaction: 'Looking dapper for our cozy date, Honey! 🎀❤️',
  },
  {
    id: 'cozy-scarf',
    slot: 'neck',
    name: 'Cozy Scarf',
    cost: 16,
    anchor: { left: '25.5%', top: '48.2%', width: '53%', height: '25.5%' },
    reaction: 'So warm and snuggly! Wanna share this scarf, Honey? 🧣💕',
  },
  {
    id: 'honey-collar',
    slot: 'neck',
    name: 'Honey Ribbon',
    cost: 14,
    anchor: { left: '29.5%', top: '49.2%', width: '47%', height: '15.5%' },
    reaction: 'A shiny honey charm right over my heart for Honey! 🍯💛',
  },

  // --- OUTFIT / SHIRT SLOT ---
  {
    id: 'pastel-hoodie',
    slot: 'outfit',
    name: 'Pastel Hoodie',
    cost: 0,
    anchor: { left: '15%', top: '50.5%', width: '74%', height: '32%' },
    reaction: 'Coziest pastel hoodie ever! Soft enough for a nap, Honey! 🧥✨',
  },
  {
    id: 'denim-overalls',
    slot: 'outfit',
    name: 'Denim Overalls',
    cost: 24,
    anchor: { left: '16.5%', top: '50.8%', width: '71%', height: '33.5%' },
    reaction: 'Ready for cozy picnic adventures in my overalls, Honey! 👖🍓',
  },
  {
    id: 'berry-cardigan',
    slot: 'outfit',
    name: 'Berry Cardigan',
    cost: 28,
    anchor: { left: '15.5%', top: '50.8%', width: '73%', height: '31.5%' },
    reaction: 'Fresh strawberry knit cardigan! Softest bear in town! 🍓🧶',
  },
];

// Exact percentage anchor box for Custom DIY Shirts (fits right over Ko Ko Bear's torso)
export const CUSTOM_SHIRT_ANCHOR = {
  left: '15.5%',
  top: '50.8%',
  width: '72.5%',
  height: '30.5%',
};

export const FREE_STARTER_IDS = WARDROBE_ITEMS.filter((item) => item.cost === 0).map(
  (item) => item.id
);

export const WARDROBE_BY_ID = Object.fromEntries(
  WARDROBE_ITEMS.map((item) => [item.id, item])
);

export function createDefaultWardrobe() {
  return {
    equipped: {
      head: null,
      eyewear: null,
      neck: null,
      outfit: null,
    },
    unlockedIds: [...FREE_STARTER_IDS],
    customShirts: [],
  };
}

export function loadWardrobeState() {
  try {
    const raw = window.localStorage.getItem(WARDROBE_STORAGE_KEY);
    if (!raw) {
      const fresh = createDefaultWardrobe();
      saveWardrobeState(fresh);
      return fresh;
    }

    const parsed = JSON.parse(raw);
    const unlockedSet = new Set([
      ...FREE_STARTER_IDS,
      ...(Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds : []),
    ]);

    const customShirts = Array.isArray(parsed.customShirts)
      ? parsed.customShirts
          .filter((s) => s && typeof s.id === 'string' && typeof s.dataUrl === 'string')
          .slice(0, MAX_CUSTOM_SHIRTS)
      : [];

    const customIds = new Set(customShirts.map((s) => `custom:${s.id}`));

    const rawEq = parsed.equipped || {};
    const validEquip = (slot, val) => {
      if (!val || typeof val !== 'string') return null;
      if (slot === 'outfit' && val.startsWith('custom:')) {
        return customIds.has(val) ? val : null;
      }
      const item = WARDROBE_BY_ID[val];
      if (!item || item.slot !== slot || !unlockedSet.has(val)) return null;
      return val;
    };

    return {
      equipped: {
        head: validEquip('head', rawEq.head),
        eyewear: validEquip('eyewear', rawEq.eyewear),
        neck: validEquip('neck', rawEq.neck),
        outfit: validEquip('outfit', rawEq.outfit),
      },
      unlockedIds: Array.from(unlockedSet),
      customShirts,
    };
  } catch {
    return createDefaultWardrobe();
  }
}

export function saveWardrobeState(wardrobe) {
  try {
    window.localStorage.setItem(WARDROBE_STORAGE_KEY, JSON.stringify(wardrobe));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

/**
 * Shared teddy-bear t-shirt path in normalized 360x240 space.
 * Shaped specifically to hug Ko Ko Bear's chubby shoulders, cozy short sleeves,
 * scoop collar beneath the chin, and curved hem right above his sitting paws.
 */
export function traceTeddyShirtPath(ctx, w, h) {
  const sx = w / 360;
  const sy = h / 240;
  const p = (x, y) => [x * sx, y * sy];

  ctx.beginPath();
  // Start at left neckline shoulder
  ctx.moveTo(...p(116, 18));
  // Soft scoop neckline dipping gently under Ko Ko Bear's chin
  ctx.quadraticCurveTo(...p(184, 54), ...p(252, 18));
  // Right shoulder slope to right short sleeve
  ctx.quadraticCurveTo(...p(292, 24), ...p(338, 66));
  // Right sleeve cuff edge
  ctx.quadraticCurveTo(...p(346, 86), ...p(326, 114));
  // Right underarm tuck
  ctx.quadraticCurveTo(...p(296, 108), ...p(282, 104));
  // Right torso curve down to hem
  ctx.quadraticCurveTo(...p(286, 166), ...p(278, 212));
  // Soft curved bottom hem resting gently above sitting thighs
  ctx.quadraticCurveTo(...p(182, 232), ...p(84, 212));
  // Left torso curve up to left armpit
  ctx.quadraticCurveTo(...p(74, 166), ...p(80, 104));
  // Left underarm tuck
  ctx.quadraticCurveTo(...p(64, 110), ...p(36, 118));
  // Left sleeve cuff edge
  ctx.quadraticCurveTo(...p(16, 90), ...p(24, 68));
  // Left shoulder back to neckline
  ctx.quadraticCurveTo(...p(72, 24), ...p(116, 18));
  ctx.closePath();
}

import {
  CUSTOM_SHIRT_ANCHOR,
  WARDROBE_BY_ID,
} from '../data/wardrobe.js';
import { WardrobeItemSvg } from './WardrobeSVGs.jsx';

/**
 * Percentage-anchored layered outfit container directly overlaying bear.png.
 * Layer order (back to front):
 *   1. Outfit / Shirt (or Custom DIY Shirt PNG)
 *   2. Neck / Chest (Bow Tie, Scarf, Ribbon — neatly overlapping shirt collars)
 *   3. Eyewear (Glasses / Sunglasses)
 *   4. Head (Beret, Frog Hat, Crown, Bow)
 */
export default function BearOutfitOverlay({ equipped, customShirts, isSleeping }) {
  const headItem = equipped?.head ? WARDROBE_BY_ID[equipped.head] : null;
  const eyewearItem = equipped?.eyewear ? WARDROBE_BY_ID[equipped.eyewear] : null;
  const neckItem = equipped?.neck ? WARDROBE_BY_ID[equipped.neck] : null;

  const outfitId = equipped?.outfit || null;
  const isCustomShirt = Boolean(outfitId && outfitId.startsWith('custom:'));
  const customShirt = isCustomShirt
    ? customShirts.find((s) => `custom:${s.id}` === outfitId) || null
    : null;
  const builtinOutfit = !isCustomShirt && outfitId ? WARDROBE_BY_ID[outfitId] : null;

  const nightFilter = isSleeping ? 'brightness(0.86) saturate(0.9)' : undefined;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-visible select-none transition-[filter] duration-700"
      style={{ filter: nightFilter }}
      aria-hidden="true"
    >
      {/* Layer 1: Built-in Outfit OR Custom DIY Shirt */}
      {builtinOutfit && (
        <div
          className="absolute"
          style={{
            left: builtinOutfit.anchor.left,
            top: builtinOutfit.anchor.top,
            width: builtinOutfit.anchor.width,
            height: builtinOutfit.anchor.height,
          }}
        >
          <WardrobeItemSvg itemId={builtinOutfit.id} />
        </div>
      )}

      {customShirt && (
        <div
          className="absolute"
          style={{
            left: CUSTOM_SHIRT_ANCHOR.left,
            top: CUSTOM_SHIRT_ANCHOR.top,
            width: CUSTOM_SHIRT_ANCHOR.width,
            height: CUSTOM_SHIRT_ANCHOR.height,
          }}
        >
          <img
            src={customShirt.dataUrl}
            alt={customShirt.name || 'Custom DIY Shirt'}
            draggable={false}
            className="h-full w-full object-contain"
          />
        </div>
      )}

      {/* Layer 2: Neck / Chest */}
      {neckItem && (
        <div
          className="absolute"
          style={{
            left: neckItem.anchor.left,
            top: neckItem.anchor.top,
            width: neckItem.anchor.width,
            height: neckItem.anchor.height,
          }}
        >
          <WardrobeItemSvg itemId={neckItem.id} />
        </div>
      )}

      {/* Layer 3: Eyewear */}
      {eyewearItem && (
        <div
          className="absolute"
          style={{
            left: eyewearItem.anchor.left,
            top: eyewearItem.anchor.top,
            width: eyewearItem.anchor.width,
            height: eyewearItem.anchor.height,
          }}
        >
          <WardrobeItemSvg itemId={eyewearItem.id} />
        </div>
      )}

      {/* Layer 4: Head */}
      {headItem && (
        <div
          className="absolute"
          style={{
            left: headItem.anchor.left,
            top: headItem.anchor.top,
            width: headItem.anchor.width,
            height: headItem.anchor.height,
          }}
        >
          <WardrobeItemSvg itemId={headItem.id} />
        </div>
      )}
    </div>
  );
}

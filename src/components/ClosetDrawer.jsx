import { useState } from 'react';
import { PET_CONFIG } from '../data/messages.js';
import {
  MAX_CUSTOM_SHIRTS,
  WARDROBE_ITEMS,
  WARDROBE_SLOTS,
} from '../data/wardrobe.js';
import { WardrobeItemSvg } from './WardrobeSVGs.jsx';

export default function ClosetDrawer({
  isSleeping,
  honeyCoins,
  wardrobe,
  onClose,
  onSelectItem,
  onUnequipSlot,
  onEquipCustomShirt,
  onDeleteCustomShirt,
  onOpenDesigner,
}) {
  const [activeTab, setActiveTab] = useState('head');

  const slotItems = WARDROBE_ITEMS.filter((item) => item.slot === activeTab);
  const currentEquippedInSlot =
    activeTab !== 'diy' ? wardrobe.equipped[activeTab] : wardrobe.equipped.outfit;

  return (
    <div
      className={`animate-tray-slide absolute bottom-full left-2.5 right-2.5 mb-2 rounded-[26px] border-2 p-3 shadow-xl ${
        isSleeping
          ? 'border-[#59508C] bg-[#2C2752]/98 text-[#F4EEFF] shadow-[#0C0A1E]/65'
          : 'border-[#F2D1B8] bg-[#FFFBF5]/98 text-[#5D4037] shadow-[#B98E6E]/22'
      }`}
    >
      {/* Header Row */}
      <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <h2 className="font-display truncate text-[15px] font-bold leading-tight">
            {PET_CONFIG.petName}&rsquo;s Closet
          </h2>
          <p
            className={`text-[11px] font-semibold ${
              isSleeping ? 'text-[#BBB5E6]' : 'text-[#9B7A69]'
            }`}
          >
            Mix &amp; match outfits or paint a DIY tee
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenDesigner}
            className={`font-display flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-transform active:scale-95 ${
              isSleeping
                ? 'border-[#8D78C9] bg-[#463B7A] text-[#FFE8F5]'
                : 'border-[#F2B5C7] bg-[#FFE6EE] text-[#9B4460]'
            }`}
          >
            <span aria-hidden="true">🎨</span>
            <span>Design Shirt</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close closet"
            className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-xs font-bold transition-transform active:scale-90 ${
              isSleeping
                ? 'bg-[#3D366D] text-[#E3DFFF]'
                : 'bg-[#F8E7D8] text-[#7D5A4B]'
            }`}
          >
            ✕
          </button>
        </div>
      </div>

      {/* 5 Slot Tabs (fits cleanly at 390px with zero horizontal scroll) */}
      <div className="mb-2.5 grid grid-cols-5 gap-1">
        {WARDROBE_SLOTS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`font-display flex cursor-pointer flex-col items-center justify-center rounded-2xl border py-1.5 text-[10.5px] font-bold leading-tight transition-all active:scale-95 ${
                isActive
                  ? isSleeping
                    ? 'border-[#9DA9F8] bg-[#484083] text-[#FFF8DB] shadow-xs'
                    : 'border-[#E9B596] bg-[#FFEBD9] text-[#6B4230] shadow-xs'
                  : isSleeping
                    ? 'border-transparent bg-[#342E5E]/70 text-[#B8B1E3]'
                    : 'border-transparent bg-[#F9EFE4]/80 text-[#9B7A69]'
              }`}
            >
              <span className="text-[13px] leading-none" aria-hidden="true">
                {tab.emoji}
              </span>
              <span className="mt-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Slot Items Grid OR DIY Custom Shirts Gallery */}
      {activeTab !== 'diy' ? (
        <div className="grid max-h-[178px] grid-cols-3 gap-2 overflow-y-auto pr-0.5">
          {/* "None / Take Off" Card */}
          <button
            type="button"
            onClick={() => onUnequipSlot(activeTab)}
            className={`flex cursor-pointer flex-col items-center justify-between rounded-2xl border-2 p-2 text-center transition-all active:scale-95 ${
              currentEquippedInSlot === null
                ? isSleeping
                  ? 'border-[#9FAEF8] bg-[#403875]'
                  : 'border-[#F2A6B8] bg-[#FFF0F4]'
                : isSleeping
                  ? 'border-[#4A427B] bg-[#342E5E]/75'
                  : 'border-[#F1DFCE] bg-[#FFF8F0]'
            }`}
          >
            <div
              className={`flex h-11 w-full items-center justify-center rounded-xl text-[18px] ${
                isSleeping ? 'bg-[#2B2552]' : 'bg-white/80'
              }`}
            >
              🫧
            </div>
            <span className="font-display mt-1 text-[11px] font-bold leading-tight">
              None
            </span>
            <span
              className={`mt-1 rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                currentEquippedInSlot === null
                  ? 'bg-[#F6A6BA] text-white'
                  : isSleeping
                    ? 'bg-[#29234D] text-[#BDB6E8]'
                    : 'bg-[#F5E7DA] text-[#8F6C5A]'
              }`}
            >
              {currentEquippedInSlot === null ? 'Active' : 'Take off'}
            </span>
          </button>

          {/* Slot Accessories */}
          {slotItems.map((item) => {
            const isUnlocked = wardrobe.unlockedIds.includes(item.id);
            const isWearing = currentEquippedInSlot === item.id;
            const canAfford = honeyCoins >= item.cost;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectItem(item)}
                className={`flex cursor-pointer flex-col items-center justify-between rounded-2xl border-2 p-2 text-center transition-all active:scale-95 ${
                  isWearing
                    ? isSleeping
                      ? 'border-[#A5B4FC] bg-[#443C7E]'
                      : 'border-[#F2A6B8] bg-[#FFF0F4]'
                    : isSleeping
                      ? 'border-[#4A427B] bg-[#342E5E]/80'
                      : 'border-[#F1DFCE] bg-[#FFF8F0]'
                } ${!isUnlocked && !canAfford ? 'opacity-70' : 'opacity-100'}`}
              >
                <div
                  className={`relative flex h-11 w-full items-center justify-center rounded-xl p-1 ${
                    isSleeping ? 'bg-[#2B2552]' : 'bg-white/85'
                  }`}
                >
                  <WardrobeItemSvg itemId={item.id} className="h-full w-full object-contain" />
                  {!isUnlocked && (
                    <span
                      className="absolute right-1 top-1 text-[10px]"
                      aria-label="Locked"
                    >
                      🔒
                    </span>
                  )}
                </div>

                <span className="font-display mt-1 w-full truncate text-[11px] font-bold leading-tight">
                  {item.name}
                </span>

                <span
                  className={`mt-1 rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                    isWearing
                      ? 'bg-[#F493AD] text-white'
                      : isUnlocked
                        ? isSleeping
                          ? 'bg-[#2A244F] text-[#D8D3FF]'
                          : 'bg-[#E9F7EE] text-[#4A8A62]'
                        : isSleeping
                          ? 'bg-[#2A244F] text-[#FFE291]'
                          : 'bg-[#FFF3CF] text-[#9A631B]'
                  }`}
                >
                  {isWearing
                    ? 'Wearing ✓'
                    : isUnlocked
                      ? item.cost === 0
                        ? 'Free'
                        : 'Wear'
                      : `${item.cost} 🍯`}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        /* DIY Custom Shirts Tab */
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <span
              className={`text-[11px] font-bold ${
                isSleeping ? 'text-[#C8C2F0]' : 'text-[#8C6B5A]'
              }`}
            >
              Saved Custom Tees ({wardrobe.customShirts.length}/{MAX_CUSTOM_SHIRTS})
            </span>

            <button
              type="button"
              onClick={onOpenDesigner}
              className={`font-display cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition-transform active:scale-95 ${
                isSleeping
                  ? 'bg-[#5B4D99] text-[#FFF6DC]'
                  : 'bg-[#F9B7C7] text-[#6B2F43]'
              }`}
            >
              + New Tee
            </button>
          </div>

          {wardrobe.customShirts.length === 0 ? (
            <button
              type="button"
              onClick={onOpenDesigner}
              className={`flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed py-5 text-center transition-colors ${
                isSleeping
                  ? 'border-[#615799] bg-[#342E5E]/60 text-[#DCD7FA]'
                  : 'border-[#ECCBB4] bg-[#FFF7EE] text-[#846251]'
              }`}
            >
              <span className="text-[24px]" aria-hidden="true">
                🎨👕
              </span>
              <span className="font-display text-[13px] font-bold">
                Design {PET_CONFIG.petName}&rsquo;s First Custom Shirt!
              </span>
              <span className="text-[11px] font-semibold opacity-80">
                Paint pastel doodles, stamps &amp; cute text
              </span>
            </button>
          ) : (
            <div className="grid max-h-[150px] grid-cols-3 gap-2 overflow-y-auto pr-0.5">
              {wardrobe.customShirts.map((shirt) => {
                const equipKey = `custom:${shirt.id}`;
                const isWearing = wardrobe.equipped.outfit === equipKey;
                return (
                  <div
                    key={shirt.id}
                    className={`relative flex flex-col items-center rounded-2xl border-2 p-2 text-center transition-all ${
                      isWearing
                        ? isSleeping
                          ? 'border-[#A5B4FC] bg-[#443C7E]'
                          : 'border-[#F2A6B8] bg-[#FFF0F4]'
                        : isSleeping
                          ? 'border-[#4A427B] bg-[#342E5E]/80'
                          : 'border-[#F1DFCE] bg-[#FFF8F0]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onDeleteCustomShirt(shirt.id)}
                      aria-label={`Delete ${shirt.name}`}
                      title="Delete design"
                      className={`absolute right-1 top-1 z-10 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[10px] transition-transform active:scale-90 ${
                        isSleeping
                          ? 'bg-[#28224C]/90 text-[#F3B7C8]'
                          : 'bg-white/90 text-[#B86878]'
                      }`}
                    >
                      ✕
                    </button>

                    <button
                      type="button"
                      onClick={() => onEquipCustomShirt(shirt.id)}
                      className="flex w-full cursor-pointer flex-col items-center"
                    >
                      <div
                        className={`flex h-12 w-full items-center justify-center rounded-xl p-1 ${
                          isSleeping ? 'bg-[#2B2552]' : 'bg-white/85'
                        }`}
                      >
                        <img
                          src={shirt.dataUrl}
                          alt={shirt.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <span className="font-display mt-1 w-full truncate text-[10.5px] font-bold">
                        {shirt.name}
                      </span>
                      <span
                        className={`mt-1 rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                          isWearing
                            ? 'bg-[#F493AD] text-white'
                            : isSleeping
                              ? 'bg-[#2A244F] text-[#D8D3FF]'
                              : 'bg-[#E9F7EE] text-[#4A8A62]'
                        }`}
                      >
                        {isWearing ? 'Wearing ✓' : 'Wear'}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

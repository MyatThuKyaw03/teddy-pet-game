import { PET_CONFIG, SNACKS } from '../data/messages.js';
import ClosetDrawer from './ClosetDrawer.jsx';

export default function BottomDock({
  isSleeping,
  isFeedOpen,
  isClosetOpen,
  honeyCoins,
  wardrobe,
  onPetButton,
  onToggleFeed,
  onStartPlay,
  onToggleCloset,
  onSelectSnack,
  onToggleSleep,
  onSelectWardrobeItem,
  onUnequipSlot,
  onEquipCustomShirt,
  onDeleteCustomShirt,
  onOpenDesigner,
}) {
  return (
    <footer
      className={`safe-pb-dock relative z-30 shrink-0 border-t px-2.5 pt-2.5 transition-colors duration-700 ${
        isSleeping
          ? 'border-[#3E376B] bg-[#242042]/96'
          : 'border-[#F3DBC7] bg-[#FFF8F0]/96'
      }`}
    >
      {/* Floating Cozy Snack Tray anchored cleanly above dock */}
      {isFeedOpen && (
        <div
          className={`animate-tray-slide absolute bottom-full left-3 right-3 mb-2.5 rounded-[26px] border-2 p-3 shadow-xl ${
            isSleeping
              ? 'border-[#59508C] bg-[#2C2752]/98 text-[#F4EEFF] shadow-[#0C0A1E]/60'
              : 'border-[#F2D1B8] bg-[#FFFBF5]/98 text-[#5D4037] shadow-[#B98E6E]/20'
          }`}
        >
          <div className="mb-2.5 flex items-center justify-between px-1">
            <div>
              <h2 className="font-display text-[15px] font-bold leading-tight">
                Cozy Snack Tray
              </h2>
              <p
                className={`text-[11px] font-semibold ${
                  isSleeping ? 'text-[#BBB5E6]' : 'text-[#9B7A69]'
                }`}
              >
                Pick a treat for {PET_CONFIG.petName}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleFeed}
              aria-label="Close snack tray"
              className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-xs font-bold transition-transform active:scale-90 ${
                isSleeping
                  ? 'bg-[#3D366D] text-[#E3DFFF]'
                  : 'bg-[#F8E7D8] text-[#7D5A4B]'
              }`}
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {SNACKS.map((snack) => {
              const isFreeFallback = snack.id === 'honey-toast' && honeyCoins < snack.cost;
              const effectiveCost = isFreeFallback ? 0 : snack.cost;
              const canAfford = honeyCoins >= effectiveCost;

              return (
                <button
                  key={snack.id}
                  type="button"
                  onClick={() => onSelectSnack(snack, effectiveCost)}
                  className={`group flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-2 py-2 text-left transition-all active:translate-y-[2px] ${
                    canAfford ? 'opacity-100' : 'opacity-65'
                  }`}
                  style={{
                    backgroundColor: isSleeping ? '#383164' : snack.accent,
                    borderColor: isSleeping ? '#544B87' : snack.border,
                  }}
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/75 text-[20px] shadow-xs transition-transform group-hover:scale-105"
                    aria-hidden="true"
                  >
                    {snack.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`font-display whitespace-nowrap text-[11.5px] font-bold leading-tight tracking-tight ${
                        isSleeping ? 'text-[#F8F5FF]' : 'text-[#5A3D32]'
                      }`}
                    >
                      {snack.name}
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-1 text-[10.5px] font-bold">
                      <span className={isSleeping ? 'text-[#CFC8F5]' : 'text-[#8B6251]'}>
                        +{snack.hunger} 🍰
                      </span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                          isFreeFallback
                            ? 'bg-[#FFE5EC] text-[#B84A69]'
                            : isSleeping
                              ? 'bg-[#2A244E] text-[#FFE192]'
                              : 'bg-white/80 text-[#9A631B]'
                        }`}
                      >
                        {isFreeFallback ? 'Free 💕' : `${effectiveCost} 🍯`}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Wardrobe & Custom Wear Drawer anchored cleanly above dock */}
      {isClosetOpen && (
        <ClosetDrawer
          isSleeping={isSleeping}
          honeyCoins={honeyCoins}
          wardrobe={wardrobe}
          onClose={onToggleCloset}
          onSelectItem={onSelectWardrobeItem}
          onUnequipSlot={onUnequipSlot}
          onEquipCustomShirt={onEquipCustomShirt}
          onDeleteCustomShirt={onDeleteCustomShirt}
          onOpenDesigner={onOpenDesigner}
        />
      )}

      {/* 5 Tactile Handheld Dock Buttons */}
      <div className="grid grid-cols-5 gap-1.5">
        {/* PET BUTTON */}
        <button
          type="button"
          onClick={onPetButton}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[18px] border-2 px-1 py-2 transition-all active:translate-y-[2px] ${
            isSleeping
              ? 'border-[#7E567C] bg-[#4A3562] text-[#FFE0F0] shadow-[0_3px_0_#312145] active:shadow-none'
              : 'border-[#F3B7C7] bg-[#FFE4EC] text-[#8E435A] shadow-[0_3px_0_#E8A3B5] active:shadow-none'
          }`}
        >
          <span className="text-[18px] leading-none" aria-hidden="true">
            💗
          </span>
          <span className="font-display text-[11px] font-bold leading-tight">Pet</span>
        </button>

        {/* FEED BUTTON */}
        <button
          type="button"
          onClick={onToggleFeed}
          aria-expanded={isFeedOpen}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[18px] border-2 px-1 py-2 transition-all active:translate-y-[2px] ${
            isFeedOpen
              ? isSleeping
                ? 'translate-y-[1px] border-[#E0B774] bg-[#5E4A44] text-[#FFF1C7] shadow-none'
                : 'translate-y-[1px] border-[#E5AC6E] bg-[#FFE3B8] text-[#7D4B1E] shadow-none'
              : isSleeping
                ? 'border-[#7C6858] bg-[#4A3D4D] text-[#FFE9C2] shadow-[0_3px_0_#2F2636] active:shadow-none'
                : 'border-[#F2CFA3] bg-[#FFF0D6] text-[#8A5423] shadow-[0_3px_0_#E4BA86] active:shadow-none'
          }`}
        >
          <span className="text-[18px] leading-none" aria-hidden="true">
            🍰
          </span>
          <span className="font-display text-[11px] font-bold leading-tight">Feed</span>
        </button>

        {/* PLAY (BEAR-UNO) BUTTON */}
        <button
          type="button"
          onClick={onStartPlay}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[18px] border-2 px-1 py-2 transition-all active:translate-y-[2px] ${
            isSleeping
              ? 'border-[#8D844B] bg-[#4E4836] text-[#FFF3B8] shadow-[0_3px_0_#312D21] active:shadow-none'
              : 'border-[#F2D57E] bg-[#FFF5C8] text-[#8A5D12] shadow-[0_3px_0_#E0BD5B] active:shadow-none'
          }`}
        >
          <span className="text-[18px] leading-none" aria-hidden="true">
            🃏
          </span>
          <span className="font-display text-[11px] font-bold leading-tight">Play</span>
        </button>

        {/* CLOSET BUTTON */}
        <button
          type="button"
          onClick={onToggleCloset}
          aria-expanded={isClosetOpen}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[18px] border-2 px-1 py-2 transition-all active:translate-y-[2px] ${
            isClosetOpen
              ? isSleeping
                ? 'translate-y-[1px] border-[#82C9A8] bg-[#3A5A59] text-[#E0FFF0] shadow-none'
                : 'translate-y-[1px] border-[#8ECBA6] bg-[#D6F3E1] text-[#336B4B] shadow-none'
              : isSleeping
                ? 'border-[#5D8C7B] bg-[#354C55] text-[#D8F9E7] shadow-[0_3px_0_#23353D] active:shadow-none'
                : 'border-[#B6E2C6] bg-[#E6F8EC] text-[#3F7856] shadow-[0_3px_0_#9FD4B2] active:shadow-none'
          }`}
        >
          <span className="text-[18px] leading-none" aria-hidden="true">
            👕
          </span>
          <span className="font-display text-[11px] font-bold leading-tight">Closet</span>
        </button>

        {/* SLEEP / WAKE BUTTON */}
        <button
          type="button"
          onClick={onToggleSleep}
          aria-pressed={isSleeping}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[18px] border-2 px-1 py-2 transition-all active:translate-y-[2px] ${
            isSleeping
              ? 'border-[#8EA0F2] bg-[#46468A] text-[#FFF6C8] shadow-[0_3px_0_#2B2B5C] active:shadow-none'
              : 'border-[#C4CDF6] bg-[#E8ECFF] text-[#4C558F] shadow-[0_3px_0_#AFB9E8] active:shadow-none'
          }`}
        >
          <span className="text-[18px] leading-none" aria-hidden="true">
            {isSleeping ? '☀️' : '🌙'}
          </span>
          <span className="font-display text-[11px] font-bold leading-tight">
            {isSleeping ? 'Wake' : 'Sleep'}
          </span>
        </button>
      </div>

      {/* Gentle micro-hint footer */}
      <p
        className={`mt-2 text-center text-[10.5px] font-semibold tracking-tight ${
          isSleeping ? 'text-[#9F98CE]' : 'text-[#AC8C7A]'
        }`}
      >
        {isSleeping
          ? `${PET_CONFIG.petName} is napping & recharging Energy... 💤`
          : isClosetOpen
            ? `Try on outfits or paint a DIY shirt for ${PET_CONFIG.petName} ✨`
            : `Tap or rub ${PET_CONFIG.petName} for cuddles • Play Bear-Uno for 🍯`}
      </p>
    </footer>
  );
}

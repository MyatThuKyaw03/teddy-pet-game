import { useRef } from 'react';
import BearOutfitOverlay from './BearOutfitOverlay.jsx';

export default function PetStage({
  isSleeping,
  isClosetOpen,
  wardrobe,
  reaction,
  reactionKey,
  speechBubble,
  particles,
  needsHint,
  onPetInteract,
}) {
  const stageRef = useRef(null);
  const pointerStateRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    rubDistance: 0,
    lastRubTrigger: 0,
  });

  const getRelativePoint = (clientX, clientY) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 140, y: 120 };
    return {
      x: Math.max(24, Math.min(rect.width - 24, clientX - rect.left)),
      y: Math.max(20, Math.min(rect.height - 20, clientY - rect.top)),
    };
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pointerStateRef.current = {
      active: true,
      lastX: e.clientX,
      lastY: e.clientY,
      rubDistance: 0,
      lastRubTrigger: Date.now(),
    };
    const pt = getRelativePoint(e.clientX, e.clientY);
    onPetInteract({ x: pt.x, y: pt.y, isRub: false });
  };

  const handlePointerMove = (e) => {
    const ps = pointerStateRef.current;
    if (!ps.active) return;

    const dx = e.clientX - ps.lastX;
    const dy = e.clientY - ps.lastY;
    ps.lastX = e.clientX;
    ps.lastY = e.clientY;
    ps.rubDistance += Math.hypot(dx, dy);

    const now = Date.now();
    if (ps.rubDistance >= 34 && now - ps.lastRubTrigger >= 180) {
      ps.rubDistance = 0;
      ps.lastRubTrigger = now;
      const pt = getRelativePoint(e.clientX, e.clientY);
      onPetInteract({ x: pt.x, y: pt.y, isRub: true });
    }
  };

  const handlePointerEnd = () => {
    pointerStateRef.current.active = false;
    pointerStateRef.current.rubDistance = 0;
  };

  const animationClass =
    reaction === 'squish'
      ? 'animate-bear-squish'
      : reaction === 'chomp'
        ? 'animate-bear-chomp'
        : isSleeping
          ? 'animate-bear-sleep'
          : 'animate-bear-breathe';

  return (
    <div
      ref={stageRef}
      className={`relative flex w-full max-w-[340px] flex-col items-center justify-end px-4 pt-16 transition-transform duration-300 ease-out origin-bottom ${
        isClosetOpen ? '-translate-y-[278px] scale-[0.86]' : 'translate-y-0 scale-100'
      }`}
    >
      {/* Cute Speech Bubble floating above Ko Ko Bear */}
      <div
        className={`pointer-events-none flex w-full items-end justify-center transition-all duration-300 ${
          isClosetOpen ? 'mb-3 min-h-[52px]' : 'mb-4 min-h-[64px]'
        }`}
      >
        {speechBubble && (
          <div
            key={speechBubble.id}
            className={`animate-bubble-pop relative max-w-[290px] rounded-2xl border-2 px-4 py-2 text-center text-[13px] font-semibold leading-snug shadow-md ${
              isSleeping
                ? 'border-[#7E76B5]/60 bg-[#322C5B]/95 text-[#F4EEFF] shadow-[#120F28]/40'
                : 'border-[#F2D1BD] bg-[#FFFDFA]/96 text-[#5E4036] shadow-[#C89C7C]/20'
            }`}
          >
            {speechBubble.text}
            {/* Speech bubble tail */}
            <span
              className={`absolute -bottom-[8px] left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 ${
                isSleeping
                  ? 'border-[#7E76B5]/60 bg-[#322C5B]'
                  : 'border-[#F2D1BD] bg-[#FFFDFA]'
              }`}
            />
          </div>
        )}
      </div>

      {/* Bear Sprite + Percentage-Anchored Layered Outfits */}
      <div className="relative flex flex-col items-center justify-end">
        {/* Subtle floating needs thought badge when hungry/sleepy/lonely */}
        {needsHint && !isSleeping && !isClosetOpen && (
          <div
            className="pointer-events-none absolute -right-2 top-3 z-20 flex items-center gap-1 rounded-full border border-[#F5D2BF] bg-[#FFFBF6]/95 px-2.5 py-1 text-[11px] font-bold text-[#7C5343] shadow-sm animate-bounce"
            style={{ animationDuration: '2.4s' }}
          >
            <span>{needsHint.emoji}</span>
            <span>{needsHint.label}</span>
          </div>
        )}

        {/* Bear Interactive Touch Target */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Pet Ko Ko Bear"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onPetInteract({ x: 165, y: 155, isRub: false });
            }
          }}
          className="relative z-10 cursor-pointer touch-none select-none focus:outline-none"
        >
          {/* Keyed reaction wrapper so bear + layered outfits animate in 100% lockstep */}
          <div key={reaction ? `${reaction}-${reactionKey}` : 'idle'} className={animationClass}>
            <div className="relative inline-block">
              <img
                src="/assets/bear.png"
                alt="Ko Ko Bear the cozy teddy bear"
                draggable={false}
                className={`block h-[218px] w-auto max-w-[230px] object-contain transition-[filter] duration-700 sm:h-[238px] ${
                  isSleeping ? 'brightness-[0.86] saturate-[0.9]' : 'brightness-100'
                }`}
                style={{
                  filter: isSleeping
                    ? 'brightness(0.86) saturate(0.9) drop-shadow(0 8px 16px rgba(14, 11, 34, 0.45))'
                    : 'drop-shadow(0 6px 10px rgba(154, 107, 74, 0.14))',
                }}
              />

              {/* Percentage-anchored SVG + Custom Shirt overlay directly on top of bear.png */}
              <BearOutfitOverlay
                equipped={wardrobe?.equipped}
                customShirts={wardrobe?.customShirts || []}
                isSleeping={isSleeping}
              />
            </div>
          </div>
        </div>

        {/* Subtle Cozy Floor Shadow directly beneath Ko Ko Bear */}
        <div
          className={`animate-shadow-breathe pointer-events-none -mt-5 h-7 w-40 rounded-full blur-[5px] transition-opacity duration-300 ${
            isClosetOpen ? 'opacity-20' : 'opacity-100'
          }`}
          style={{
            background: isSleeping
              ? 'radial-gradient(ellipse at center, rgba(10, 8, 26, 0.72) 0%, rgba(10, 8, 26, 0) 74%)'
              : 'radial-gradient(ellipse at center, rgba(138, 92, 62, 0.45) 0%, rgba(138, 92, 62, 0) 74%)',
          }}
        />
      </div>

      {/* Floating Particles Layer (Hearts, Zzz, Snacks, Honey Coins) */}
      <div className="pointer-events-none absolute inset-0 z-30 overflow-visible">
        {particles.map((p) => {
          if (p.type === 'heart') {
            return (
              <span
                key={p.id}
                className="animate-float-heart absolute select-none"
                style={{
                  left: `${p.x}px`,
                  top: `${p.y}px`,
                  fontSize: `${p.size}px`,
                  '--drift': `${p.drift}px`,
                  '--rot': `${p.rot}deg`,
                }}
              >
                {p.content}
              </span>
            );
          }

          if (p.type === 'zzz') {
            return (
              <span
                key={p.id}
                className="animate-float-zzz font-display absolute font-bold tracking-wide text-[#DCE2FF] drop-shadow-[0_2px_6px_rgba(32,26,70,0.65)]"
                style={{
                  left: `${p.x}px`,
                  top: `${p.y}px`,
                  fontSize: `${p.size}px`,
                }}
              >
                {p.content}
              </span>
            );
          }

          return (
            <span
              key={p.id}
              className="animate-float-pop font-display absolute whitespace-nowrap font-bold drop-shadow-sm"
              style={{
                left: `${p.x}px`,
                top: `${p.y}px`,
                fontSize: `${p.size}px`,
                color: p.color || '#C97B2B',
                '--drift': `${p.drift || 0}px`,
              }}
            >
              {p.content}
            </span>
          );
        })}
      </div>
    </div>
  );
}

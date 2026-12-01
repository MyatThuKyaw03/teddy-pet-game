import { COLOR_THEMES, formatCardSymbol } from '../utils/bearUnoEngine.js';

function WildWheel({ small = false }) {
  const sz = small ? 'h-4 w-4' : 'h-9 w-9';
  return (
    <svg viewBox="0 0 40 40" className={sz} aria-hidden="true">
      <path d="M 20 20 L 20 4 A 16 16 0 0 1 36 20 Z" fill="#F36D82" />
      <path d="M 20 20 L 36 20 A 16 16 0 0 1 20 36 Z" fill="#5CA7F0" />
      <path d="M 20 20 L 20 36 A 16 16 0 0 1 4 20 Z" fill="#5CC387" />
      <path d="M 20 20 L 4 20 A 16 16 0 0 1 20 4 Z" fill="#F4C144" />
      <circle cx="20" cy="20" r="15.5" fill="none" stroke="#FFFDF9" strokeWidth="2.5" />
    </svg>
  );
}

export function UnoCardBack({ size = 'md', className = '' }) {
  const dims =
    size === 'sm'
      ? 'h-[42px] w-[30px] rounded-[7px] border'
      : size === 'lg'
        ? 'h-[108px] w-[74px] rounded-[15px] border-[2.5px]'
        : 'h-[98px] w-[68px] rounded-[14px] border-2';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border-[#FFF9F2] bg-[#5E4036] shadow-md select-none ${dims} ${className}`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 30% 25%, #775347 0%, #583B32 70%, #493028 100%)',
      }}
    >
      <div
        className={`flex items-center justify-center rounded-full border border-[#F7D7B5]/45 bg-[#FFF4E4]/12 ${
          size === 'sm' ? 'h-6 w-5' : 'h-16 w-12 -rotate-12'
        }`}
      >
        <span className={size === 'sm' ? 'text-[10px]' : 'text-[22px]'} aria-hidden="true">
          🧸
        </span>
      </div>
    </div>
  );
}

export default function UnoCard({
  card,
  playable = false,
  dimmed = false,
  size = 'md',
  onClick,
  className = '',
}) {
  const theme = COLOR_THEMES[card.color] || COLOR_THEMES.wild;
  const symbol = formatCardSymbol(card.value);
  const isWild = card.kind === 'wild';

  const dims =
    size === 'lg'
      ? 'h-[110px] w-[76px] rounded-[16px] border-[3px]'
      : 'h-[104px] w-[72px] rounded-[15px] border-[2.5px]';

  const interactiveClasses = onClick
    ? playable
      ? 'cursor-pointer -translate-y-2.5 ring-[2.5px] ring-[#FFFDF8] shadow-[0_10px_18px_rgba(92,56,42,0.28)] active:scale-95 hover:-translate-y-3'
      : 'cursor-not-allowed translate-y-1 opacity-60'
    : dimmed
      ? 'opacity-75'
      : '';

  const Comp = onClick ? 'button' : 'div';

  return (
    <Comp
      type={onClick ? 'button' : undefined}
      onClick={onClick && playable ? onClick : undefined}
      disabled={onClick ? !playable : undefined}
      aria-label={`${theme.short} ${card.value}`}
      className={`relative flex shrink-0 flex-col items-center justify-center overflow-hidden border-[#FFFDF8] transition-all duration-200 select-none ${dims} ${interactiveClasses} ${className}`}
      style={{
        backgroundColor: theme.bg,
        boxShadow:
          playable && onClick
            ? `0 10px 20px -4px ${theme.border}80, 0 0 0 2.5px #FFFDF8`
            : `0 4px 10px rgba(72, 46, 36, 0.2)`,
      }}
    >
      {/* Subtle tilted white pastel inner oval */}
      <div
        className="pointer-events-none absolute inset-x-1.5 inset-y-2.5 -rotate-12 rounded-[50%] bg-white/22"
        aria-hidden="true"
      />

      {/* Top-left corner pip */}
      <span className="font-display pointer-events-none absolute left-1.5 top-1 text-[12px] font-bold leading-none text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)]">
        {isWild && card.value === 'wild' ? 'W' : symbol}
      </span>

      {/* Center Emblem */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        {card.value === 'wild' ? (
          <WildWheel />
        ) : card.value === 'wild4' ? (
          <div className="flex flex-col items-center">
            <WildWheel small />
            <span className="font-display mt-0.5 text-[22px] font-bold leading-none text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.32)]">
              +4
            </span>
          </div>
        ) : (
          <span
            className="font-display text-[30px] font-bold leading-none text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.28)]"
          >
            {symbol}
          </span>
        )}
      </div>

      {/* Bottom-right corner pip */}
      <span className="font-display pointer-events-none absolute bottom-1 right-1.5 rotate-180 text-[12px] font-bold leading-none text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)]">
        {isWild && card.value === 'wild' ? 'W' : symbol}
      </span>
    </Comp>
  );
}

import { PET_CONFIG } from '../data/messages.js';

function StatMeter({ label, value, icon, barColor, trackColor, isSleeping, isLow }) {
  const pct = Math.round(value);
  return (
    <div
      className={`flex flex-col gap-1 rounded-2xl border px-2.5 py-2 transition-colors duration-500 ${
        isSleeping
          ? 'border-[#4D457E]/70 bg-[#2C2750]/85'
          : 'border-[#F2DAC7] bg-[#FFFDFA]/90'
      } ${isLow ? 'ring-2 ring-[#F497A9]/75' : ''}`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="flex items-center gap-1 text-[11px] font-bold tracking-tight">
          <span className="text-[12px] leading-none" aria-hidden="true">
            {icon}
          </span>
          <span className={isSleeping ? 'text-[#DCD7F8]' : 'text-[#7A594B]'}>{label}</span>
        </span>
        <span
          className={`font-display text-[11px] font-semibold tabular-nums ${
            isLow
              ? 'text-[#E16B82]'
              : isSleeping
                ? 'text-[#F5F2FF]'
                : 'text-[#5C3F35]'
          }`}
        >
          {pct}%
        </span>
      </div>
      <div
        className="h-2.5 w-full overflow-hidden rounded-full p-[1.5px]"
        style={{ backgroundColor: trackColor }}
      >
        <div
          className="relative h-full rounded-full transition-[width] duration-500 ease-out"
          style={{
            width: `${pct}%`,
            backgroundColor: barColor,
          }}
        >
          {/* Cute handheld glossy shine strip */}
          <div className="absolute inset-x-1 top-[1.5px] h-[2.5px] rounded-full bg-white/45" />
        </div>
      </div>
    </div>
  );
}

function SoundIcon({ muted }) {
  if (muted) {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5L6 9H3v6h3l5 4V5z" />
        <line x1="22" y1="9" x2="16" y2="15" />
        <line x1="16" y1="9" x2="22" y2="15" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5L6 9H3v6h3l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.8 5.8a9 9 0 0 1 0 12.4" />
    </svg>
  );
}

export default function TopHud({
  stats,
  mood,
  coinPulseKey,
  isSleeping,
  isMuted,
  onToggleMute,
}) {
  return (
    <header
      className={`safe-pt-hud relative z-20 shrink-0 border-b px-3.5 pb-3 transition-colors duration-700 ${
        isSleeping
          ? 'border-[#3E376B] bg-[#242042]/95'
          : 'border-[#F3DBC7] bg-[#FFF8F0]/95'
      }`}
    >
      {/* Top Identity + Honey Coins + Sound Toggle Row */}
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          {/* Cozy miniature bear portrait badge */}
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 shadow-sm transition-colors duration-500 ${
              isSleeping
                ? 'border-[#5F5696] bg-[#363061]'
                : 'border-[#F4D0B8] bg-[#FFF0E2]'
            }`}
          >
            <img
              src="/assets/bear.png"
              alt={PET_CONFIG.petName}
              className="h-8 w-8 object-contain"
              draggable={false}
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1
                className={`font-display truncate text-[16.5px] font-bold leading-tight ${
                  isSleeping ? 'text-[#F8F5FF]' : 'text-[#5A3D32]'
                }`}
              >
                {PET_CONFIG.petName}
              </h1>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  isSleeping
                    ? 'bg-[#3C356C] text-[#D8DCFF]'
                    : 'bg-[#FCE8E6] text-[#B55C6F]'
                }`}
              >
                <span>{mood.emoji}</span>
                <span>{mood.label}</span>
              </span>
            </div>
            <p
              className={`truncate text-[11.5px] font-semibold ${
                isSleeping ? 'text-[#B5AEDF]' : 'text-[#9B7A69]'
              }`}
            >
              {PET_CONFIG.ownerName}&rsquo;s cozy room
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {/* Honey Coins Pill */}
          <div
            key={coinPulseKey}
            className={`animate-coin-bounce flex shrink-0 items-center gap-1 rounded-full border-2 px-2.5 py-1.5 shadow-sm transition-colors duration-500 ${
              isSleeping
                ? 'border-[#6A5A8C] bg-[#362F5E] text-[#FFE59C]'
                : 'border-[#F3D28B] bg-[#FFF6D6] text-[#8E5B17]'
            }`}
            aria-label={`${stats.honeyCoins} Honey Coins`}
          >
            <span className="text-[14px] leading-none" aria-hidden="true">
              🍯
            </span>
            <span className="font-display text-[13.5px] font-bold tabular-nums leading-none">
              {stats.honeyCoins}
            </span>
          </div>

          {/* Sound Mute Toggle */}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
            aria-pressed={isMuted}
            title={isMuted ? 'Sound off' : 'Sound on'}
            className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 shadow-xs transition-all active:scale-90 ${
              isMuted
                ? isSleeping
                  ? 'border-[#50487D] bg-[#2D2752] text-[#9A92C8]'
                  : 'border-[#EAD6C5] bg-[#F7ECE1] text-[#A88A7A]'
                : isSleeping
                  ? 'border-[#6A5F9E] bg-[#3A3368] text-[#EDE9FF]'
                  : 'border-[#F2D2BC] bg-[#FFFDFA] text-[#7A5545]'
            }`}
          >
            <SoundIcon muted={isMuted} />
          </button>
        </div>
      </div>

      {/* 3 Compact Cozy Stat Bars */}
      <div className="grid grid-cols-3 gap-2">
        <StatMeter
          label="Hunger"
          value={stats.hunger}
          icon="🍰"
          barColor="#F6A28C"
          trackColor={isSleeping ? '#3F3769' : '#FDE8DF'}
          isSleeping={isSleeping}
          isLow={stats.hunger <= 30}
        />
        <StatMeter
          label="Happy"
          value={stats.happiness}
          icon="💗"
          barColor="#F594B2"
          trackColor={isSleeping ? '#3F3769' : '#FCE4EC'}
          isSleeping={isSleeping}
          isLow={stats.happiness <= 30}
        />
        <StatMeter
          label="Energy"
          value={stats.energy}
          icon={isSleeping ? '🌙' : '✨'}
          barColor={isSleeping ? '#9FB7FF' : '#F3C75F'}
          trackColor={isSleeping ? '#3F3769' : '#FBF1D4'}
          isSleeping={isSleeping}
          isLow={stats.energy <= 30 && !isSleeping}
        />
      </div>
    </header>
  );
}

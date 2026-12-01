export default function BedroomScene({ isSleeping, onToggleLamp, children }) {
  return (
    <div
      className="relative flex-1 min-h-0 w-full overflow-hidden transition-colors duration-700"
      style={{
        backgroundColor: isSleeping ? '#252142' : '#FFF7EC',
      }}
    >
      {/* Full cozy illustrated bedroom SVG backdrop */}
      <svg
        viewBox="0 0 390 580"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full pointer-events-none select-none"
        aria-hidden="true"
      >
        <defs>
          {/* Day & Night Wall Gradients */}
          <linearGradient id="wallDay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF6E8" />
            <stop offset="65%" stopColor="#FDECD9" />
            <stop offset="100%" stopColor="#F8DFC6" />
          </linearGradient>
          <linearGradient id="wallNight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#231F40" />
            <stop offset="65%" stopColor="#2D2850" />
            <stop offset="100%" stopColor="#262244" />
          </linearGradient>

          {/* Subtle pastel wallpaper vertical stripes */}
          <pattern id="wallStripesDay" width="26" height="26" patternUnits="userSpaceOnUse">
            <rect width="13" height="26" fill="rgba(255,255,255,0.28)" />
          </pattern>
          <pattern id="wallStripesNight" width="26" height="26" patternUnits="userSpaceOnUse">
            <rect width="13" height="26" fill="rgba(166,177,246,0.04)" />
          </pattern>

          {/* Window Sky Gradients */}
          <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BEE0FA" />
            <stop offset="65%" stopColor="#D9EEFF" />
            <stop offset="100%" stopColor="#FFF5E4" />
          </linearGradient>
          <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#171636" />
            <stop offset="60%" stopColor="#272659" />
            <stop offset="100%" stopColor="#3B3674" />
          </linearGradient>

          {/* Floor Gradient */}
          <linearGradient id="floorDay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EED1B1" />
            <stop offset="100%" stopColor="#DFBA93" />
          </linearGradient>
          <linearGradient id="floorNight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#26213F" />
            <stop offset="100%" stopColor="#1C1832" />
          </linearGradient>

          {/* Warm lamp glow (Day / cozy lamp on) */}
          <radialGradient id="lampWarmGlow" cx="50%" cy="48%" r="50%">
            <stop offset="0%" stopColor="#FFE8A3" stopOpacity="0.62" />
            <stop offset="48%" stopColor="#FFD384" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#FFD384" stopOpacity="0" />
          </radialGradient>

          {/* Gentle moonlight wash through window at night */}
          <linearGradient id="moonBeam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C8D7FF" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#C8D7FF" stopOpacity="0" />
          </linearGradient>

          {/* Sunbeam in day */}
          <linearGradient id="sunBeam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF9DF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFF9DF" stopOpacity="0" />
          </linearGradient>

          {/* Arched Window Clip Path */}
          <clipPath id="windowClip">
            <path d="M 38 112 A 42 42 0 0 1 122 112 L 122 206 L 38 206 Z" />
          </clipPath>
        </defs>

        {/* Upper Wall */}
        <rect
          x="0"
          y="0"
          width="390"
          height="395"
          fill={isSleeping ? 'url(#wallNight)' : 'url(#wallDay)'}
        />
        <rect
          x="0"
          y="0"
          width="390"
          height="295"
          fill={isSleeping ? 'url(#wallStripesNight)' : 'url(#wallStripesDay)'}
        />

        {/* Cozy Wainscoting Lower Wall */}
        <rect
          x="0"
          y="292"
          width="390"
          height="104"
          fill={isSleeping ? '#29244A' : '#FCE5CE'}
        />
        {/* Wainscoting panels */}
        {[16, 92, 168, 244, 320].map((px) => (
          <rect
            key={px}
            x={px}
            y="306"
            width="58"
            height="74"
            rx="6"
            fill="none"
            stroke={isSleeping ? 'rgba(155,163,230,0.12)' : 'rgba(204,158,122,0.28)'}
            strokeWidth="2"
          />
        ))}
        {/* Chair rail trim */}
        <rect
          x="0"
          y="288"
          width="390"
          height="8"
          fill={isSleeping ? '#3A3462' : '#FFF4E6'}
        />
        <rect
          x="0"
          y="295"
          width="390"
          height="2.5"
          fill={isSleeping ? 'rgba(0,0,0,0.22)' : 'rgba(196,149,112,0.22)'}
        />

        {/* Baseboard */}
        <rect
          x="0"
          y="386"
          width="390"
          height="14"
          fill={isSleeping ? '#37315D' : '#FFF4E6'}
        />
        <line
          x1="0"
          y1="386"
          x2="390"
          y2="386"
          stroke={isSleeping ? 'rgba(170,180,250,0.15)' : 'rgba(196,149,112,0.28)'}
          strokeWidth="1.5"
        />

        {/* Wooden Floorboards */}
        <rect
          x="0"
          y="400"
          width="390"
          height="180"
          fill={isSleeping ? 'url(#floorNight)' : 'url(#floorDay)'}
        />
        {[428, 462, 500, 542].map((fy) => (
          <line
            key={fy}
            x1="0"
            y1={fy}
            x2="390"
            y2={fy}
            stroke={isSleeping ? 'rgba(12,10,28,0.45)' : 'rgba(179,134,94,0.28)'}
            strokeWidth="1.5"
          />
        ))}
        {/* Subtle vertical plank joints */}
        <g stroke={isSleeping ? 'rgba(12,10,28,0.35)' : 'rgba(179,134,94,0.22)'} strokeWidth="1.2">
          <line x1="95" y1="400" x2="88" y2="428" />
          <line x1="268" y1="400" x2="276" y2="428" />
          <line x1="168" y1="428" x2="164" y2="462" />
          <line x1="330" y1="428" x2="338" y2="462" />
          <line x1="65" y1="462" x2="56" y2="500" />
          <line x1="295" y1="462" x2="306" y2="500" />
          <line x1="205" y1="500" x2="205" y2="542" />
        </g>

        {/* --- ARCHED COZY WINDOW (Upper Left) --- */}
        <g>
          {/* Window outer frame shadow */}
          <path
            d="M 32 112 A 48 48 0 0 1 128 112 L 128 214 L 32 214 Z"
            fill={isSleeping ? 'rgba(12,10,28,0.35)' : 'rgba(196,154,122,0.22)'}
            transform="translate(2, 4)"
          />
          {/* Window outer wooden cream frame */}
          <path
            d="M 32 112 A 48 48 0 0 1 128 112 L 128 212 L 32 212 Z"
            fill={isSleeping ? '#433D6E' : '#FFF9F0'}
            stroke={isSleeping ? '#544E84' : '#E7C9AE'}
            strokeWidth="2.5"
          />

          {/* Sky + Clouds or Moon & Stars clipped inside window */}
          <g clipPath="url(#windowClip)">
            <rect
              x="36"
              y="66"
              width="90"
              height="144"
              fill={isSleeping ? 'url(#skyNight)' : 'url(#skyDay)'}
            />
            {isSleeping ? (
              <g>
                {/* Glowing Crescent Moon */}
                <circle cx="96" cy="105" r="15" fill="#FFEAA7" />
                <circle cx="102" cy="101" r="13" fill="#21204C" />
                {/* Twinkling Stars */}
                <circle cx="56" cy="96" r="2.2" fill="#FFF7D6" className="animate-star-twinkle" />
                <circle
                  cx="72"
                  cy="122"
                  r="1.7"
                  fill="#DDE6FF"
                  className="animate-star-twinkle"
                  style={{ animationDelay: '0.8s' }}
                />
                <circle
                  cx="52"
                  cy="146"
                  r="1.9"
                  fill="#FFF7D6"
                  className="animate-star-twinkle"
                  style={{ animationDelay: '1.5s' }}
                />
                <circle
                  cx="104"
                  cy="142"
                  r="1.5"
                  fill="#DDE6FF"
                  className="animate-star-twinkle"
                  style={{ animationDelay: '0.4s' }}
                />
                <circle
                  cx="82"
                  cy="86"
                  r="1.4"
                  fill="#FFF7D6"
                  className="animate-star-twinkle"
                  style={{ animationDelay: '1.9s' }}
                />
                {/* Distant sleepy hills */}
                <path
                  d="M 34 196 Q 66 176 96 190 Q 114 182 128 192 L 128 210 L 34 210 Z"
                  fill="#2E2A5C"
                />
              </g>
            ) : (
              <g>
                {/* Warm Pastel Sun Glow */}
                <circle cx="98" cy="100" r="14" fill="#FFF2B8" opacity="0.95" />
                <circle cx="98" cy="100" r="22" fill="#FFF2B8" opacity="0.32" />
                {/* Fluffy Drifting Clouds */}
                <g className="animate-cloud-drift">
                  <g fill="#FFFFFF" opacity="0.92">
                    <circle cx="58" cy="126" r="10" />
                    <circle cx="70" cy="122" r="12" />
                    <circle cx="82" cy="127" r="9" />
                    <rect x="56" y="125" width="27" height="11" rx="5" />
                  </g>
                </g>
                <g
                  className="animate-cloud-drift"
                  style={{ animationDuration: '21s', animationDelay: '-6s' }}
                >
                  <g fill="#FFFFFF" opacity="0.78">
                    <circle cx="84" cy="158" r="8" />
                    <circle cx="95" cy="155" r="10" />
                    <circle cx="105" cy="159" r="7.5" />
                  </g>
                </g>
                {/* Soft pastel hill */}
                <path
                  d="M 34 196 Q 66 176 96 190 Q 114 182 128 192 L 128 210 L 34 210 Z"
                  fill="#CBE5C8"
                />
              </g>
            )}
          </g>

          {/* Window mullions */}
          <line
            x1="80"
            y1="70"
            x2="80"
            y2="206"
            stroke={isSleeping ? '#433D6E' : '#FFF9F0'}
            strokeWidth="4.5"
          />
          <line
            x1="38"
            y1="146"
            x2="122"
            y2="146"
            stroke={isSleeping ? '#433D6E' : '#FFF9F0'}
            strokeWidth="4.5"
          />

          {/* Cozy Soft Tied Curtains */}
          <path
            d="M 32 108 Q 52 130 42 168 Q 50 192 34 214 L 26 214 L 26 108 Z"
            fill={isSleeping ? '#594D82' : '#FAD5DC'}
            stroke={isSleeping ? '#43386B' : '#EDB5C0'}
            strokeWidth="1.5"
          />
          <path
            d="M 128 108 Q 108 130 118 168 Q 110 192 126 214 L 134 214 L 134 108 Z"
            fill={isSleeping ? '#594D82' : '#FAD5DC'}
            stroke={isSleeping ? '#43386B' : '#EDB5C0'}
            strokeWidth="1.5"
          />
          {/* Window Sill */}
          <rect
            x="24"
            y="208"
            width="112"
            height="10"
            rx="5"
            fill={isSleeping ? '#524B80' : '#FFF8EE'}
            stroke={isSleeping ? '#3F3967' : '#E5C6AB'}
            strokeWidth="1.8"
          />
        </g>

        {/* Soft diagonal window light rays */}
        <polygon
          points="38,212 122,212 246,432 110,432"
          fill={isSleeping ? 'url(#moonBeam)' : 'url(#sunBeam)'}
        />

        {/* --- COZY FLOATING WALL SHELF & TINY ART (Upper Right) --- */}
        <g>
          {/* Floating shelf */}
          <rect
            x="266"
            y="148"
            width="92"
            height="9"
            rx="4.5"
            fill={isSleeping ? '#4A4173' : '#E5BA92'}
            stroke={isSleeping ? '#372F5A' : '#CFA076'}
            strokeWidth="1.5"
          />
          {/* Tiny honey jar on shelf */}
          <g transform="translate(278, 121)">
            <rect
              x="2"
              y="7"
              width="20"
              height="20"
              rx="6"
              fill={isSleeping ? '#A98249' : '#F8C65B'}
              stroke={isSleeping ? '#6D522D' : '#D49A37'}
              strokeWidth="1.5"
            />
            <rect
              x="4"
              y="3"
              width="16"
              height="5"
              rx="2.5"
              fill={isSleeping ? '#6C5E96' : '#FFF6E5'}
              stroke={isSleeping ? '#4E4373' : '#DFB889'}
              strokeWidth="1.2"
            />
            <circle cx="12" cy="17" r="3.2" fill={isSleeping ? '#D8BA7C' : '#FFF4D2'} />
          </g>

          {/* Cute potted baby plant on shelf */}
          <g transform="translate(320, 114)">
            <ellipse
              cx="14"
              cy="14"
              rx="6"
              ry="10"
              transform="rotate(-22 14 14)"
              fill={isSleeping ? '#4D756A' : '#96CFA2'}
            />
            <ellipse
              cx="22"
              cy="15"
              rx="6"
              ry="10"
              transform="rotate(24 22 15)"
              fill={isSleeping ? '#3F655B' : '#7EC08D'}
            />
            <ellipse
              cx="18"
              cy="12"
              rx="5"
              ry="9"
              fill={isSleeping ? '#5A8579' : '#A9DBA9'}
            />
            <path
              d="M 8 20 L 28 20 L 25 34 L 11 34 Z"
              fill={isSleeping ? '#7C5462' : '#EFA395'}
              stroke={isSleeping ? '#5B3C47' : '#D48374'}
              strokeWidth="1.4"
            />
            <rect
              x="6"
              y="18"
              width="24"
              height="4.5"
              rx="2"
              fill={isSleeping ? '#8D6170' : '#F6B5A8'}
            />
          </g>

          {/* Small framed stitched-heart wall art below shelf */}
          <g transform="translate(284, 178)">
            {/* Hanging nail & string */}
            <circle cx="28" cy="-8" r="2" fill={isSleeping ? '#6E6699' : '#C9A280'} />
            <path
              d="M 18 2 L 28 -8 L 38 2"
              fill="none"
              stroke={isSleeping ? '#6E6699' : '#C9A280'}
              strokeWidth="1.3"
            />
            <rect
              x="4"
              y="2"
              width="48"
              height="56"
              rx="8"
              fill={isSleeping ? '#4B4478' : '#E8C3A0'}
              stroke={isSleeping ? '#3A3461' : '#CFA27A'}
              strokeWidth="2"
            />
            <rect
              x="10"
              y="8"
              width="36"
              height="44"
              rx="4"
              fill={isSleeping ? '#312C54' : '#FFFBF3'}
            />
            {/* Tiny pastel heart inside frame */}
            <path
              d="M 28 40 C 28 40 16 32 16 24 C 16 20 19.2 17.5 22.5 17.5 C 25 17.5 27 19 28 21 C 29 19 31 17.5 33.5 17.5 C 36.8 17.5 40 20 40 24 C 40 32 28 40 28 40 Z"
              fill={isSleeping ? '#A97095' : '#F7A2B6'}
            />
          </g>
        </g>

        {/* --- COZY FLOOR CUSHION (Lower Left) --- */}
        <g transform="translate(14, 382)">
          <ellipse
            cx="42"
            cy="42"
            rx="38"
            ry="11"
            fill={isSleeping ? 'rgba(10,8,24,0.45)' : 'rgba(155,112,78,0.2)'}
          />
          <rect
            x="6"
            y="14"
            width="72"
            height="30"
            rx="15"
            fill={isSleeping ? '#54467A' : '#FAD6DC'}
            stroke={isSleeping ? '#3F3461' : '#E5B0BA'}
            strokeWidth="2"
          />
          <path
            d="M 16 28 Q 42 35 68 28"
            fill="none"
            stroke={isSleeping ? '#6D5C96' : '#F3BDC7'}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Small top throw pillow */}
          <rect
            x="16"
            y="-4"
            width="50"
            height="24"
            rx="11"
            transform="rotate(-8 41 8)"
            fill={isSleeping ? '#44537D' : '#FFF3D1'}
            stroke={isSleeping ? '#334063' : '#EAD29A'}
            strokeWidth="1.8"
          />
        </g>

        {/* --- BEDSIDE NIGHTSTAND & COZY LAMP (Lower Right) --- */}
        <g transform="translate(284, 304)">
          {/* Warm lamp halo when awake (lamp on) */}
          {!isSleeping && (
            <circle cx="48" cy="24" r="76" fill="url(#lampWarmGlow)" />
          )}

          {/* Nightstand floor shadow */}
          <ellipse
            cx="48"
            cy="116"
            rx="44"
            ry="10"
            fill={isSleeping ? 'rgba(8,6,20,0.45)' : 'rgba(150,108,74,0.22)'}
          />

          {/* Nightstand body */}
          <rect
            x="10"
            y="52"
            width="76"
            height="58"
            rx="10"
            fill={isSleeping ? '#413969' : '#E8BE96'}
            stroke={isSleeping ? '#2F2852' : '#CE9D72'}
            strokeWidth="2"
          />
          {/* Nightstand top surface */}
          <rect
            x="6"
            y="46"
            width="84"
            height="10"
            rx="5"
            fill={isSleeping ? '#524980' : '#F5D4B2'}
            stroke={isSleeping ? '#3B3461' : '#CE9D72'}
            strokeWidth="1.8"
          />
          {/* Drawer */}
          <rect
            x="18"
            y="64"
            width="60"
            height="22"
            rx="5"
            fill={isSleeping ? '#362F5A' : '#F2CCA6'}
            stroke={isSleeping ? '#282246' : '#CFA075'}
            strokeWidth="1.5"
          />
          <circle cx="48" cy="75" r="3.5" fill={isSleeping ? '#7C70AD' : '#FFF4E0'} />
          {/* Little wooden legs */}
          <rect x="16" y="108" width="9" height="10" rx="4" fill={isSleeping ? '#332C55' : '#CFA075'} />
          <rect x="71" y="108" width="9" height="10" rx="4" fill={isSleeping ? '#332C55' : '#CFA075'} />

          {/* Cozy Bedside Lamp */}
          {/* Lamp base */}
          <ellipse cx="48" cy="44" rx="14" ry="5" fill={isSleeping ? '#5D548C' : '#FFF7E8'} stroke={isSleeping ? '#433B6B' : '#DFC3A5'} strokeWidth="1.5" />
          <rect x="44" y="24" width="8" height="20" rx="3" fill={isSleeping ? '#554C82' : '#E9C39C'} />
          {/* Little pull chain */}
          <line x1="58" y1="26" x2="58" y2="38" stroke={isSleeping ? '#8D84BD' : '#C99862'} strokeWidth="1.4" />
          <circle cx="58" cy="39" r="2.6" fill={isSleeping ? '#A99FE0' : '#F4C15D'} />
          {/* Lamp shade */}
          <path
            d="M 27 28 L 34 4 C 35 1 61 1 62 4 L 69 28 Z"
            fill={isSleeping ? '#4B4479' : '#FFF0B8'}
            stroke={isSleeping ? '#38325E' : '#E5BE74'}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Subtle glowing bulb peek under shade */}
          {!isSleeping && <ellipse cx="48" cy="28" rx="14" ry="3.5" fill="#FFFBE0" />}
        </g>

        {/* --- COZY OVAL BRAIDED RUG IN CENTER --- */}
        <g transform="translate(195, 488)">
          <ellipse
            cx="0"
            cy="4"
            rx="132"
            ry="44"
            fill={isSleeping ? 'rgba(10,8,24,0.32)' : 'rgba(155,112,78,0.16)'}
          />
          <ellipse
            cx="0"
            cy="0"
            rx="130"
            ry="42"
            fill={isSleeping ? '#4A3E70' : '#FAD5DC'}
            stroke={isSleeping ? '#5E508A' : '#F2BBC6'}
            strokeWidth="2.5"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="106"
            ry="33"
            fill={isSleeping ? '#3C3360' : '#FFF4E4'}
            stroke={isSleeping ? '#52477D' : '#F2D4B4'}
            strokeWidth="2"
            strokeDasharray="6 5"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="78"
            ry="23"
            fill={isSleeping ? '#4E4478' : '#FCE5D2'}
          />
        </g>
      </svg>

      {/* Clickable bedside lamp hotspot (Easter egg toggle for Sleep/Wake!) */}
      <button
        type="button"
        onClick={onToggleLamp}
        aria-label={isSleeping ? 'Turn cozy lamp on' : 'Turn cozy lamp off for bedtime'}
        title={isSleeping ? 'Turn lamp on' : 'Turn lamp off'}
        className="absolute right-[4%] bottom-[29%] z-20 h-20 w-20 cursor-pointer rounded-full bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
      />

      {/* Dreamy night-time lighting wash */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          isSleeping ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 56%, rgba(126, 134, 219, 0.08) 0%, rgba(18, 16, 40, 0.34) 80%)',
        }}
      />

      {/* Foreground interactive pet stage */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-end pb-5">
        {children}
      </div>
    </div>
  );
}

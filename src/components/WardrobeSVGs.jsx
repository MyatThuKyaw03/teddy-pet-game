/**
 * Crisp, cozy hand-drawn pastel SVG accessories styled to match Ko Ko Bear's
 * warm cocoa outlines (#5B3A29) and soft pastel palette.
 */

export function WardrobeItemSvg({ itemId, className = 'h-full w-full' }) {
  switch (itemId) {
    /* ================= HEAD ACCESSORIES ================= */
    case 'beret':
      return (
        <svg viewBox="0 0 220 96" className={className} aria-hidden="true">
          {/* Little beret top stem */}
          <path
            d="M 103 20 Q 108 6 116 10"
            fill="none"
            stroke="#663E38"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Main soft plush raspberry-blush beret dome */}
          <path
            d="M 24 66 C 14 34, 58 14, 114 16 C 168 18, 206 36, 198 62 C 192 78, 152 80, 110 78 C 66 76, 30 80, 24 66 Z"
            fill="#F49CB2"
            stroke="#5D3A34"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {/* Soft cream-pink highlight curve */}
          <path
            d="M 48 44 C 74 26, 134 24, 166 38"
            fill="none"
            stroke="#FFD6E0"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.75"
          />
          {/* Soft cozy brim band */}
          <path
            d="M 38 72 Q 112 62 184 68 Q 186 80 176 82 Q 110 74 44 82 Q 36 80 38 72 Z"
            fill="#DE7D96"
            stroke="#5D3A34"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          {/* Tiny golden embroidered heart pin */}
          <path
            d="M 152 58 C 152 58 144 52 144 47 C 144 44.5 146 43 148.5 43 C 150 43 151.3 44 152 45.3 C 152.7 44 154 43 155.5 43 C 158 43 160 44.5 160 47 C 160 52 152 58 152 58 Z"
            fill="#FFE28A"
            stroke="#5D3A34"
            strokeWidth="2.4"
          />
        </svg>
      );

    case 'frog-hat':
      return (
        <svg viewBox="0 0 220 120" className={className} aria-hidden="true">
          {/* Left frog eye bump */}
          <circle
            cx="64"
            cy="36"
            r="24"
            fill="#95D59B"
            stroke="#4B4333"
            strokeWidth="5"
          />
          {/* Right frog eye bump */}
          <circle
            cx="156"
            cy="36"
            r="24"
            fill="#95D59B"
            stroke="#4B4333"
            strokeWidth="5"
          />
          {/* Plush knitted sage dome hugging head between ears */}
          <path
            d="M 24 94 C 24 44, 62 24, 110 24 C 158 24, 196 44, 196 94 C 164 80, 56 80, 24 94 Z"
            fill="#95D59B"
            stroke="#4B4333"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {/* Ribbed cuff band */}
          <path
            d="M 22 92 Q 110 74 198 92 Q 198 106 188 108 Q 110 92 32 108 Q 22 106 22 92 Z"
            fill="#7EC486"
            stroke="#4B4333"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Cute frog eyes white & glossy pupils */}
          <circle cx="64" cy="36" r="14" fill="#FFFDF8" stroke="#4B4333" strokeWidth="3.2" />
          <circle cx="66" cy="36" r="7.5" fill="#3B2B26" />
          <circle cx="69" cy="33" r="2.8" fill="#FFFFFF" />
          <circle cx="156" cy="36" r="14" fill="#FFFDF8" stroke="#4B4333" strokeWidth="3.2" />
          <circle cx="154" cy="36" r="7.5" fill="#3B2B26" />
          <circle cx="157" cy="33" r="2.8" fill="#FFFFFF" />
          {/* Tiny rosy frog blush cheeks & happy smile */}
          <ellipse cx="64" cy="64" rx="9" ry="5" fill="#F8A8B8" opacity="0.85" />
          <ellipse cx="156" cy="64" rx="9" ry="5" fill="#F8A8B8" opacity="0.85" />
          <path
            d="M 96 62 Q 110 73 124 62"
            fill="none"
            stroke="#4B4333"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'crown':
      return (
        <svg viewBox="0 0 150 96" className={className} aria-hidden="true">
          {/* Crown body */}
          <path
            d="M 20 76 L 14 28 L 48 52 L 75 18 L 102 52 L 136 28 L 130 76 Q 75 88 20 76 Z"
            fill="#FFD66B"
            stroke="#6A4426"
            strokeWidth="4.8"
            strokeLinejoin="round"
          />
          {/* Warm gold shading stripe */}
          <path
            d="M 22 68 Q 75 78 128 68 L 129 76 Q 75 87 21 76 Z"
            fill="#F4B740"
          />
          {/* Crown peak pearls */}
          <circle cx="14" cy="24" r="6.5" fill="#FFF7D6" stroke="#6A4426" strokeWidth="3.5" />
          <circle cx="75" cy="14" r="8" fill="#FFF7D6" stroke="#6A4426" strokeWidth="3.5" />
          <circle cx="136" cy="24" r="6.5" fill="#FFF7D6" stroke="#6A4426" strokeWidth="3.5" />
          {/* Pastel ruby heart gem in center + side gems */}
          <path
            d="M 75 68 C 75 68 65 61 65 55 C 65 52 67.5 50 70.2 50 C 72.3 50 74 51.2 75 52.8 C 76 51.2 77.7 50 79.8 50 C 82.5 50 85 52 85 55 C 85 61 75 68 75 68 Z"
            fill="#F78DA7"
            stroke="#6A4426"
            strokeWidth="2.8"
          />
          <circle cx="44" cy="63" r="4.5" fill="#9ED7F8" stroke="#6A4426" strokeWidth="2.4" />
          <circle cx="106" cy="63" r="4.5" fill="#9ED7F8" stroke="#6A4426" strokeWidth="2.4" />
        </svg>
      );

    case 'daisy-bow':
      return (
        <svg viewBox="0 0 130 88" className={className} aria-hidden="true">
          <g transform="rotate(14 65 44)">
            {/* Left loop */}
            <path
              d="M 60 44 C 36 16, 10 22, 14 48 C 18 70, 44 68, 60 50 Z"
              fill="#FFCBD8"
              stroke="#633D36"
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            {/* Right loop */}
            <path
              d="M 70 44 C 94 16, 120 22, 116 48 C 112 70, 86 68, 70 50 Z"
              fill="#FFCBD8"
              stroke="#633D36"
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            {/* Cute polka dots on bow */}
            <circle cx="32" cy="40" r="3.2" fill="#FFFDF9" />
            <circle cx="43" cy="52" r="2.8" fill="#FFFDF9" />
            <circle cx="98" cy="40" r="3.2" fill="#FFFDF9" />
            <circle cx="87" cy="52" r="2.8" fill="#FFFDF9" />
            {/* Center knot */}
            <rect
              x="55"
              y="35"
              width="20"
              height="22"
              rx="8"
              fill="#F59AB2"
              stroke="#633D36"
              strokeWidth="4"
            />
          </g>
        </svg>
      );

    /* ================= EYEWEAR ACCESSORIES ================= */
    case 'round-glasses':
      return (
        <svg viewBox="0 0 220 80" className={className} aria-hidden="true">
          {/* Subtle temple arms */}
          <path d="M 6 38 L 24 41" stroke="#6E4732" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M 214 35 L 196 38" stroke="#6E4732" strokeWidth="5.5" strokeLinecap="round" />
          {/* Curved nose bridge */}
          <path
            d="M 88 41 Q 111 32 134 39"
            fill="none"
            stroke="#6E4732"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Left lens */}
          <circle
            cx="57"
            cy="43"
            r="28"
            fill="rgba(255, 252, 245, 0.24)"
            stroke="#6E4732"
            strokeWidth="5.5"
          />
          {/* Right lens */}
          <circle
            cx="164"
            cy="40"
            r="28"
            fill="rgba(255, 252, 245, 0.24)"
            stroke="#6E4732"
            strokeWidth="5.5"
          />
          {/* Gold inner rim glint */}
          <circle cx="57" cy="43" r="24" fill="none" stroke="#F4C97A" strokeWidth="2" opacity="0.7" />
          <circle cx="164" cy="40" r="24" fill="none" stroke="#F4C97A" strokeWidth="2" opacity="0.7" />
          {/* Soft glass reflections */}
          <path
            d="M 41 31 Q 47 24 56 24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.8"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M 148 28 Q 154 21 163 21"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.8"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      );

    case 'heart-shades':
      return (
        <svg viewBox="0 0 224 84" className={className} aria-hidden="true">
          {/* Temple arms */}
          <path d="M 5 34 L 22 36" stroke="#FFF4F7" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M 219 32 L 202 34" stroke="#FFF4F7" strokeWidth="5.5" strokeLinecap="round" />
          {/* Bridge */}
          <path
            d="M 88 35 Q 112 27 136 33"
            fill="none"
            stroke="#663742"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Left Heart Lens */}
          <g transform="translate(57, 44)">
            <path
              d="M 0 27 C -24 14, -34 -3, -29 -17 C -24 -29, -9 -29, 0 -17 C 9 -29, 24 -29, 29 -17 C 34 -3, 24 14, 0 27 Z"
              fill="rgba(247, 134, 166, 0.72)"
              stroke="#FFF6F8"
              strokeWidth="6.5"
              strokeLinejoin="round"
            />
            <path
              d="M 0 27 C -24 14, -34 -3, -29 -17 C -24 -29, -9 -29, 0 -17 C 9 -29, 24 -29, 29 -17 C 34 -3, 24 14, 0 27 Z"
              fill="none"
              stroke="#663742"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M -18 -12 Q -12 -19 -6 -16" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
          </g>
          {/* Right Heart Lens */}
          <g transform="translate(167, 41)">
            <path
              d="M 0 27 C -24 14, -34 -3, -29 -17 C -24 -29, -9 -29, 0 -17 C 9 -29, 24 -29, 29 -17 C 34 -3, 24 14, 0 27 Z"
              fill="rgba(247, 134, 166, 0.72)"
              stroke="#FFF6F8"
              strokeWidth="6.5"
              strokeLinejoin="round"
            />
            <path
              d="M 0 27 C -24 14, -34 -3, -29 -17 C -24 -29, -9 -29, 0 -17 C 9 -29, 24 -29, 29 -17 C 34 -3, 24 14, 0 27 Z"
              fill="none"
              stroke="#663742"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M -18 -12 Q -12 -19 -6 -16" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
          </g>
        </svg>
      );

    case 'star-shades':
      return (
        <svg viewBox="0 0 224 88" className={className} aria-hidden="true">
          {/* Bridge */}
          <path
            d="M 88 40 Q 112 32 136 38"
            fill="none"
            stroke="#5D446E"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Left Star Lens */}
          <g transform="translate(57, 46)">
            <polygon
              points="0,-32 9,-11 32,-9 14,6 20,29 0,16 -20,29 -14,6 -32,-9 -9,-11"
              fill="rgba(255, 224, 122, 0.76)"
              stroke="#5D446E"
              strokeWidth="4.4"
              strokeLinejoin="round"
            />
            <path d="M -11 -7 L -3 -16" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.9" />
          </g>
          {/* Right Star Lens */}
          <g transform="translate(167, 43)">
            <polygon
              points="0,-32 9,-11 32,-9 14,6 20,29 0,16 -20,29 -14,6 -32,-9 -9,-11"
              fill="rgba(255, 224, 122, 0.76)"
              stroke="#5D446E"
              strokeWidth="4.4"
              strokeLinejoin="round"
            />
            <path d="M -11 -7 L -3 -16" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.9" />
          </g>
        </svg>
      );

    /* ================= NECK / CHEST ACCESSORIES ================= */
    case 'red-bowtie':
      return (
        <svg viewBox="0 0 150 74" className={className} aria-hidden="true">
          {/* Left bow wing */}
          <path
            d="M 68 37 L 18 14 C 10 26, 10 48, 18 60 L 68 43 Z"
            fill="#E75A6E"
            stroke="#5D2D34"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Right bow wing */}
          <path
            d="M 82 37 L 132 14 C 140 26, 140 48, 132 60 L 82 43 Z"
            fill="#E75A6E"
            stroke="#5D2D34"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Soft fabric fold creases */}
          <path d="M 38 35 L 58 38" stroke="#B63C4E" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M 112 35 L 92 38" stroke="#B63C4E" strokeWidth="3.2" strokeLinecap="round" />
          {/* Center knot */}
          <rect
            x="62"
            y="24"
            width="26"
            height="30"
            rx="10"
            fill="#F47486"
            stroke="#5D2D34"
            strokeWidth="4.5"
          />
        </svg>
      );

    case 'cozy-scarf':
      return (
        <svg viewBox="0 0 240 144" className={className} aria-hidden="true">
          {/* Draping front scarf tail */}
          <path
            d="M 140 50 L 182 54 L 194 126 Q 170 132 146 126 Z"
            fill="#B7DDF9"
            stroke="#4F445C"
            strokeWidth="4.8"
            strokeLinejoin="round"
          />
          {/* Stripes on tail */}
          <path d="M 143 82 L 187 84" stroke="#FFF8EC" strokeWidth="8" />
          <path d="M 145 104 L 190 106" stroke="#F8B4C8" strokeWidth="7" />
          {/* Fringe tassels */}
          <g stroke="#4F445C" strokeWidth="3.5" strokeLinecap="round">
            <line x1="152" y1="128" x2="150" y2="140" />
            <line x1="164" y1="130" x2="163" y2="141" />
            <line x1="176" y1="130" x2="177" y2="141" />
            <line x1="188" y1="128" x2="190" y2="139" />
          </g>
          {/* Main wrapped neck loop */}
          <path
            d="M 24 22 C 62 46, 178 46, 216 20 C 226 36, 224 54, 210 62 C 166 84, 74 84, 30 62 C 16 54, 14 36, 24 22 Z"
            fill="#C7E6FC"
            stroke="#4F445C"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          {/* Cozy knit stripes on wrap */}
          <path d="M 52 38 Q 48 56 54 68" fill="none" stroke="#FFF8EC" strokeWidth="7" strokeLinecap="round" />
          <path d="M 118 46 Q 118 62 118 75" fill="none" stroke="#F8B4C8" strokeWidth="7.5" strokeLinecap="round" />
          <path d="M 184 37 Q 188 54 182 67" fill="none" stroke="#FFF8EC" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );

    case 'honey-collar':
      return (
        <svg viewBox="0 0 210 86" className={className} aria-hidden="true">
          {/* Soft butter-pink satin ribbon collar */}
          <path
            d="M 18 16 Q 105 56 192 16 Q 198 28 188 34 Q 105 72 22 34 Q 12 28 18 16 Z"
            fill="#F9B5C7"
            stroke="#633D36"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          {/* Golden honey heart charm hanging center */}
          <circle cx="105" cy="50" r="4.5" fill="#FFE082" stroke="#633D36" strokeWidth="2.5" />
          <path
            d="M 105 80 C 105 80 86 67 86 56 C 86 50.5 90.5 47 95.5 47 C 99.5 47 103 49 105 52 C 107 49 110.5 47 114.5 47 C 119.5 47 124 50.5 124 56 C 124 67 105 80 105 80 Z"
            fill="#FFD464"
            stroke="#633D36"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <circle cx="96" cy="56" r="2.8" fill="#FFF8DC" />
        </svg>
      );

    /* ================= OUTFIT / SHIRT ACCESSORIES ================= */
    case 'pastel-hoodie':
      return (
        <svg viewBox="0 0 360 250" className={className} aria-hidden="true">
          {/* Soft pastel mint-cream hoodie body & raglan sleeves */}
          <path
            d="M 114 16 Q 184 54 254 16 Q 294 24 342 74 Q 350 96 326 122 Q 294 114 282 108 Q 288 172 278 218 Q 184 240 82 218 Q 72 172 80 108 Q 64 114 34 124 Q 12 98 20 74 Q 70 24 114 16 Z"
            fill="#C7EBD5"
            stroke="#4F443C"
            strokeWidth="6.5"
            strokeLinejoin="round"
          />
          {/* Soft pastel cream sleeves accent */}
          <path
            d="M 114 16 Q 94 64 80 108 Q 64 114 34 124 Q 12 98 20 74 Q 70 24 114 16 Z"
            fill="#FFF7EA"
            stroke="#4F443C"
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          <path
            d="M 254 16 Q 272 64 282 108 Q 294 114 326 122 Q 350 96 342 74 Q 294 24 254 16 Z"
            fill="#FFF7EA"
            stroke="#4F443C"
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          {/* Cozy puffed hood rim around neckline */}
          <path
            d="M 104 16 C 122 52, 244 52, 264 16 C 276 28, 268 48, 246 56 C 206 72, 160 72, 120 56 C 98 48, 92 28, 104 16 Z"
            fill="#AEE0C2"
            stroke="#4F443C"
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          {/* Cute drawstrings with pom-pom tips */}
          <path d="M 160 60 Q 154 88 156 108" fill="none" stroke="#FFFBF2" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M 206 60 Q 212 88 210 108" fill="none" stroke="#FFFBF2" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="156" cy="112" r="6.5" fill="#F8B0C2" stroke="#4F443C" strokeWidth="3.2" />
          <circle cx="210" cy="112" r="6.5" fill="#F8B0C2" stroke="#4F443C" strokeWidth="3.2" />
          {/* Front kangaroo pocket */}
          <path
            d="M 122 146 L 242 146 L 254 202 Q 182 214 110 202 Z"
            fill="#B1E1C4"
            stroke="#4F443C"
            strokeWidth="4.8"
            strokeLinejoin="round"
          />
          {/* Embroidered tiny honey heart on pocket */}
          <path
            d="M 182 186 C 182 186 168 176 168 168 C 168 164 171.2 161 175 161 C 178 161 180.5 162.8 182 165 C 183.5 162.8 186 161 189 161 C 192.8 161 196 164 196 168 C 196 176 182 186 182 186 Z"
            fill="#FFD972"
            stroke="#4F443C"
            strokeWidth="3"
          />
          {/* Ribbed bottom waistband */}
          <path
            d="M 84 208 Q 182 228 276 208 L 274 222 Q 182 242 86 222 Z"
            fill="#A6D9BA"
            stroke="#4F443C"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'denim-overalls':
      return (
        <svg viewBox="0 0 360 264" className={className} aria-hidden="true">
          {/* Cream puff-sleeve tee underneath */}
          <path
            d="M 116 14 Q 184 48 252 14 Q 290 24 334 68 Q 340 90 318 112 Q 290 104 278 98 L 274 204 Q 182 222 86 204 L 84 98 Q 70 104 42 114 Q 20 92 26 70 Q 70 24 116 14 Z"
            fill="#FFF8EC"
            stroke="#584237"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          {/* Soft pastel sky denim overalls bib & shorts */}
          <path
            d="M 118 88 L 246 88 L 254 148 L 280 148 L 276 226 Q 230 242 192 230 L 182 214 L 172 230 Q 134 242 84 226 L 80 148 L 108 148 Z"
            fill="#8BB8E8"
            stroke="#424C6B"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          {/* Shoulder straps */}
          <path
            d="M 122 20 L 144 26 L 146 94 L 122 94 Z"
            fill="#7DAEE2"
            stroke="#424C6B"
            strokeWidth="5.2"
            strokeLinejoin="round"
          />
          <path
            d="M 244 20 L 222 26 L 220 94 L 244 94 Z"
            fill="#7DAEE2"
            stroke="#424C6B"
            strokeWidth="5.2"
            strokeLinejoin="round"
          />
          {/* Brass overall buttons */}
          <circle cx="134" cy="96" r="9" fill="#FFD972" stroke="#584237" strokeWidth="3.5" />
          <circle cx="232" cy="96" r="9" fill="#FFD972" stroke="#584237" strokeWidth="3.5" />
          {/* Center bib pocket with dashed stitching */}
          <path
            d="M 148 118 L 218 118 L 214 166 Q 183 176 152 166 Z"
            fill="#9EC6F0"
            stroke="#424C6B"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path
            d="M 155 126 L 211 126"
            stroke="#FFF4CC"
            strokeWidth="3"
            strokeDasharray="6 5"
            strokeLinecap="round"
          />
          {/* Cute tiny strawberry patch on pocket */}
          <circle cx="183" cy="149" r="9" fill="#F68FA5" stroke="#584237" strokeWidth="2.8" />
          <path d="M 178 140 L 183 135 L 188 140" fill="none" stroke="#6BB87B" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'berry-cardigan':
      return (
        <svg viewBox="0 0 360 248" className={className} aria-hidden="true">
          {/* Cream inner blouse peek */}
          <path
            d="M 126 18 Q 184 52 242 18 L 240 212 L 124 212 Z"
            fill="#FFFDF8"
            stroke="#634039"
            strokeWidth="5"
          />
          {/* Left strawberry-milk knit cardigan side */}
          <path
            d="M 114 16 Q 70 24 22 72 Q 14 96 36 120 Q 64 112 80 106 Q 74 168 84 214 Q 124 226 176 226 L 176 54 Q 142 46 114 16 Z"
            fill="#FBC8D5"
            stroke="#634039"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          {/* Right strawberry-milk knit cardigan side */}
          <path
            d="M 252 16 Q 296 24 340 72 Q 348 96 326 120 Q 296 112 282 106 Q 288 168 278 214 Q 238 226 186 226 L 186 54 Q 220 46 252 16 Z"
            fill="#FBC8D5"
            stroke="#634039"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          {/* Cozy cream button placket & wooden buttons */}
          <rect x="171" y="54" width="20" height="172" rx="6" fill="#F7AEBF" stroke="#634039" strokeWidth="4" />
          <circle cx="181" cy="86" r="6.5" fill="#FFF4D4" stroke="#634039" strokeWidth="3" />
          <circle cx="181" cy="134" r="6.5" fill="#FFF4D4" stroke="#634039" strokeWidth="3" />
          <circle cx="181" cy="182" r="6.5" fill="#FFF4D4" stroke="#634039" strokeWidth="3" />
          {/* Twin cozy cardigan pockets */}
          <rect x="104" y="152" width="46" height="40" rx="12" fill="#FFF6EC" stroke="#634039" strokeWidth="4" />
          <rect x="212" y="152" width="46" height="40" rx="12" fill="#FFF6EC" stroke="#634039" strokeWidth="4" />
          {/* Tiny hearts on pockets */}
          <circle cx="127" cy="172" r="5" fill="#F2839E" />
          <circle cx="235" cy="172" r="5" fill="#F2839E" />
        </svg>
      );

    default:
      return null;
  }
}

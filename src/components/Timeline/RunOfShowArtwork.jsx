// Bespoke transparent SVG visual layers, thematic watermarks, and cultural icons for Run of Show.
// Palette: Midnight navy (#060D14), Ink blue (#101D28 / #142431), Silver-blue (#8CA5B4 / #BDCDD3), Ivory (#ECE9E0), Vermilion (#A44335).

export function HankoSeal({ className = "", label = "進行", sub = "九" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 88 88"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="9"
        y="9"
        width="70"
        height="70"
        rx="8"
        fill="#A44335"
        fillOpacity="0.92"
        stroke="#BD5A4B"
        strokeWidth="2.1"
      />
      <rect
        x="15"
        y="15"
        width="58"
        height="58"
        rx="4"
        stroke="#ECE9E0"
        strokeOpacity="0.78"
        strokeWidth="1.2"
      />
      <path
        d="M28 15 V73 M60 15 V73"
        stroke="#ECE9E0"
        strokeOpacity="0.16"
        strokeWidth="0.9"
      />
      <text
        x="44"
        y="42"
        textAnchor="middle"
        fill="#ECE9E0"
        fontSize="18"
        fontWeight="700"
        fontFamily="var(--ros-jp-font, 'Noto Serif JP', serif)"
        letterSpacing="2"
      >
        {label}
      </text>
      <text
        x="44"
        y="63"
        textAnchor="middle"
        fill="#ECE9E0"
        fillOpacity="0.9"
        fontSize="13"
        fontWeight="700"
        fontFamily="var(--ros-jp-font, 'Noto Serif JP', serif)"
      >
        {sub}
      </text>
    </svg>
  );
}

export function EntranceMountainsLayer({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1440 360"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="rosSumiFar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#172B3B" stopOpacity="0.46" />
          <stop offset="65%" stopColor="#0A151D" stopOpacity="0.76" />
          <stop offset="100%" stopColor="#060D14" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="rosSumiMid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E1E2B" stopOpacity="0.78" />
          <stop offset="78%" stopColor="#060D14" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#060D14" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M-20 310 C110 240, 175 186, 265 182 C355 178, 410 228, 505 160 C590 98, 665 104, 755 162 C850 222, 920 120, 1025 128 C1130 136, 1215 212, 1315 174 C1385 148, 1430 184, 1465 210 L1465 360 L-20 360 Z"
        fill="url(#rosSumiFar)"
      />
      <path
        d="M-20 340 C95 292, 195 256, 295 268 C395 280, 465 214, 575 224 C685 234, 755 190, 865 232 C975 274, 1085 210, 1205 246 C1305 276, 1390 242, 1465 264 L1465 360 L-20 360 Z"
        fill="url(#rosSumiMid)"
      />
    </svg>
  );
}

export function DryBrushStroke({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 280 18"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="rosDryBrushGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8CA5B4" stopOpacity="0" />
          <stop offset="20%" stopColor="#8CA5B4" stopOpacity="0.48" />
          <stop offset="52%" stopColor="#C8AA7B" stopOpacity="0.68" />
          <stop offset="82%" stopColor="#8CA5B4" stopOpacity="0.44" />
          <stop offset="100%" stopColor="#8CA5B4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M14 9.5 C64 7.8, 118 10.6, 166 8.4 C205 6.8, 240 9.4, 266 8.8 C236 10.6, 198 9.2, 158 10.6 C106 12.2, 54 9.4, 14 9.5 Z"
        fill="url(#rosDryBrushGrad)"
      />
    </svg>
  );
}

export function VermilionBrushStroke({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 26"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M6 15 C42 9, 108 7, 174 11 C166 15, 134 19, 86 19 C48 19, 18 18, 6 15 Z"
        fill="#A44335"
        fillOpacity="0.9"
      />
    </svg>
  );
}

// Subtle traditional Japanese pattern revealed beneath text during ink diffusion
export function LacquerCornerPattern({ pattern = "seigaiha", className = "" }) {
  if (pattern === "asanoha") {
    return (
      <svg className={className} viewBox="0 0 220 200" fill="none" aria-hidden="true" focusable="false">
        <defs>
          <pattern id="rosAsanoha" width="56" height="48" patternUnits="userSpaceOnUse">
            <path
              d="M28 0 L56 24 L28 48 L0 24 Z M28 0 V48 M0 24 H56 M14 12 L28 24 L42 12 M14 36 L28 24 L42 36"
              stroke="currentColor"
              strokeWidth="0.9"
            />
          </pattern>
        </defs>
        <rect width="220" height="200" fill="url(#rosAsanoha)" />
      </svg>
    );
  }

  if (pattern === "clouds") {
    return (
      <svg className={className} viewBox="0 0 220 180" fill="none" aria-hidden="true" focusable="false">
        <path
          d="M24 142 H194 M56 116 H204 C214 116 214 102 200 102 H132 C120 102 120 88 134 88 H206 M88 64 H198"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx="96" cy="116" r="14" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="148" cy="88" r="18" stroke="currentColor" strokeWidth="1.1" />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 220 200" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="rosSeigaiha" width="60" height="36" patternUnits="userSpaceOnUse">
          <circle cx="30" cy="36" r="28" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="30" cy="36" r="21" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="30" cy="36" r="14" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="0" cy="18" r="28" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="0" cy="18" r="21" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="60" cy="18" r="28" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="60" cy="18" r="21" stroke="currentColor" strokeWidth="0.9" />
        </pattern>
      </defs>
      <rect width="220" height="200" fill="url(#rosSeigaiha)" />
    </svg>
  );
}

// Large monochromatic hand-drawn SVG watermark placed along the right edge of each event card
export function EventWatermarkArtwork({ motif = "scroll", className = "" }) {
  switch (motif) {
    case "scroll":
      return (
        <svg className={className} viewBox="0 0 180 180" fill="none" aria-hidden="true" focusable="false">
          <rect x="44" y="24" width="92" height="132" rx="3" stroke="currentColor" strokeWidth="2.2" />
          <path d="M30 24 H150 M30 156 H150" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M62 56 H118 M62 78 H118 M62 100 H102" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="98" y="114" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case "fan":
      return (
        <svg className={className} viewBox="0 0 180 180" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M22 86 C58 32, 134 32, 168 86 L114 148 C102 140, 88 140, 76 148 Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M95 148 V48 M95 148 L60 56 M95 148 L130 56 M95 148 L36 74 M95 148 L154 74"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="95" cy="152" r="5" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case "kabuto":
      return (
        <svg className={className} viewBox="0 0 180 180" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M44 96 C44 62, 66 42, 92 42 C118 42, 140 62, 140 96 Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M76 46 C60 28, 44 18, 30 16 C48 30, 58 44, 66 56" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M108 46 C124 28, 140 18, 154 16 C136 30, 126 44, 118 56" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M32 114 H152 M24 134 H160 M44 96 L28 134 M140 96 L156 134" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "interlock":
      return (
        <svg className={className} viewBox="0 0 180 180" fill="none" aria-hidden="true" focusable="false">
          <circle cx="90" cy="64" r="36" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="64" cy="112" r="36" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="116" cy="112" r="36" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="90" cy="96" r="56" stroke="currentColor" strokeWidth="1.3" strokeDasharray="6 6" />
        </svg>
      );
    case "lantern":
      return (
        <svg className={className} viewBox="0 0 180 180" fill="none" aria-hidden="true" focusable="false">
          <path d="M90 12 V32 M68 34 H112 M68 144 H112 M90 144 V166" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="90" cy="89" rx="44" ry="54" stroke="currentColor" strokeWidth="2.2" />
          <path d="M48 68 H132 M46 89 H134 M48 110 H132" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="90" cy="89" r="10" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case "brush":
      return (
        <svg className={className} viewBox="0 0 180 180" fill="none" aria-hidden="true" focusable="false">
          <path d="M148 26 L72 102" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          <path d="M62 92 L82 112" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M64 104 C48 110, 38 126, 32 152 C56 146, 72 136, 78 120 Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M96 148 C118 142, 138 148, 158 144" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "ricebowl":
      return (
        <svg className={className} viewBox="0 0 180 180" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M32 94 H148 C148 128, 124 148, 90 148 C56 148, 32 128, 32 94 Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M68 148 L64 162 H116 L112 148" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M44 74 L144 48 M52 84 L152 64" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M72 48 C66 36, 78 28, 72 16 M102 44 C96 32, 108 24, 102 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "moon":
      return (
        <svg className={className} viewBox="0 0 180 180" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M110 34 A48 48 0 1 0 142 114 A38 38 0 1 1 110 34 Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M32 138 H114 M86 120 H156 M46 154 H138" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "parchment":
      return (
        <svg className={className} viewBox="0 0 180 180" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M42 26 H116 L142 52 V154 H42 Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M114 26 V54 H142" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M62 78 H120 M62 98 H108 M62 118 H94" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="102" y="116" width="24" height="24" rx="2" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case "sealed-scroll":
      return (
        <svg className={className} viewBox="0 0 180 180" fill="none" aria-hidden="true" focusable="false">
          <rect x="26" y="56" width="128" height="68" rx="10" stroke="currentColor" strokeWidth="2.2" />
          <path d="M84 56 V124 M98 56 V124" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="91" cy="90" r="14" stroke="currentColor" strokeWidth="2" />
          <path d="M26 70 V110 M154 70 V110" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case "banner":
      return (
        <svg className={className} viewBox="0 0 180 180" fill="none" aria-hidden="true" focusable="false">
          <path d="M48 22 V162 M48 30 H134" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M72 30 V136 L100 120 L128 136 V30 Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M100 54 V96" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "chrysanthemum":
    default:
      // Rising sun watermark for Closing Ceremony
      return (
        <svg className={className} viewBox="0 0 180 180" fill="none" aria-hidden="true" focusable="false">
          <circle cx="92" cy="96" r="38" stroke="currentColor" strokeWidth="2.2" />
          <path
            d="M24 128 H160 M92 22 V44 M42 46 L58 62 M142 46 L126 62 M24 96 H44 M140 96 H160"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M34 146 C64 138, 120 138, 152 146" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
}

export function ShrineLocationIcon({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 7.5 L10 3.5 L16 7.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="6.5" y="7.5" width="7" height="5.5" rx="0.8" stroke="currentColor" strokeWidth="1.15" />
      <circle cx="10" cy="10.25" r="1" fill="currentColor" />
      <path
        d="M10 13 V16.5 M6.5 16.5 H13.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function VillageRooftopsSvg({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 420 220"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="rosRoofInk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#12212E" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#060D14" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M30 132 C85 112, 132 104, 152 88 C172 104, 219 112, 274 132 L252 142 H52 Z" fill="url(#rosRoofInk)" />
      <path d="M68 142 H236 V210 H68 Z" fill="#08121B" fillOpacity="0.62" />
      <path d="M190 154 C248 134, 294 126, 314 110 C334 126, 378 134, 415 150 L396 162 H208 Z" fill="url(#rosRoofInk)" />
      <path d="M222 162 H388 V220 H222 Z" fill="#071018" fillOpacity="0.68" />
    </svg>
  );
}

export function TravellingSamuraiSvg({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 310"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="rosSamuraiBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#13222F" stopOpacity="0.9" />
          <stop offset="85%" stopColor="#071018" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#060D14" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="122" cy="284" rx="76" ry="12" fill="#04090F" fillOpacity="0.56" />
      <path d="M72 78 C98 46, 138 46, 166 78 C136 84, 102 84, 72 78 Z" fill="url(#rosSamuraiBody)" />
      <path
        d="M110 82 C102 98, 86 124, 62 184 C78 192, 96 196, 108 196 L96 276 H118 L128 214 L144 276 H166 L152 178 C162 152, 152 110, 132 84 Z"
        fill="url(#rosSamuraiBody)"
      />
      <path d="M62 198 L178 134" stroke="#081118" strokeWidth="5" strokeLinecap="round" />
      <path d="M174 88 L186 284" stroke="#182A38" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function PagodaAndPinesSvg({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 380 420"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="rosPagodaInk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#142331" stopOpacity="0.9" />
          <stop offset="85%" stopColor="#08121B" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#060D14" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M220 22 V66" stroke="#8CA5B4" strokeOpacity="0.42" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M174 74 C196 68, 210 64, 220 56 C230 64, 244 68, 266 74 L256 82 H184 Z" fill="url(#rosPagodaInk)" />
      <rect x="198" y="82" width="44" height="22" fill="#0B1620" />
      <path d="M160 112 C190 105, 206 100, 220 90 C234 100, 250 105, 280 112 L268 122 H172 Z" fill="url(#rosPagodaInk)" />
      <rect x="192" y="122" width="56" height="26" fill="#0B1620" />
      <path d="M148 156 C184 148, 204 142, 220 130 C236 142, 256 148, 292 156 L278 168 H162 Z" fill="url(#rosPagodaInk)" />
      <rect x="186" y="168" width="68" height="28" fill="#0A151D" />
      <path d="M134 204 C178 194, 200 188, 220 176 C240 188, 262 194, 306 204 L290 218 H150 Z" fill="url(#rosPagodaInk)" />
      <rect x="178" y="218" width="84" height="32" fill="#09131B" />
      <path d="M118 258 C170 246, 198 240, 220 226 C242 240, 270 246, 322 258 L304 274 H136 Z" fill="url(#rosPagodaInk)" />
      <rect x="166" y="274" width="108" height="126" fill="#071018" />
      <path
        d="M28 410 C42 325, 58 265, 76 218 C60 226, 40 232, 24 226 C42 204, 62 196, 86 196 C70 182, 54 176, 42 174 C66 154, 92 150, 122 158 C108 142, 92 134, 80 132 C104 114, 134 118, 152 132 C132 162, 114 218, 96 410 Z"
        fill="#08121B"
        fillOpacity="0.86"
      />
      <path
        d="M312 410 C320 356, 326 306, 332 256 C318 262, 302 266, 288 260 C308 244, 326 238, 344 238 C332 224, 318 218, 304 216 C328 200, 352 202, 372 214 L358 410 Z"
        fill="#071018"
        fillOpacity="0.82"
      />
    </svg>
  );
}

export function StoneLanternSvg({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 220"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="rosLanternFlame" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ECE9E0" stopOpacity="0.72" />
          <stop offset="48%" stopColor="#8CA5B4" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#344753" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="86" r="38" fill="url(#rosLanternFlame)" />
      <path d="M22 64 C40 54, 52 44, 60 32 C68 44, 80 54, 98 64 L90 70 H30 Z" fill="#101E29" />
      <circle cx="60" cy="27" r="4.5" fill="#142533" />
      <rect x="41" y="70" width="38" height="32" fill="#0B151E" />
      <rect x="49" y="75" width="22" height="22" rx="2" fill="#BDCDD3" fillOpacity="0.52" />
      <path d="M35 102 H85 L79 112 H41 Z" fill="#101E29" />
      <rect x="51" y="112" width="18" height="72" fill="#0C1721" />
      <path d="M32 184 H88 L94 206 H26 Z" fill="#09121A" />
    </svg>
  );
}

export function MoonCloudsSvg({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 460 280"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="rosMoonAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ECE9E0" stopOpacity="0.22" />
          <stop offset="52%" stopColor="#8CA5B4" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#0A151D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rosCloudWash" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#A9B5BD" stopOpacity="0" />
          <stop offset="50%" stopColor="#A9B5BD" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#A9B5BD" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="290" cy="112" r="102" fill="url(#rosMoonAura)" />
      <circle cx="290" cy="112" r="44" fill="#ECE9E0" fillOpacity="0.72" />
      <path
        d="M36 138 H186 C198 138, 202 124, 190 124 H134 C124 124, 124 114, 134 114 H252"
        stroke="url(#rosCloudWash)"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M174 176 H342 C356 176, 356 164, 342 164 H270 C258 164, 258 154, 270 154 H424"
        stroke="url(#rosCloudWash)"
        strokeWidth="10"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SunriseCastleSvg({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 640 360"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="rosDawnSun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ECE9E0" stopOpacity="0.52" />
          <stop offset="45%" stopColor="#C8AA7B" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#060D14" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rosCastleInk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#162533" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#060D14" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="rosCastleBaseFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#060D14" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#060D14" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="240" cy="168" r="136" fill="url(#rosDawnSun)" />
      <circle cx="240" cy="168" r="52" fill="#C8AA7B" fillOpacity="0.24" />
      <path d="M132 108 Q140 100 148 108 Q156 100 164 108" stroke="#ECE9E0" strokeOpacity="0.46" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M174 92 Q180 86 186 92 Q192 86 198 92" stroke="#ECE9E0" strokeOpacity="0.38" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M446 112 C464 106, 474 100, 482 92 C490 100, 500 106, 518 112 L512 122 H452 Z" fill="url(#rosCastleInk)" />
      <rect x="462" y="122" width="40" height="20" fill="#0B151E" />
      <path d="M430 146 C456 138, 468 134, 482 126 C496 134, 508 138, 534 146 L526 156 H438 Z" fill="url(#rosCastleInk)" />
      <rect x="448" y="156" width="68" height="24" fill="#0A141D" />
      <path d="M408 184 C446 176, 462 170, 482 162 C502 170, 518 176, 556 184 L544 198 H420 Z" fill="url(#rosCastleInk)" />
      <path d="M396 198 H568 L596 290 H368 Z" fill="url(#rosCastleInk)" />
      <path d="M0 310 L140 242 L265 268 L385 215 L535 256 L640 228 L640 360 L0 360 Z" fill="url(#rosCastleBaseFade)" />
    </svg>
  );
}

export function SummitSamuraiSvg({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 260 320"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="rosSummitRock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E1C28" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#060D14" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M22 316 L54 246 L112 224 L178 228 L224 268 L244 316 Z" fill="url(#rosSummitRock)" />
      <path
        d="M118 82 C110 82, 106 90, 108 98 L94 114 C86 138, 72 184, 62 214 L96 218 L104 238 L124 232 L134 188 L142 230 L160 232 L152 152 C158 128, 152 104, 134 94 L132 82 Z"
        fill="#08121B"
      />
      <path d="M150 144 L164 238" stroke="#182A38" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

export function MapleLeafSvg({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M24 4 L27 16 L38 11 L32 21 L44 24 L32 28 L37 37 L26 32 L25 44 L23 44 L22 32 L11 37 L16 28 L4 24 L16 21 L10 11 L21 16 Z"
        fill="currentColor"
      />
    </svg>
  );
}

// Delicate incomplete brush circle around milestone icon (minimalist ink style)
export function EnsoBrushCircle({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
      <path
        className="ros-enso-base"
        d="M45 12 A24 24 0 1 0 52 46"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        pathLength="1"
      />
      <path
        className="ros-enso-active"
        d="M45 12 A24 24 0 1 0 52 46"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        pathLength="1"
      />
    </svg>
  );
}

// Coherent custom Japanese icons in muted blue-grey (inactive) / warm ivory (active)
export function KamonMilestoneGlyph({ motif = "scroll", className = "" }) {
  switch (motif) {
    case "scroll":
      return (
        <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="9" y="8" width="18" height="20" rx="1.5" stroke="currentColor" strokeWidth="1.55" pathLength="1" />
          <path d="M6.5 8 H29.5 M6.5 28 H29.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" pathLength="1" />
          <path d="M13.5 14 H22.5 M13.5 18 H22.5 M13.5 22 H19" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" pathLength="1" />
        </svg>
      );
    case "fan":
      return (
        <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M6.5 14.5 C12.5 8.5, 23.5 8.5, 29.5 14.5 L21.5 26.5 C19.5 25.2, 16.5 25.2, 14.5 26.5 Z"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinejoin="round"
            pathLength="1"
          />
          <path d="M18 26.5 V10 M18 26.5 L11.5 12 M18 26.5 L24.5 12" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" pathLength="1" />
        </svg>
      );
    case "kabuto":
      return (
        <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M10.5 18 C10.5 13, 13.8 10, 18 10 C22.2 10, 25.5 13, 25.5 18 Z"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinejoin="round"
            pathLength="1"
          />
          <path d="M15.5 10.5 L11 6 M20.5 10.5 L25 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" pathLength="1" />
          <path d="M8 21.5 H28 M6.5 25.5 H29.5 M10.5 18 L7.5 25.5 M25.5 18 L28.5 25.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" pathLength="1" />
        </svg>
      );
    case "interlock":
      return (
        <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="13.5" r="6" stroke="currentColor" strokeWidth="1.5" pathLength="1" />
          <circle cx="13.8" cy="21" r="6" stroke="currentColor" strokeWidth="1.5" pathLength="1" />
          <circle cx="22.2" cy="21" r="6" stroke="currentColor" strokeWidth="1.5" pathLength="1" />
        </svg>
      );
    case "lantern":
      return (
        <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 5.5 V8 M14 8.5 H22 M14 27.5 H22 M18 27.5 V30.5" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" pathLength="1" />
          <ellipse cx="18" cy="18" rx="7.5" ry="9.5" stroke="currentColor" strokeWidth="1.55" pathLength="1" />
          <path d="M11 15 H25 M11 21 H25" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" pathLength="1" />
        </svg>
      );
    case "brush":
      return (
        <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M26.5 7.5 L14.5 19.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" pathLength="1" />
          <path d="M12.5 17.5 L16.5 21.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" pathLength="1" />
          <path
            d="M13 20 C10.5 21, 9 23.5, 8.5 27.5 C12.5 27, 15 25.5, 16 23 Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
            pathLength="1"
          />
        </svg>
      );
    case "ricebowl":
      return (
        <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M7.5 18.5 H28.5 C28.5 24, 24.2 27.5, 18 27.5 C11.8 27.5, 7.5 24, 7.5 18.5 Z"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinejoin="round"
            pathLength="1"
          />
          <path d="M14 27.5 L13.5 30 H22.5 L22 27.5" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" pathLength="1" />
          <path d="M9.5 15.5 L27 11.5 M11 17 L28.5 14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" pathLength="1" />
        </svg>
      );
    case "moon":
      return (
        <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M21 8.5 A8.5 8.5 0 1 0 26.5 22.5 A6.8 6.8 0 1 1 21 8.5 Z"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinejoin="round"
            pathLength="1"
          />
          <path d="M7 26.5 H21 M16 23.5 H29" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" pathLength="1" />
        </svg>
      );
    case "parchment":
      return (
        <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M9.5 7.5 H22.5 L26.5 11.5 V28.5 H9.5 Z"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinejoin="round"
            pathLength="1"
          />
          <path d="M22 7.5 V12 H26.5 M13 15 H22 M13 19 H19" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" pathLength="1" />
          <rect x="18.5" y="21.5" width="4.5" height="4.5" rx="0.8" stroke="currentColor" strokeWidth="1.2" pathLength="1" />
        </svg>
      );
    case "sealed-scroll":
      return (
        <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="7" y="12.5" width="22" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.55" pathLength="1" />
          <path d="M18 12.5 V23.5 M29 15 V21 M7 15 V21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" pathLength="1" />
          <circle cx="18" cy="18" r="2.4" stroke="currentColor" strokeWidth="1.2" pathLength="1" />
        </svg>
      );
    case "banner":
      return (
        <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M11 6.5 V30 M11 8 H24.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" pathLength="1" />
          <path d="M15 8 V25 L19.5 22.5 L24 25 V8 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" pathLength="1" />
          <path d="M19.5 12.5 V18.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" pathLength="1" />
        </svg>
      );
    case "chrysanthemum":
    default:
      return (
        <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="5.5" stroke="currentColor" strokeWidth="1.5" pathLength="1" />
          <path
            d="M8.5 24 H27.5 M18 6.5 V10 M11 10 L13.5 12.5 M25 10 L22.5 12.5 M8 18 H10.5 M25.5 18 H28"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
            pathLength="1"
          />
        </svg>
      );
  }
}

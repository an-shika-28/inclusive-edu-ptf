import React from 'react';

export default function StudentHeroIllustration() {
  return (
    <div
      className="hero-illustration"
      role="img"
      aria-label="Animated cartoon illustration of cheerful students learning together with books, headphones, and a laptop"
    >
      <svg
        viewBox="0 0 560 400"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
        className="hero-illustration-svg"
      >
        <defs>
          <linearGradient id="heroSkyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E4EEF7" />
            <stop offset="55%" stopColor="#F2F4F7" />
            <stop offset="100%" stopColor="#FDF3D7" />
          </linearGradient>

          <linearGradient id="deskGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F4C456" />
            <stop offset="100%" stopColor="#DAA520" />
          </linearGradient>

          <linearGradient id="laptopScreen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8DA9C4" />
            <stop offset="100%" stopColor="#0D3B66" />
          </linearGradient>

          <filter id="softShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0D3B66" floodOpacity="0.14" />
          </filter>
        </defs>

        {/* Soft Cool Steel & Goldenrod backdrop */}
        <rect width="560" height="400" fill="url(#heroSkyGrad)" />

        {/* Soft decorative background blobs & clouds */}
        <circle cx="95" cy="90" r="58" fill="#FFFFFF" opacity="0.55" />
        <circle cx="475" cy="85" r="68" fill="#8DA9C4" opacity="0.22" />
        <circle cx="285" cy="205" r="145" fill="#FFFFFF" opacity="0.4" />

        <g className="cartoon-cloud-left">
          <path
            d="M42 78 C42 66 53 58 65 60 C70 49 85 46 95 54 C105 52 116 60 116 71 C116 80 108 86 98 86 L54 86 C47 86 42 83 42 78 Z"
            fill="#FFFFFF"
            opacity="0.9"
          />
        </g>

        <g className="cartoon-cloud-right">
          <path
            d="M425 58 C425 48 434 42 444 44 C449 35 462 33 470 40 C479 38 488 45 488 54 C488 61 481 66 472 66 L435 66 C429 66 425 63 425 58 Z"
            fill="#FFFFFF"
            opacity="0.9"
          />
        </g>

        {/* Floating twinkling stars / sparkles */}
        <g className="cartoon-sparkle-1">
          <path
            d="M150 48 L154 58 L164 62 L154 66 L150 76 L146 66 L136 62 L146 58 Z"
            fill="#E0A11B"
          />
        </g>
        <g className="cartoon-sparkle-2">
          <path
            d="M398 110 L401 118 L409 121 L401 124 L398 132 L395 124 L387 121 L395 118 Z"
            fill="#0D3B66"
            opacity="0.8"
          />
        </g>
        <g className="cartoon-sparkle-3">
          <circle cx="285" cy="52" r="5" fill="#8DA9C4" opacity="0.85" />
          <circle cx="510" cy="148" r="6" fill="#E0A11B" opacity="0.75" />
          <circle cx="48" cy="156" r="5" fill="#0D3B66" opacity="0.55" />
        </g>

        {/* Floating accessibility & learning badges */}
        {/* Floating music note / audio learning */}
        <g className="cartoon-float-slow" filter="url(#softShadow)">
          <rect x="64" y="122" width="48" height="44" rx="14" fill="#FFFFFF" stroke="#CBD7E3" strokeWidth="1.5" />
          <path
            d="M84 151 L84 134 L99 131 L99 147"
            fill="none"
            stroke="#0D3B66"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="80" cy="152" r="4.5" fill="#0D3B66" />
          <circle cx="95" cy="148" r="4.5" fill="#0D3B66" />
        </g>

        {/* Floating idea lightbulb / caption bubble */}
        <g className="cartoon-float-fast" filter="url(#softShadow)">
          <rect x="248" y="64" width="66" height="46" rx="16" fill="#FFFFFF" stroke="#CBD7E3" strokeWidth="1.5" />
          <path d="M272 110 L280 121 L290 110 Z" fill="#FFFFFF" />
          <circle cx="281" cy="84" r="10" fill="#F4C456" />
          <path
            d="M277 95 L285 95 M278 99 L284 99"
            stroke="#2B1D16"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M281 70 L281 67 M294 75 L296 73 M268 75 L266 73"
            stroke="#E0A11B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>

        {/* Floating open mini book */}
        <g className="cartoon-float-book" filter="url(#softShadow)">
          <rect x="444" y="106" width="54" height="46" rx="14" fill="#FFFFFF" stroke="#CBD7E3" strokeWidth="1.5" />
          <path
            d="M454 121 C462 118 468 120 471 124 C474 120 480 118 488 121 L488 139 C480 136 474 138 471 141 C468 138 462 136 454 139 Z"
            fill="#E4EEF7"
            stroke="#0D3B66"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <line x1="471" y1="124" x2="471" y2="141" stroke="#0D3B66" strokeWidth="2.2" />
        </g>

        {/* Ground / Study Room Shadow */}
        <ellipse cx="280" cy="366" rx="235" ry="24" fill="#B5B8BF" opacity="0.45" />

        {/* === LEFT CARTOON STUDENT (Yale Blue sweater & Goldenrod headphones) === */}
        <g className="cartoon-student-left">
          {/* Torso / Yale Blue Sweater */}
          <path
            d="M112 318 C112 272 138 250 175 250 C212 250 238 272 238 318 Z"
            fill="#0D3B66"
          />
          {/* Collar */}
          <path
            d="M158 252 Q175 268 192 252"
            fill="none"
            stroke="#F4C456"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Neck */}
          <rect x="165" y="232" width="20" height="24" rx="10" fill="#F6C39E" />

          {/* Back hair (Dark Coffee) */}
          <circle cx="175" cy="196" r="46" fill="#2B1D16" />

          {/* Head */}
          <circle cx="175" cy="200" r="38" fill="#F8CAA6" />

          {/* Rosy cheeks */}
          <ellipse cx="151" cy="208" rx="6.5" ry="4" fill="#F29C8A" opacity="0.65" />
          <ellipse cx="199" cy="208" rx="6.5" ry="4" fill="#F29C8A" opacity="0.65" />

          {/* Hair bangs */}
          <path
            d="M137 195 C140 162 162 154 185 156 C203 158 214 173 213 194 C203 181 188 178 175 182 C160 186 149 180 137 195 Z"
            fill="#2B1D16"
          />

          {/* Cute blinking cartoon eyes */}
          <g className="cartoon-eyes">
            <circle cx="160" cy="198" r="5" fill="#2B1D16" />
            <circle cx="158.5" cy="196" r="1.8" fill="#FFFFFF" />
            <circle cx="190" cy="198" r="5" fill="#2B1D16" />
            <circle cx="188.5" cy="196" r="1.8" fill="#FFFFFF" />
          </g>

          {/* Happy smile */}
          <path
            d="M164 212 Q175 223 186 212"
            fill="none"
            stroke="#2B1D16"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Goldenrod Headphones band & earcups */}
          <path
            d="M133 196 C133 148 217 148 217 196"
            fill="none"
            stroke="#E0A11B"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <rect x="124" y="185" width="16" height="28" rx="8" fill="#E0A11B" />
          <rect x="128" y="190" width="8" height="18" rx="4" fill="#FDF3D7" />
          <rect x="210" y="185" width="16" height="28" rx="8" fill="#E0A11B" />
          <rect x="214" y="190" width="8" height="18" rx="4" fill="#FDF3D7" />

          {/* Hands */}
          <circle cx="144" cy="306" r="11" fill="#F8CAA6" />
          <circle cx="206" cy="306" r="11" fill="#F8CAA6" />
        </g>

        {/* === RIGHT CARTOON STUDENT (Cool Steel hoodie & Dark Coffee glasses) === */}
        <g className="cartoon-student-right">
          {/* Torso / Cool Steel Hoodie */}
          <path
            d="M322 318 C322 270 350 248 386 248 C422 248 450 270 450 318 Z"
            fill="#567A9E"
          />
          {/* Hoodie strings */}
          <line x1="376" y1="256" x2="376" y2="282" stroke="#FDF3D7" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="396" y1="256" x2="396" y2="282" stroke="#FDF3D7" strokeWidth="3.5" strokeLinecap="round" />

          {/* Neck */}
          <rect x="376" y="230" width="20" height="24" rx="10" fill="#B67653" />

          {/* Curly / fluffy hair (Dark Coffee) */}
          <circle cx="362" cy="176" r="22" fill="#2B1D16" />
          <circle cx="386" cy="166" r="25" fill="#2B1D16" />
          <circle cx="410" cy="176" r="22" fill="#2B1D16" />
          <circle cx="354" cy="196" r="16" fill="#2B1D16" />
          <circle cx="418" cy="196" r="16" fill="#2B1D16" />

          {/* Head */}
          <circle cx="386" cy="200" r="37" fill="#C4825C" />

          {/* Rosy cheeks */}
          <ellipse cx="363" cy="209" rx="6" ry="3.8" fill="#F28B82" opacity="0.55" />
          <ellipse cx="409" cy="209" rx="6" ry="3.8" fill="#F28B82" opacity="0.55" />

          {/* Cute round glasses */}
          <circle cx="371" cy="198" r="11" fill="#FFFFFF" fillOpacity="0.28" stroke="#2B1D16" strokeWidth="3" />
          <circle cx="401" cy="198" r="11" fill="#FFFFFF" fillOpacity="0.28" stroke="#2B1D16" strokeWidth="3" />
          <line x1="382" y1="198" x2="390" y2="198" stroke="#2B1D16" strokeWidth="3" />

          {/* Eyes */}
          <g className="cartoon-eyes">
            <circle cx="371" cy="198" r="4.2" fill="#2B1D16" />
            <circle cx="369.5" cy="196.3" r="1.6" fill="#FFFFFF" />
            <circle cx="401" cy="198" r="4.2" fill="#2B1D16" />
            <circle cx="399.5" cy="196.3" r="1.6" fill="#FFFFFF" />
          </g>

          {/* Cheerful open smile */}
          <path
            d="M375 213 Q386 225 397 213 Z"
            fill="#FFFFFF"
            stroke="#2B1D16"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Waving hand */}
          <g className="cartoon-wave">
            <path
              d="M440 278 C458 265 470 248 468 232"
              fill="none"
              stroke="#567A9E"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <circle cx="468" cy="228" r="11" fill="#C4825C" />
          </g>
        </g>

        {/* === STUDY DESK & LEARNING ITEMS === */}
        <rect
          x="66"
          y="310"
          width="428"
          height="24"
          rx="12"
          fill="url(#deskGrad)"
          filter="url(#softShadow)"
        />
        <rect x="94" y="334" width="16" height="32" rx="7" fill="#B88414" />
        <rect x="450" y="334" width="16" height="32" rx="7" fill="#B88414" />

        {/* Colorful stack of books on left */}
        <g filter="url(#softShadow)">
          <rect x="108" y="294" width="76" height="16" rx="6" fill="#0D3B66" />
          <rect x="115" y="280" width="66" height="14" rx="5" fill="#8DA9C4" />
          <rect x="124" y="299" width="44" height="5" rx="2.5" fill="#FDF3D7" opacity="0.85" />
        </g>

        {/* Center Cute Laptop */}
        <g filter="url(#softShadow)">
          {/* Screen frame (Dark Coffee) */}
          <rect x="234" y="238" width="96" height="66" rx="10" fill="#2B1D16" />
          <rect x="241" y="245" width="82" height="52" rx="6" fill="url(#laptopScreen)" />
          {/* Checkmark & lines on screen */}
          <circle cx="282" cy="266" r="10" fill="#FDF3D7" />
          <path
            d="M278 266 L281 269 L287 263"
            fill="none"
            stroke="#0D3B66"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="258" y="282" width="48" height="5" rx="2.5" fill="#FFFFFF" opacity="0.85" />
          {/* Laptop base */}
          <path d="M222 304 L342 304 L350 310 L214 310 Z" fill="#B5B8BF" />
        </g>

        {/* Pencil cup & cozy mug on right */}
        <g filter="url(#softShadow)">
          {/* Pencils */}
          <rect x="408" y="264" width="7" height="28" rx="3" fill="#E0A11B" transform="rotate(-12 411 278)" />
          <rect x="421" y="262" width="7" height="30" rx="3" fill="#8DA9C4" transform="rotate(8 424 277)" />
          {/* Cup */}
          <rect x="402" y="282" width="32" height="28" rx="8" fill="#0D3B66" />
          <circle cx="418" cy="296" r="5" fill="#F4C456" />
        </g>
      </svg>
    </div>
  );
}

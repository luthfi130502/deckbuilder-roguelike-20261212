// creature-art.js — hand-drawn SVG portraits for the keeper and every enemy.
// Pure shapes, no images: the game ships zero network requests.
"use strict";

function keeperArt() {
  return `<svg viewBox="0 0 200 240" class="creature-svg" aria-label="The Lantern Keeper">
    <defs>
      <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffe9a8"/><stop offset="55%" stop-color="#f5b942"/>
        <stop offset="100%" stop-color="#f5b942" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2e6f73"/><stop offset="100%" stop-color="#123a42"/>
      </linearGradient>
    </defs>
    <circle cx="150" cy="96" r="52" fill="url(#lampGlow)" opacity="0.85"/>
    <path d="M100 26 C64 26 52 66 56 104 L44 222 L156 222 L144 104 C148 66 136 26 100 26Z" fill="url(#cloak)"/>
    <path d="M100 26 C74 26 62 52 64 84 L136 84 C138 52 126 26 100 26Z" fill="#0d2b33"/>
    <ellipse cx="100" cy="72" rx="24" ry="28" fill="#e8c39a"/>
    <circle cx="91" cy="70" r="3.4" fill="#17303a"/><circle cx="109" cy="70" r="3.4" fill="#17303a"/>
    <path d="M90 88 Q100 94 110 88" stroke="#8a5a3b" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M64 84 Q100 104 136 84 L132 108 Q100 124 68 108Z" fill="#c8553d"/>
    <rect x="70" y="128" width="60" height="10" rx="5" fill="#8a5a3b"/>
    <rect x="94" y="126" width="14" height="14" rx="3" fill="#f5b942"/>
    <path d="M138 118 Q152 108 150 92" stroke="#e8c39a" stroke-width="11" fill="none" stroke-linecap="round"/>
    <rect x="136" y="78" width="28" height="36" rx="6" fill="#3a2c1c"/>
    <rect x="141" y="84" width="18" height="24" rx="4" fill="#ffd970"/>
    <path d="M150 84 Q144 96 150 108 Q156 96 150 84Z" fill="#fff3c4"/>
    <path d="M136 78 L150 66 L164 78Z" fill="#57402a"/>
    <path d="M58 150 Q40 180 48 214" stroke="#1d4c55" stroke-width="13" fill="none" stroke-linecap="round"/>
  </svg>`;
}

const ENEMY_ART = {
  eel: `<svg viewBox="0 0 220 200" class="creature-svg">
    <path d="M18 150 Q60 60 118 92 Q168 118 196 58" stroke="#9fd8d2" stroke-width="26" fill="none" stroke-linecap="round" opacity="0.9"/>
    <path d="M18 150 Q60 60 118 92 Q168 118 196 58" stroke="#d9f4ef" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M196 58 L214 44 L210 70Z" fill="#bfe9e2"/>
    <circle cx="192" cy="60" r="6" fill="#0d2b33"/><circle cx="194" cy="58" r="2" fill="#fff"/>
    <path d="M204 72 L198 84 L208 80 L204 92" stroke="#fff" stroke-width="3" fill="none"/>
    <path d="M70 88 Q84 64 104 70" stroke="#6fb7ae" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="52" cy="120" r="4" fill="#e6fff9"/><circle cx="120" cy="104" r="3" fill="#e6fff9"/>
    <circle cx="160" cy="96" r="4" fill="#e6fff9"/>
  </svg>`,
  squire: `<svg viewBox="0 0 220 210" class="creature-svg">
    <path d="M110 30 L150 62 L142 168 L78 168 L70 62Z" fill="#7d8a8f"/>
    <path d="M110 30 L150 62 L142 168 L110 168Z" fill="#5d6b70"/>
    <rect x="84" y="52" width="52" height="34" rx="10" fill="#93a3a8"/>
    <rect x="92" y="64" width="36" height="7" rx="3" fill="#12262e"/>
    <circle cx="88" cy="104" r="13" fill="#cbb98a"/><circle cx="128" cy="122" r="16" fill="#b7a374"/>
    <circle cx="100" cy="146" r="11" fill="#cbb98a"/><circle cx="140" cy="84" r="9" fill="#d8c69a"/>
    <circle cx="88" cy="104" r="5" fill="#7a6a45"/><circle cx="128" cy="122" r="6" fill="#7a6a45"/>
    <path d="M150 90 L196 40" stroke="#8a5a3b" stroke-width="8" stroke-linecap="round"/>
    <path d="M196 40 L184 66 L206 60Z" fill="#c7d2d6"/>
    <path d="M70 96 Q44 120 50 152" stroke="#5d6b70" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M86 168 L82 198 M134 168 L138 198" stroke="#46545a" stroke-width="15" stroke-linecap="round"/>
  </svg>`,
  wisp: `<svg viewBox="0 0 200 210" class="creature-svg">
    <defs><radialGradient id="wispG" cx="50%" cy="42%" r="55%">
      <stop offset="0%" stop-color="#d8fbff"/><stop offset="60%" stop-color="#6fd3e7"/>
      <stop offset="100%" stop-color="#2b7f9e" stop-opacity="0.15"/></radialGradient></defs>
    <path d="M100 14 Q152 62 146 118 Q142 158 118 176 Q124 146 104 150 Q92 178 76 156 Q58 172 56 132 Q48 66 100 14Z" fill="url(#wispG)"/>
    <circle cx="82" cy="96" r="7" fill="#0d2b33"/><circle cx="118" cy="96" r="7" fill="#0d2b33"/>
    <ellipse cx="100" cy="122" rx="9" ry="13" fill="#0d2b33"/>
    <circle cx="64" cy="52" r="5" fill="#bdf3ff"/><circle cx="140" cy="70" r="4" fill="#bdf3ff"/>
    <circle cx="126" cy="34" r="3" fill="#bdf3ff"/>
  </svg>`,
  archivist: `<svg viewBox="0 0 220 210" class="creature-svg">
    <path d="M110 24 C76 24 64 60 68 96 L58 196 L162 196 L152 96 C156 60 144 24 110 24Z" fill="#4a4a6e"/>
    <ellipse cx="110" cy="66" rx="23" ry="27" fill="#cfd6c9"/>
    <circle cx="101" cy="64" r="4" fill="#101820"/><circle cx="119" cy="64" r="4" fill="#101820"/>
    <path d="M100 84 Q110 79 120 84" stroke="#5a6a5e" stroke-width="3" fill="none"/>
    <path d="M84 40 Q110 22 136 40 L132 54 Q110 42 88 54Z" fill="#2e2e4a"/>
    <rect x="66" y="118" width="88" height="62" rx="6" fill="#7a4a35"/>
    <rect x="74" y="126" width="72" height="46" rx="4" fill="#e9dfc4"/>
    <path d="M82 138 H138 M82 150 H130 M82 162 H136" stroke="#9a8a66" stroke-width="4" stroke-linecap="round"/>
    <circle cx="168" cy="86" r="17" fill="#c9a24b"/><path d="M168 69 V56" stroke="#8a6a2a" stroke-width="6"/>
    <path d="M156 100 Q168 110 180 100" stroke="#8a6a2a" stroke-width="5" fill="none"/>
  </svg>`,
  thief: `<svg viewBox="0 0 220 210" class="creature-svg">
    <path d="M104 30 C72 30 60 66 64 102 L54 198 L154 198 L144 102 C148 66 136 30 104 30Z" fill="#3d3455"/>
    <path d="M104 30 C80 30 70 54 72 82 L136 82 C138 54 128 30 104 30Z" fill="#241d38"/>
    <ellipse cx="104" cy="68" rx="21" ry="24" fill="#a8b8a2"/>
    <path d="M84 64 L98 60 M124 64 L110 60" stroke="#101820" stroke-width="5" stroke-linecap="round"/>
    <circle cx="95" cy="70" r="3.6" fill="#ffd970"/><circle cx="113" cy="70" r="3.6" fill="#ffd970"/>
    <path d="M94 88 Q104 94 116 86" stroke="#101820" stroke-width="3" fill="none"/>
    <path d="M140 112 Q172 104 178 78" stroke="#a8b8a2" stroke-width="11" fill="none" stroke-linecap="round"/>
    <rect x="164" y="48" width="28" height="36" rx="6" fill="#3a2c1c"/>
    <rect x="169" y="54" width="18" height="24" rx="4" fill="#9fd8d2"/>
    <path d="M164 48 L178 36 L192 48Z" fill="#57402a"/>
    <path d="M62 128 Q38 146 44 176" stroke="#2e2745" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M44 176 Q34 188 46 192" stroke="#c7d2d6" stroke-width="5" fill="none"/>
    <rect x="76" y="124" width="56" height="9" rx="4" fill="#8a5a3b"/>
  </svg>`,
  brute: `<svg viewBox="0 0 240 220" class="creature-svg">
    <ellipse cx="120" cy="128" rx="72" ry="66" fill="#b0563f"/>
    <ellipse cx="120" cy="112" rx="58" ry="52" fill="#c96a4e"/>
    <path d="M66 78 Q44 40 70 26 Q66 54 88 66Z" fill="#e08a6d"/>
    <path d="M174 78 Q196 40 170 26 Q174 54 152 66Z" fill="#e08a6d"/>
    <path d="M104 62 Q96 30 118 20 Q116 46 128 58Z" fill="#e89a7d"/>
    <circle cx="96" cy="104" r="8" fill="#fff"/><circle cx="144" cy="104" r="8" fill="#fff"/>
    <circle cx="96" cy="105" r="4" fill="#20100c"/><circle cx="144" cy="105" r="4" fill="#20100c"/>
    <path d="M82 88 L108 96 M158 88 L132 96" stroke="#7a3626" stroke-width="7" stroke-linecap="round"/>
    <path d="M92 146 Q120 132 148 146 L142 162 Q120 152 98 162Z" fill="#5e2a1e"/>
    <path d="M104 148 L108 160 L114 148 M128 148 L132 160 L138 148" fill="#fff"/>
    <path d="M52 128 Q16 140 22 178" stroke="#a34c36" stroke-width="24" fill="none" stroke-linecap="round"/>
    <path d="M188 128 Q224 140 218 178" stroke="#a34c36" stroke-width="24" fill="none" stroke-linecap="round"/>
    <circle cx="76" cy="160" r="9" fill="#d8c69a"/><circle cx="164" cy="166" r="11" fill="#cbb98a"/>
    <circle cx="120" cy="182" r="8" fill="#d8c69a"/>
  </svg>`,
  choir: `<svg viewBox="0 0 240 220" class="creature-svg">
    <path d="M120 18 L120 44" stroke="#8a6a2a" stroke-width="8"/>
    <path d="M84 44 Q120 26 156 44 L166 128 Q120 148 74 128Z" fill="#c9a24b"/>
    <path d="M84 44 Q120 26 156 44 L160 92 Q120 108 80 92Z" fill="#dcb45e"/>
    <ellipse cx="120" cy="130" rx="46" ry="12" fill="#8a6a2a"/>
    <circle cx="120" cy="146" r="14" fill="#6e541f"/>
    <circle cx="102" cy="82" r="6" fill="#3a2c10"/><circle cx="138" cy="82" r="6" fill="#3a2c10"/>
    <path d="M104 106 Q120 98 136 106" stroke="#3a2c10" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M44 84 Q30 130 44 158 Q66 168 84 156 L76 92 Q58 76 44 84Z" fill="#a8823a"/>
    <path d="M196 84 Q210 130 196 158 Q174 168 156 156 L164 92 Q182 76 196 84Z" fill="#a8823a"/>
    <circle cx="62" cy="168" r="9" fill="#6e541f"/><circle cx="178" cy="168" r="9" fill="#6e541f"/>
    <path d="M96 196 Q120 186 144 196" stroke="#dcb45e" stroke-width="5" fill="none" stroke-linecap="round"/>
  </svg>`,
  warden: `<svg viewBox="0 0 260 240" class="creature-svg">
    <defs><linearGradient id="wardenCloak" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#26355e"/><stop offset="100%" stop-color="#0b1226"/></linearGradient></defs>
    <path d="M130 22 C84 22 68 70 74 118 L58 228 L202 228 L186 118 C192 70 176 22 130 22Z" fill="url(#wardenCloak)"/>
    <path d="M130 22 C98 22 86 52 88 88 L172 88 C174 52 162 22 130 22Z" fill="#060b1a"/>
    <ellipse cx="130" cy="74" rx="27" ry="32" fill="#d7dde8"/>
    <circle cx="118" cy="70" r="5" fill="#f5b942"/><circle cx="142" cy="70" r="5" fill="#f5b942"/>
    <path d="M114 94 Q130 86 146 94" stroke="#5a6a82" stroke-width="4" fill="none"/>
    <path d="M96 34 L112 8 L124 32 M164 34 L148 8 L136 32" stroke="#c9a24b" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="130" cy="140" r="24" fill="none" stroke="#c9a24b" stroke-width="8"/>
    <rect x="124" y="158" width="12" height="34" fill="#c9a24b"/>
    <rect x="136" y="176" width="16" height="9" fill="#c9a24b"/>
    <rect x="136" y="190" width="12" height="9" fill="#c9a24b"/>
    <path d="M188 128 Q224 118 230 82" stroke="#26355e" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M230 82 L244 34" stroke="#c7d2d6" stroke-width="9" stroke-linecap="round"/>
    <path d="M244 34 L232 58 L252 54Z" fill="#e8eef4"/>
    <path d="M72 140 Q42 168 50 208" stroke="#1a2748" stroke-width="18" fill="none" stroke-linecap="round"/>
  </svg>`,
};

function enemyArt(kind) {
  return ENEMY_ART[kind] || ENEMY_ART.wisp;
}

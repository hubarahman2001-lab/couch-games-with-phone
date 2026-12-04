/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
// Hand-drawn style SVG icons (no emoji), shared by the TV and phone pages.
const S = (body, vb = '0 0 48 48') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const O = 'stroke="#1f2a44" stroke-width="3"';

export const ICON = {
  tomato: S(`<circle cx="24" cy="27" r="15" fill="#ff4d4d" ${O}/><path d="M17 14l7 4 7-4-3 6h-8z" fill="#3fae4f" ${O}/><ellipse cx="18" cy="23" rx="3" ry="4.5" fill="#fff" opacity=".55"/>`),
  tomatoCut: S(`<path d="M8 30a16 16 0 0 1 32 0z" fill="#ff4d4d" ${O}/><path d="M13 30a11 11 0 0 1 22 0z" fill="#ffb3a8"/><circle cx="19" cy="26" r="2" fill="#ffe08a"/><circle cx="29" cy="26" r="2" fill="#ffe08a"/><circle cx="24" cy="23" r="2" fill="#ffe08a"/>`),
  lettuce: S(`<path d="M24 8c-10 0-17 8-15 18 2 9 8 14 15 14s13-5 15-14c2-10-5-18-15-18z" fill="#7ad35b" ${O}/><path d="M24 14v22M24 22l-7-5M24 28l7-6" stroke="#3a9a3a" stroke-width="2.5" fill="none"/>`),
  lettuceCut: S(`<path d="M7 31c4-8 9-9 12-6 3-5 8-5 11 0 4-3 9-1 11 6z" fill="#7ad35b" ${O}/><path d="M10 31c5-4 9-4 14-2 5-2 9-2 14 2" stroke="#3a9a3a" stroke-width="2.5" fill="none"/>`),
  bun: S(`<path d="M8 26a16 12 0 0 1 32 0z" fill="#f0a63c" ${O}/><rect x="8" y="29" width="32" height="7" rx="3.5" fill="#f0a63c" ${O}/><circle cx="18" cy="19" r="1.4" fill="#fff6d6"/><circle cx="26" cy="17" r="1.4" fill="#fff6d6"/><circle cx="31" cy="21" r="1.4" fill="#fff6d6"/>`),
  meat: S(`<path d="M10 22c0-7 7-11 14-11s15 4 15 11-6 13-14 13-15-5-15-13z" fill="#ff8aa0" ${O}/><path d="M17 18c4 2 8 2 14-1" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/>`),
  meatCut: S(`<ellipse cx="24" cy="27" rx="15" ry="8" fill="#ff8aa0" ${O}/><path d="M14 26c5 2 14 2 20 0" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/>`),
  patty: S(`<ellipse cx="24" cy="27" rx="15" ry="8" fill="#8a4b2a" ${O}/><path d="M14 25l4 2M22 24l4 2M30 25l4 2" stroke="#c57a4a" stroke-width="2.5"/>`),
  burnt: S(`<ellipse cx="24" cy="27" rx="15" ry="8" fill="#2d2522" ${O}/><path d="M18 14c2 3-2 4 0 7M26 12c2 3-2 4 0 7" stroke="#8a8a8a" stroke-width="2.5" fill="none"/>`),
  plate: S(`<ellipse cx="24" cy="27" rx="18" ry="10" fill="#fff" ${O}/><ellipse cx="24" cy="26" rx="11" ry="5.5" fill="#e9eef7"/>`),
  soup: S(`<path d="M7 22h34c0 10-7 17-17 17S7 32 7 22z" fill="#ff7043" ${O}/><path d="M7 22h34" ${O}/><path d="M17 14c2 2-2 3 0 5M24 11c2 2-2 3 0 5M31 14c2 2-2 3 0 5" stroke="#9aa7c0" stroke-width="2.5" fill="none"/>`),
  salad: S(`<path d="M7 24h34c0 9-7 15-17 15S7 33 7 24z" fill="#fff" ${O}/><circle cx="16" cy="21" r="5" fill="#7ad35b" ${O}/><circle cx="25" cy="19" r="5" fill="#ff4d4d" ${O}/><circle cx="33" cy="21" r="5" fill="#7ad35b" ${O}/>`),
  burger: S(`<path d="M9 21a15 11 0 0 1 30 0z" fill="#f0a63c" ${O}/><rect x="8" y="22" width="32" height="7" rx="3.5" fill="#8a4b2a" ${O}/><path d="M8 30h32l-3 3-4-2-4 2-4-2-4 2-4-2-4 2z" fill="#7ad35b"/><rect x="9" y="32" width="30" height="6" rx="3" fill="#f0a63c" ${O}/>`),
  carrot: S(`<path d="M30 15L12 39c-2 2-4 0-3-2l14-25c2-4 9-2 7 3z" fill="#ff8a2b" ${O}/><path d="M29 13c0-4 2-7 6-8M31 15c3-2 7-2 10 0M30 14c3-3 4-7 2-10" stroke="#3fae4f" stroke-width="3" fill="none"/><path d="M17 27l3 2M14 32l3 2" stroke="#c45f12" stroke-width="2"/>`),
  corn: S(`<path d="M24 6c6 0 9 7 9 17s-3 18-9 18-9-8-9-18 3-17 9-17z" fill="#ffd23f" ${O}/><path d="M19 14h10M18 20h12M18 26h12M19 32h10M24 8v32" stroke="#e0a800" stroke-width="2"/><path d="M15 26c-5 4-6 10-2 15 3-4 8-5 11-1M33 26c5 4 6 10 2 15-3-4-8-5-11-1" fill="#69c35a" ${O}/>`),
  pumpkin: S(`<ellipse cx="24" cy="28" rx="17" ry="12" fill="#ff8a2b" ${O}/><path d="M24 16c-6 0-7 24 0 24s6-24 0-24z" fill="#ffa24d" ${O}/><path d="M24 16c0-4 1-7 4-9" stroke="#3fae4f" stroke-width="3.5" fill="none"/>`),
  seeds: S(`<path d="M12 14h24l2 26H10z" fill="#e3c08d" ${O}/><path d="M12 14l4-6h16l4 6" fill="#d4a86a" ${O}/><circle cx="24" cy="27" r="6" fill="#69c35a" ${O}/>`),
  water: S(`<path d="M24 6c6 9 12 15 12 22a12 12 0 0 1-24 0c0-7 6-13 12-22z" fill="#5ec8ff" ${O}/><path d="M18 28a6 6 0 0 0 5 6" stroke="#fff" stroke-width="3" fill="none"/>`),
  can: S(`<path d="M12 18h20v18a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="#3b9dff" ${O}/><path d="M32 22l10-6 2 3-10 7" fill="#3b9dff" ${O}/><path d="M16 18a6 6 0 0 1 12 0" fill="none" ${O}/>`),
  heart: S(`<path d="M24 40S7 29 7 18a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 11-17 22-17 22z" fill="#ff5a7a" ${O}/><ellipse cx="15" cy="18" rx="3" ry="4" fill="#fff" opacity=".6"/>`),
  star: S(`<path d="M24 5l5.6 12.2 13.3 1.5-9.9 9 2.7 13.1L24 34.2l-11.7 6.6 2.7-13.1-9.9-9 13.3-1.5z" fill="#ffc22e" ${O}/>`),
  starOff: S(`<path d="M24 5l5.6 12.2 13.3 1.5-9.9 9 2.7 13.1L24 34.2l-11.7 6.6 2.7-13.1-9.9-9 13.3-1.5z" fill="#e7ecf5" ${O}/>`),
  coin: S(`<circle cx="24" cy="24" r="16" fill="#ffc22e" ${O}/><circle cx="24" cy="24" r="10" fill="none" stroke="#e09b00" stroke-width="3"/>`),
  crown: S(`<path d="M7 34l-2-20 11 8 8-13 8 13 11-8-2 20z" fill="#ffc22e" ${O}/><rect x="7" y="34" width="34" height="6" rx="2" fill="#ffc22e" ${O}/>`),
  pencil: S(`<path d="M10 38l3-10 20-20 7 7-20 20z" fill="#ffc22e" ${O}/><path d="M33 8l7 7" ${O}/><path d="M10 38l3-10 7 7z" fill="#f3d6a8" ${O}/><path d="M28 13l7 7" stroke="#1f2a44" stroke-width="3"/>`),
  brush: S(`<path d="M30 6l12 12-14 10-8-8z" fill="#3b9dff" ${O}/><path d="M20 20l8 8c-2 8-9 13-18 12 1-9 4-16 10-20z" fill="#ff5a5f" ${O}/>`),
  island: S(`<path d="M2 34c6-3 10-3 16 0s10 3 16 0 8-3 12 0v10H2z" fill="#3b9dff" ${O}/><ellipse cx="24" cy="31" rx="16" ry="5" fill="#f2d79b" ${O}/><circle cx="19" cy="21" r="6" fill="#ff5a5f" ${O}/><circle cx="30" cy="21" r="6" fill="#3b9dff" ${O}/>`),
  boat: S(`<path d="M4 28h40l-5 9H10z" fill="#ff5a5f" ${O}/><path d="M38 28c2-6 6-9 6-14-3 1-6 4-7 7" fill="#ff5a5f" ${O}/><path d="M14 28V18M22 28V16M30 28V18" ${O}/><path d="M2 42c5-3 9-3 14 0s9 3 14 0 9-3 16 0" fill="none" stroke="#3b9dff" stroke-width="3"/>`),
  crane: S(`<path d="M10 44V8M10 8h32M10 14l8-6" ${O}/><path d="M34 8v12" ${O}/><rect x="27" y="20" width="14" height="10" rx="2" fill="#8cc8ff" ${O}/><rect x="24" y="32" width="18" height="10" rx="2" fill="#ffd36b" ${O}/>`),
  phone: S(`<rect x="14" y="5" width="20" height="38" rx="5" fill="#fff" ${O}/><circle cx="24" cy="37" r="2" fill="#1f2a44"/>`),
  person: S(`<circle cx="24" cy="17" r="8" fill="#fff" ${O}/><path d="M10 42c0-9 6-14 14-14s14 5 14 14z" fill="#fff" ${O}/>`),
  car: S(`<path d="M6 30l4-10c1-3 3-4 6-4h16c3 0 5 1 6 4l4 10v6H6z" fill="currentColor" ${O}/><path d="M14 18l-2 8h24l-2-8z" fill="#cfe9ff" ${O}/><circle cx="14" cy="37" r="5" fill="#1f2a44"/><circle cx="34" cy="37" r="5" fill="#1f2a44"/>`),
};

// Bigger illustrations for the three game cards.
export const ART = {
  boat: `<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round"><rect width="300" height="130" fill="#9fd6ff"/><path d="M0 60l40-30 30 22 40-34 50 42 40-26 50 30 50-20v30H0z" fill="#9cc3e0"/><rect y="70" width="300" height="60" fill="#2fa6e8"/>
    <path d="M50 92h170l-14 18H66z" fill="#ff5a5f" stroke="#1f2a44" stroke-width="3"/><path d="M218 92c8-10 20-16 20-30-10 2-18 12-22 22" fill="#ff5a5f" stroke="#1f2a44" stroke-width="3"/><circle cx="232" cy="66" r="3" fill="#1f2a44"/><path d="M50 92c-8-4-12-10-12-16 6 2 10 8 14 12" fill="#ff5a5f" stroke="#1f2a44" stroke-width="3"/>
    <g stroke="#1f2a44" stroke-width="3"><circle cx="90" cy="80" r="7" fill="#ffd2ad"/><circle cx="125" cy="80" r="7" fill="#ffd2ad"/><circle cx="160" cy="80" r="7" fill="#ffd2ad"/><path d="M96 86l14 30M131 86l14 30M166 86l14 30"/></g>
    <path d="M20 118c10-6 20-6 30 0M240 120c10-6 20-6 30 0" stroke="#fff" stroke-width="3" fill="none"/></svg>`,
  crane: `<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round"><rect width="300" height="130" fill="#ffd9b8"/><rect x="0" y="0" width="300" height="70" fill="#8fd0ff"/>
    <g stroke="#1f2a44" stroke-width="3"><path d="M60 130V16M60 16h190" fill="none"/><path d="M160 16v26" fill="none"/><rect x="140" y="42" width="44" height="22" rx="4" fill="#c7a8ff"/>
    <rect x="118" y="108" width="64" height="22" rx="4" fill="#ff8a8a"/><rect x="122" y="86" width="64" height="22" rx="4" fill="#8cc8ff"/><rect x="116" y="64" width="64" height="22" rx="4" fill="#ffd36b"/></g>
    <g fill="#fff3c4" stroke="#1f2a44" stroke-width="2"><rect x="128" y="113" width="10" height="10"/><rect x="146" y="113" width="10" height="10"/><rect x="164" y="113" width="10" height="10"/><rect x="132" y="91" width="10" height="10"/><rect x="150" y="91" width="10" height="10"/><rect x="168" y="91" width="10" height="10"/></g></svg>`,
  doodle: `<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round"><rect width="300" height="130" fill="#ffe9d6"/>
    <rect x="70" y="14" width="160" height="104" rx="6" fill="#fffdf8" stroke="#1f2a44" stroke-width="3" transform="rotate(-2 150 66)"/>
    <path d="M96 92c10-30 30-46 54-46s40 14 50 40" fill="none" stroke="#3b9dff" stroke-width="5"/><circle cx="150" cy="66" r="14" fill="#ffc22e" stroke="#1f2a44" stroke-width="3"/>
    <path d="M110 96h84" stroke="#22c993" stroke-width="5"/><rect x="96" y="6" width="30" height="12" fill="#ffc22e" opacity=".8" transform="rotate(-8 110 12)"/>
    <path d="M232 104l8-22 30-30 10 10-30 30z" fill="#ff5a5f" stroke="#1f2a44" stroke-width="3"/><path d="M30 40h26M28 52h20" stroke="#ff5a5f" stroke-width="4"/><text x="34" y="34" font-family="Baloo 2, sans-serif" font-weight="800" font-size="22" fill="#1f2a44">?</text></svg>`,
  paint: `<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round"><rect width="300" height="130" fill="#e9eef7"/>
    <g stroke="#1f2a44" stroke-width="3"><rect x="20" y="20" width="60" height="40" fill="#ff5a5f"/><rect x="80" y="20" width="60" height="40" fill="#3b9dff"/><rect x="140" y="20" width="60" height="40" fill="#ff5a5f"/><rect x="200" y="20" width="80" height="40" fill="#ffc22e"/>
    <rect x="20" y="60" width="80" height="50" fill="#22c993"/><rect x="100" y="60" width="60" height="50" fill="#3b9dff"/><rect x="160" y="60" width="60" height="50" fill="#ffc22e"/><rect x="220" y="60" width="60" height="50" fill="#ff5a5f"/></g>
    <circle cx="150" cy="62" r="16" fill="#fff" stroke="#1f2a44" stroke-width="3"/><circle cx="145" cy="58" r="2.5" fill="#1f2a44"/><circle cx="155" cy="58" r="2.5" fill="#1f2a44"/></svg>`,
  sumo: `<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
    <rect width="300" height="130" fill="#55b4ff"/><rect y="78" width="300" height="52" fill="#2ea8ff"/>
    <ellipse cx="150" cy="88" rx="110" ry="24" fill="#f2d79b" stroke="#1f2a44" stroke-width="3"/><ellipse cx="150" cy="82" rx="98" ry="18" fill="#86c95f" stroke="#1f2a44" stroke-width="3"/>
    <circle cx="118" cy="62" r="18" fill="#ff5a5f" stroke="#1f2a44" stroke-width="3"/><circle cx="182" cy="58" r="18" fill="#3b9dff" stroke="#1f2a44" stroke-width="3"/>
    <circle cx="112" cy="58" r="2.5" fill="#1f2a44"/><circle cx="124" cy="58" r="2.5" fill="#1f2a44"/><circle cx="176" cy="54" r="2.5" fill="#1f2a44"/><circle cx="188" cy="54" r="2.5" fill="#1f2a44"/>
    <path d="M144 48l6-10 6 10M150 66v-6" stroke="#ffc22e" stroke-width="4"/><path d="M40 104c8-6 16-6 24 0M232 108c8-6 16-6 24 0" stroke="#fff" stroke-width="3" fill="none"/>
  </svg>`,
  race: `<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
    <rect width="300" height="130" fill="#8fd0ff"/><path d="M0 70c60-20 120-18 180-6s90 8 120-4v70H0z" fill="#7cc35f"/>
    <path d="M-10 118c70-40 150-50 230-30 40 10 60 6 90-4v60H-10z" fill="#5f6b86" stroke="#1f2a44" stroke-width="3"/>
    <path d="M10 118c70-30 150-38 220-22" stroke="#fff" stroke-width="3" stroke-dasharray="12 12" fill="none"/>
    <circle cx="250" cy="34" r="16" fill="#ffd96b"/>
    <g transform="translate(60 76) rotate(-8)"><path d="M0 22l5-11c1-3 3-4 6-4h22c3 0 5 1 6 4l6 11v8H0z" fill="#ff5a5f" stroke="#1f2a44" stroke-width="3"/><path d="M11 9l-3 8h28l-3-8z" fill="#cfe9ff" stroke="#1f2a44" stroke-width="3"/><circle cx="11" cy="31" r="6" fill="#1f2a44"/><circle cx="36" cy="31" r="6" fill="#1f2a44"/></g>
    <g transform="translate(150 70) rotate(-4)"><path d="M0 22l5-11c1-3 3-4 6-4h22c3 0 5 1 6 4l6 11v8H0z" fill="#3b9dff" stroke="#1f2a44" stroke-width="3"/><path d="M11 9l-3 8h28l-3-8z" fill="#cfe9ff" stroke="#1f2a44" stroke-width="3"/><circle cx="11" cy="31" r="6" fill="#1f2a44"/><circle cx="36" cy="31" r="6" fill="#1f2a44"/></g>
    <path d="M40 92h-22M44 100h-30M130 86h-20M134 94h-30" stroke="#fff" stroke-width="4" opacity=".8"/>
  </svg>`,
  kitchen: `<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
    <rect width="300" height="130" fill="#ffe3b3"/><path d="M0 0h300v130H0z" fill="url(#tile)"/>
    <defs><pattern id="tile" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#ffe9c4"/><rect width="15" height="15" fill="#ffd99a"/><rect x="15" y="15" width="15" height="15" fill="#ffd99a"/></pattern></defs>
    <rect x="0" y="86" width="300" height="44" fill="#c98b52" stroke="#1f2a44" stroke-width="3"/><rect x="0" y="80" width="300" height="10" fill="#e9b07a" stroke="#1f2a44" stroke-width="3"/>
    <path d="M118 56h64c0 18-14 28-32 28s-32-10-32-28z" fill="#9aa7c0" stroke="#1f2a44" stroke-width="3"/><path d="M114 56h72" stroke="#1f2a44" stroke-width="4"/><path d="M122 54c8-6 20-8 28-8s20 2 28 8" fill="#ff7043" stroke="#1f2a44" stroke-width="3"/>
    <path d="M136 36c4 4-4 6 0 10M150 30c4 4-4 6 0 10M164 36c4 4-4 6 0 10" stroke="#fff" stroke-width="4" fill="none"/>
    <circle cx="58" cy="66" r="15" fill="#ff4d4d" stroke="#1f2a44" stroke-width="3"/><path d="M52 52l6 4 6-4-2 5h-8z" fill="#3fae4f" stroke="#1f2a44" stroke-width="2.5"/>
    <path d="M236 70c-12 0-18 6-16 14h34c2-8-6-14-18-14z" fill="#7ad35b" stroke="#1f2a44" stroke-width="3"/>
  </svg>`,
  garden: `<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
    <rect width="300" height="130" fill="#b9e6ff"/><circle cx="58" cy="34" r="18" fill="#ffd96b"/>
    <path d="M0 78c50-16 100-14 150-4s100 10 150-2v58H0z" fill="#7cc35f"/>
    <rect x="160" y="92" width="110" height="26" rx="8" fill="#8a5a36" stroke="#1f2a44" stroke-width="3"/>
    <g fill="#ff8a2b" stroke="#1f2a44" stroke-width="2.5"><path d="M180 96l-4 14 8 0z"/><path d="M212 96l-4 14 8 0z"/><path d="M244 96l-4 14 8 0z"/></g>
    <g stroke="#3fae4f" stroke-width="3"><path d="M180 96l-4-8M180 96l4-8M212 96l-4-8M212 96l4-8M244 96l-4-8M244 96l4-8"/></g>
    <g transform="translate(40 70)"><ellipse cx="30" cy="30" rx="30" ry="20" fill="#ffa9c2" stroke="#1f2a44" stroke-width="3"/><ellipse cx="58" cy="30" rx="7" ry="8" fill="#ff8fb0" stroke="#1f2a44" stroke-width="3"/><circle cx="46" cy="22" r="2.5" fill="#1f2a44"/><path d="M38 12l6-8 4 10" fill="#ff8fb0" stroke="#1f2a44" stroke-width="3"/><path d="M12 48v6M24 50v6M38 50v6M50 48v6" stroke="#1f2a44" stroke-width="4"/></g>
    <g transform="translate(118 74)"><ellipse cx="16" cy="22" rx="16" ry="13" fill="#fffaf0" stroke="#1f2a44" stroke-width="3"/><circle cx="26" cy="10" r="8" fill="#fffaf0" stroke="#1f2a44" stroke-width="3"/><path d="M33 10l6 2-6 2z" fill="#ffa41b" stroke="#1f2a44" stroke-width="2"/><circle cx="26" cy="1" r="3.5" fill="#e63946"/></g>
  </svg>`,
};

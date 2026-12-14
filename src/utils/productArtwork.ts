export type ProductVisualKind =
  | 'smartphone'
  | 'headphones'
  | 'earbuds'
  | 'laptop'
  | 'keyboard'
  | 'monitor'
  | 'speaker'
  | 'dock'
  | 'shirt'
  | 'knitwear'
  | 'jacket'
  | 'dress'
  | 'kids'
  | 'sneakers'
  | 'watch'
  | 'sunglasses'
  | 'wallet'
  | 'bag'
  | 'lamp'
  | 'chair'
  | 'purifier'
  | 'kettle'
  | 'vacuum'
  | 'blender'
  | 'coffee'
  | 'skincare'
  | 'wellness'
  | 'bottle'
  | 'jumprope'
  | 'vest'
  | 'game'
  | 'book'
  | 'automotive'
  | 'pet';

function encodeSvg(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export function createStudioProductSvg(kind: ProductVisualKind, accent = '#2563EB'): string {
  const artworkMap: Record<ProductVisualKind, string> = {
    smartphone: `
      <ellipse cx="400" cy="472" rx="135" ry="18" fill="#CBD5E1" opacity="0.6"/>
      <rect x="308" y="118" width="184" height="342" rx="30" fill="#0B192C" stroke="#334155" stroke-width="3"/>
      <rect x="320" y="130" width="160" height="318" rx="22" fill="url(#screenGlow)"/>
      <rect x="372" y="140" width="56" height="12" rx="6" fill="#060F1E"/>
      <circle cx="400" cy="276" r="54" fill="#FFFFFF" opacity="0.14"/>
      <rect x="348" y="366" width="104" height="10" rx="5" fill="#93C5FD" opacity="0.8"/>
    `,
    headphones: `
      <ellipse cx="400" cy="462" rx="185" ry="20" fill="#CBD5E1" opacity="0.6"/>
      <path d="M240 315 C240 165 560 165 560 315" fill="none" stroke="#0B192C" stroke-width="26" stroke-linecap="round"/>
      <rect x="210" y="295" width="66" height="132" rx="28" fill="url(#navyBody)"/>
      <rect x="524" y="295" width="66" height="132" rx="28" fill="url(#navyBody)"/>
      <circle cx="243" cy="360" r="14" fill="${accent}"/>
      <circle cx="557" cy="360" r="14" fill="${accent}"/>
    `,
    earbuds: `
      <ellipse cx="400" cy="445" rx="180" ry="22" fill="#CBD5E1" opacity="0.55"/>
      <rect x="295" y="210" width="210" height="225" rx="76" fill="url(#navyBody)" stroke="#1E293B" stroke-width="3"/>
      <rect x="295" y="275" width="210" height="4" fill="#334155"/>
      <circle cx="400" cy="335" r="7" fill="${accent}"/>
      <path d="M235 280 C215 280 200 302 204 328 L216 404 C219 422 243 422 247 404 L256 336 C268 326 270 280 235 280Z" fill="url(#silverMetal)"/>
      <path d="M565 280 C585 280 600 302 596 328 L584 404 C581 422 557 422 553 404 L544 336 C532 326 530 280 565 280Z" fill="url(#silverMetal)"/>
    `,
    laptop: `
      <ellipse cx="400" cy="458" rx="275" ry="20" fill="#CBD5E1" opacity="0.6"/>
      <rect x="175" y="135" width="450" height="268" rx="16" fill="#0B192C"/>
      <rect x="190" y="150" width="420" height="236" rx="8" fill="url(#screenGlow)"/>
      <path d="M120 403 L680 403 L650 442 L150 442 Z" fill="url(#silverMetal)"/>
      <rect x="352" y="408" width="96" height="8" rx="4" fill="#64748B"/>
      <circle cx="400" cy="268" r="46" fill="#FFFFFF" opacity="0.14"/>
    `,
    keyboard: `
      <ellipse cx="400" cy="435" rx="285" ry="24" fill="#CBD5E1" opacity="0.55"/>
      <rect x="130" y="190" width="540" height="230" rx="18" fill="#0B192C"/>
      <rect x="142" y="202" width="516" height="206" rx="12" fill="#1E293B"/>
      <g fill="#F8FAFC">
        <rect x="160" y="220" width="44" height="36" rx="6"/><rect x="214" y="220" width="44" height="36" rx="6"/>
        <rect x="268" y="220" width="44" height="36" rx="6"/><rect x="322" y="220" width="44" height="36" rx="6"/>
        <rect x="376" y="220" width="44" height="36" rx="6"/><rect x="430" y="220" width="44" height="36" rx="6"/>
        <rect x="484" y="220" width="44" height="36" rx="6"/><rect x="538" y="220" width="102" height="36" rx="6" fill="${accent}"/>
        <rect x="160" y="272" width="66" height="36" rx="6" fill="#CBD5E1"/><rect x="236" y="272" width="44" height="36" rx="6"/>
        <rect x="290" y="272" width="44" height="36" rx="6"/><rect x="344" y="272" width="44" height="36" rx="6"/>
        <rect x="398" y="272" width="44" height="36" rx="6"/><rect x="452" y="272" width="44" height="36" rx="6"/>
        <rect x="506" y="272" width="134" height="36" rx="6" fill="#CBD5E1"/>
        <rect x="160" y="324" width="84" height="36" rx="6" fill="#CBD5E1"/><rect x="254" y="324" width="240" height="36" rx="6"/>
        <rect x="504" y="324" width="136" height="36" rx="6" fill="${accent}"/>
      </g>
    `,
    monitor: `
      <ellipse cx="400" cy="465" rx="170" ry="18" fill="#CBD5E1" opacity="0.6"/>
      <path d="M372 375 L428 375 L440 452 L360 452 Z" fill="url(#silverMetal)"/>
      <rect x="305" y="446" width="190" height="14" rx="7" fill="#94A3B8"/>
      <rect x="145" y="128" width="510" height="258" rx="14" fill="#0B192C"/>
      <rect x="157" y="140" width="486" height="230" rx="6" fill="url(#screenGlow)"/>
      <circle cx="400" cy="255" r="72" fill="${accent}" opacity="0.28"/>
    `,
    speaker: `
      <ellipse cx="400" cy="458" rx="160" ry="22" fill="#CBD5E1" opacity="0.6"/>
      <rect x="285" y="135" width="230" height="312" rx="44" fill="url(#navyBody)"/>
      <rect x="303" y="158" width="194" height="254" rx="30" fill="#1E293B"/>
      <circle cx="400" cy="240" r="56" fill="#0F172A" stroke="#334155" stroke-width="4"/>
      <circle cx="400" cy="240" r="22" fill="${accent}"/>
      <circle cx="400" cy="348" r="34" fill="#0F172A" stroke="#334155" stroke-width="3"/>
    `,
    dock: `
      <ellipse cx="400" cy="410" rx="235" ry="20" fill="#CBD5E1" opacity="0.55"/>
      <rect x="190" y="255" width="420" height="132" rx="20" fill="url(#silverMetal)"/>
      <rect x="206" y="275" width="388" height="92" rx="12" fill="#0B192C"/>
      <rect x="236" y="308" width="54" height="22" rx="4" fill="#334155"/>
      <rect x="310" y="308" width="54" height="22" rx="4" fill="#334155"/>
      <rect x="384" y="312" width="28" height="14" rx="7" fill="#64748B"/>
      <circle cx="554" cy="319" r="8" fill="${accent}"/>
    `,
    shirt: `
      <ellipse cx="400" cy="468" rx="190" ry="20" fill="#CBD5E1" opacity="0.5"/>
      <path d="M295 135 L400 165 L505 135 L605 205 L560 325 L508 308 L508 450 L292 450 L292 308 L240 325 L195 205 Z" fill="url(#navyBody)"/>
      <path d="M342 135 L400 198 L458 135" fill="none" stroke="#E2E8F0" stroke-width="6"/>
      <line x1="400" y1="198" x2="400" y2="450" stroke="#334155" stroke-width="3"/>
      <circle cx="400" cy="240" r="5" fill="#CBD5E1"/><circle cx="400" cy="295" r="5" fill="#CBD5E1"/><circle cx="400" cy="350" r="5" fill="#CBD5E1"/>
    `,
    knitwear: `
      <ellipse cx="400" cy="468" rx="195" ry="20" fill="#CBD5E1" opacity="0.5"/>
      <path d="M295 138 Q400 172 505 138 L615 208 L572 342 L515 320 L515 452 L285 452 L285 320 L228 342 L185 208 Z" fill="url(#navyBody)"/>
      <path d="M336 142 Q400 184 464 142" fill="none" stroke="#94A3B8" stroke-width="10" stroke-linecap="round"/>
      <rect x="285" y="432" width="230" height="20" rx="4" fill="#0F172A"/>
    `,
    jacket: `
      <ellipse cx="400" cy="472" rx="185" ry="18" fill="#CBD5E1" opacity="0.5"/>
      <path d="M300 130 L400 154 L500 130 L608 202 L578 395 L518 395 L506 456 L294 456 L282 395 L222 395 L192 202 Z" fill="#1E293B"/>
      <line x1="400" y1="158" x2="400" y2="456" stroke="${accent}" stroke-width="4"/>
      <rect x="315" y="325" width="55" height="62" rx="4" fill="#0F172A"/>
      <rect x="430" y="325" width="55" height="62" rx="4" fill="#0F172A"/>
    `,
    dress: `
      <ellipse cx="400" cy="472" rx="175" ry="18" fill="#CBD5E1" opacity="0.5"/>
      <path d="M335 128 Q400 156 465 128 L492 245 L560 452 L240 452 L308 245 Z" fill="url(#navyBody)"/>
      <rect x="308" y="242" width="184" height="14" rx="4" fill="${accent}"/>
    `,
    kids: `
      <ellipse cx="400" cy="462" rx="165" ry="18" fill="#CBD5E1" opacity="0.55"/>
      <path d="M312 155 Q400 188 488 155 L575 215 L538 325 L490 305 L490 432 L310 432 L310 305 L262 325 L225 215 Z" fill="${accent}"/>
      <circle cx="400" cy="275" r="36" fill="#FFFFFF" opacity="0.22"/>
      <rect x="310" y="414" width="180" height="18" rx="4" fill="#0B192C"/>
    `,
    sneakers: `
      <ellipse cx="400" cy="435" rx="250" ry="22" fill="#CBD5E1" opacity="0.55"/>
      <path d="M175 345 C175 290 225 268 275 260 L335 208 C362 232 425 248 485 245 L585 295 C625 312 630 345 620 375 L175 375 Z" fill="#0B192C"/>
      <path d="M168 368 L628 368 C630 398 612 414 585 414 L185 414 C166 414 162 390 168 368 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="3"/>
      <path d="M235 322 L475 322" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    `,
    watch: `
      <ellipse cx="400" cy="468" rx="140" ry="18" fill="#CBD5E1" opacity="0.6"/>
      <rect x="348" y="110" width="104" height="370" rx="16" fill="#78350F"/>
      <circle cx="400" cy="295" r="102" fill="url(#silverMetal)"/>
      <circle cx="400" cy="295" r="86" fill="#0B192C"/>
      <line x1="400" y1="295" x2="400" y2="236" stroke="#F8FAFC" stroke-width="5" stroke-linecap="round"/>
      <line x1="400" y1="295" x2="444" y2="295" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="400" cy="295" r="7" fill="#F8FAFC"/>
    `,
    sunglasses: `
      <ellipse cx="400" cy="405" rx="235" ry="20" fill="#CBD5E1" opacity="0.55"/>
      <path d="M160 250 L218 220 L582 220 L640 250" fill="none" stroke="#0B192C" stroke-width="12" stroke-linecap="round"/>
      <rect x="180" y="232" width="188" height="128" rx="36" fill="#0B192C"/>
      <rect x="432" y="232" width="188" height="128" rx="36" fill="#0B192C"/>
      <rect x="192" y="244" width="164" height="104" rx="26" fill="url(#screenGlow)"/>
      <rect x="444" y="244" width="164" height="104" rx="26" fill="url(#screenGlow)"/>
    `,
    wallet: `
      <ellipse cx="400" cy="442" rx="190" ry="20" fill="#CBD5E1" opacity="0.55"/>
      <rect x="250" y="185" width="300" height="238" rx="22" fill="#0B192C"/>
      <rect x="264" y="200" width="272" height="208" rx="14" fill="#1E293B"/>
      <rect x="315" y="152" width="170" height="44" rx="8" fill="${accent}"/>
    `,
    bag: `
      <ellipse cx="400" cy="452" rx="235" ry="22" fill="#CBD5E1" opacity="0.6"/>
      <rect x="195" y="215" width="410" height="224" rx="44" fill="#0B192C"/>
      <rect x="215" y="232" width="370" height="190" rx="34" fill="#1E293B"/>
      <path d="M310 218 C310 142 490 142 490 218" fill="none" stroke="#92400E" stroke-width="18" stroke-linecap="round"/>
      <rect x="360" y="268" width="80" height="32" rx="6" fill="${accent}"/>
    `,
    lamp: `
      <ellipse cx="400" cy="468" rx="145" ry="18" fill="#CBD5E1" opacity="0.6"/>
      <rect x="310" y="438" width="180" height="20" rx="10" fill="#0B192C"/>
      <rect x="392" y="240" width="16" height="200" fill="url(#silverMetal)"/>
      <path d="M275 245 L525 245 L475 135 L325 135 Z" fill="url(#navyBody)"/>
      <ellipse cx="400" cy="248" rx="115" ry="12" fill="${accent}" opacity="0.35"/>
    `,
    chair: `
      <ellipse cx="400" cy="468" rx="185" ry="18" fill="#CBD5E1" opacity="0.55"/>
      <rect x="260" y="135" width="280" height="185" rx="28" fill="url(#navyBody)"/>
      <rect x="240" y="310" width="320" height="46" rx="16" fill="#1E293B"/>
      <rect x="382" y="356" width="36" height="72" fill="url(#silverMetal)"/>
      <rect x="275" y="428" width="250" height="22" rx="11" fill="#0B192C"/>
    `,
    purifier: `
      <ellipse cx="400" cy="472" rx="150" ry="20" fill="#CBD5E1" opacity="0.6"/>
      <rect x="290" y="128" width="220" height="332" rx="52" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="3"/>
      <rect x="315" y="250" width="170" height="175" rx="22" fill="#0B192C"/>
      <circle cx="400" cy="186" r="24" fill="#E2E8F0"/>
      <circle cx="400" cy="186" r="10" fill="${accent}"/>
    `,
    kettle: `
      <ellipse cx="400" cy="458" rx="170" ry="20" fill="#CBD5E1" opacity="0.6"/>
      <rect x="260" y="418" width="280" height="28" rx="10" fill="#0B192C"/>
      <path d="M295 418 L318 205 L465 205 L488 418 Z" fill="url(#navyBody)"/>
      <path d="M312 315 C245 315 225 245 200 218" fill="none" stroke="#0B192C" stroke-width="16" stroke-linecap="round"/>
      <path d="M472 238 C535 238 552 285 552 325 C552 365 520 385 485 385" fill="none" stroke="#1E293B" stroke-width="18" stroke-linecap="round"/>
    `,
    vacuum: `
      <ellipse cx="400" cy="390" rx="220" ry="78" fill="#CBD5E1" opacity="0.65"/>
      <ellipse cx="400" cy="325" rx="210" ry="94" fill="#0B192C"/>
      <ellipse cx="400" cy="306" rx="205" ry="86" fill="#1E293B"/>
      <circle cx="400" cy="294" r="14" fill="${accent}"/>
    `,
    blender: `
      <ellipse cx="400" cy="472" rx="145" ry="18" fill="#CBD5E1" opacity="0.6"/>
      <rect x="305" y="340" width="190" height="122" rx="18" fill="#0B192C"/>
      <circle cx="400" cy="402" r="26" fill="url(#silverMetal)"/>
      <path d="M318 340 L294 152 L506 152 L482 340 Z" fill="#E2E8F0" opacity="0.72" stroke="#94A3B8" stroke-width="3"/>
      <rect x="288" y="132" width="224" height="24" rx="8" fill="#1E293B"/>
    `,
    coffee: `
      <ellipse cx="400" cy="466" rx="165" ry="18" fill="#CBD5E1" opacity="0.6"/>
      <rect x="290" y="160" width="220" height="295" rx="24" fill="url(#navyBody)"/>
      <rect x="322" y="218" width="156" height="150" rx="12" fill="#F8FAFC"/>
      <circle cx="400" cy="293" r="38" fill="${accent}" opacity="0.85"/>
    `,
    skincare: `
      <ellipse cx="400" cy="468" rx="125" ry="16" fill="#CBD5E1" opacity="0.6"/>
      <rect x="326" y="205" width="148" height="252" rx="28" fill="url(#navyBody)"/>
      <rect x="364" y="140" width="72" height="65" rx="10" fill="url(#silverMetal)"/>
      <rect x="348" y="275" width="104" height="118" rx="8" fill="#F8FAFC"/>
      <rect x="368" y="310" width="64" height="8" rx="4" fill="${accent}"/>
    `,
    wellness: `
      <ellipse cx="400" cy="462" rx="145" ry="18" fill="#CBD5E1" opacity="0.6"/>
      <rect x="305" y="170" width="190" height="278" rx="30" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="4"/>
      <rect x="330" y="136" width="140" height="38" rx="10" fill="#0B192C"/>
      <path d="M400 250 V350 M350 300 H450" stroke="${accent}" stroke-width="18" stroke-linecap="round"/>
    `,
    bottle: `
      <ellipse cx="400" cy="472" rx="115" ry="18" fill="#CBD5E1" opacity="0.6"/>
      <rect x="328" y="175" width="144" height="285" rx="34" fill="url(#navyBody)"/>
      <rect x="348" y="142" width="104" height="42" rx="10" fill="url(#silverMetal)"/>
      <rect x="356" y="114" width="88" height="34" rx="10" fill="#0F172A"/>
      <rect x="345" y="265" width="110" height="5" fill="${accent}"/>
    `,
    jumprope: `
      <ellipse cx="400" cy="450" rx="190" ry="20" fill="#CBD5E1" opacity="0.55"/>
      <path d="M245 345 C245 145 555 145 555 345" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round"/>
      <rect x="218" y="305" width="44" height="132" rx="14" fill="#0B192C"/>
      <rect x="538" y="305" width="44" height="132" rx="14" fill="#0B192C"/>
    `,
    vest: `
      <ellipse cx="400" cy="468" rx="165" ry="20" fill="#CBD5E1" opacity="0.55"/>
      <path d="M300 132 L345 132 L365 198 L435 198 L455 132 L500 132 L535 268 L515 446 L285 446 L265 268 Z" fill="url(#navyBody)"/>
      <line x1="400" y1="200" x2="400" y2="446" stroke="${accent}" stroke-width="6"/>
    `,
    game: `
      <ellipse cx="400" cy="456" rx="220" ry="20" fill="#CBD5E1" opacity="0.6"/>
      <rect x="195" y="175" width="410" height="265" rx="24" fill="url(#navyBody)"/>
      <rect x="235" y="210" width="330" height="195" rx="14" fill="#1E293B"/>
      <circle cx="325" cy="308" r="44" fill="${accent}"/>
      <rect x="415" y="264" width="90" height="90" rx="16" fill="#F8FAFC" opacity="0.88"/>
    `,
    book: `
      <ellipse cx="400" cy="464" rx="175" ry="18" fill="#CBD5E1" opacity="0.6"/>
      <rect x="255" y="135" width="290" height="318" rx="14" fill="url(#navyBody)"/>
      <rect x="255" y="135" width="34" height="318" rx="6" fill="#060F1E"/>
      <rect x="322" y="195" width="180" height="16" rx="4" fill="#F8FAFC"/>
      <rect x="322" y="232" width="130" height="10" rx="4" fill="${accent}"/>
      <rect x="322" y="382" width="110" height="8" rx="4" fill="#94A3B8"/>
    `,
    automotive: `
      <ellipse cx="400" cy="458" rx="230" ry="20" fill="#CBD5E1" opacity="0.6"/>
      <rect x="195" y="195" width="410" height="235" rx="34" fill="url(#navyBody)"/>
      <circle cx="400" cy="312" r="76" fill="#060F1E" stroke="url(#silverMetal)" stroke-width="10"/>
      <circle cx="400" cy="312" r="28" fill="${accent}"/>
    `,
    pet: `
      <ellipse cx="400" cy="456" rx="210" ry="22" fill="#CBD5E1" opacity="0.6"/>
      <ellipse cx="400" cy="355" rx="205" ry="88" fill="url(#navyBody)"/>
      <ellipse cx="400" cy="340" rx="155" ry="58" fill="#E2E8F0"/>
      <circle cx="400" cy="240" r="24" fill="${accent}"/>
    `,
  };

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F8FAFC"/>
        <stop offset="100%" stop-color="#E2E8F0"/>
      </linearGradient>
      <linearGradient id="navyBody" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1E3A5F"/>
        <stop offset="55%" stop-color="#0B192C"/>
        <stop offset="100%" stop-color="#060F1E"/>
      </linearGradient>
      <linearGradient id="silverMetal" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F1F5F9"/>
        <stop offset="50%" stop-color="#CBD5E1"/>
        <stop offset="100%" stop-color="#94A3B8"/>
      </linearGradient>
      <linearGradient id="screenGlow" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${accent}"/>
        <stop offset="100%" stop-color="#0F172A"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#bgGrad)"/>
    <rect x="0" y="455" width="800" height="145" fill="#E2E8F0" opacity="0.45"/>
    ${artworkMap[kind]}
  </svg>`;

  return encodeSvg(svg);
}

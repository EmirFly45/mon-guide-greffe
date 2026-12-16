// Animations pédagogiques. Schémas volontairement simples, sans valeur diagnostique.
(() => {
  const R = '#b3261e', B = '#2b4f9e', N = '#14213d', G = '#e4e9f0', S = '#f3d9c6';
  const coeur = (x, y, l) => `<image href="medias/coeur.svg" x="${x}" y="${y}" width="${l}" height="${l}"/>`;
  const bat = (x, y, l) => `<g transform="translate(${x + l / 2} ${y + l / 2})"><g><animateTransform attributeName="transform" type="scale" values="1;1.06;1;1" keyTimes="0;.2;.45;1" dur="1.1s" repeatCount="indefinite"/>${coeur(-l / 2, -l / 2, l)}</g></g>`;
  const defense = a => `<g transform="rotate(${a})"><circle r="13" fill="#f1e9fa" stroke="#6b3fa0" stroke-width="4"/><circle r="5" fill="#6b3fa0"/>${[-35, 0, 35].map(k => `<g transform="rotate(${k})"><path d="M0 -13V-19M-4 -22L0 -19L4 -22" stroke="#6b3fa0" stroke-width="3.5" stroke-linecap="round" fill="none"/></g>`).join('')}</g>`;
  const legende = y => `<g transform="translate(112 ${y})"><g transform="scale(.6)">${defense(0)}</g><text x="18" y="5" fill="${N}" style="font-weight:400">= vos défenses</text></g>`;
  const t = (x, y, s, a = 'middle', c = N) => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}">${s}</text>`;
  const points = (id, n, d, c) => Array.from({ length: n }, (_, i) => `<circle r="5" fill="${c}" stroke="#fff" stroke-width="1.5"><animateMotion dur="${d}s" begin="${(-d * i / n).toFixed(2)}s" repeatCount="indefinite"><mpath href="#${id}"/></animateMotion></circle>`).join('');
  const buste = `<path d="M40 210C42 150 62 128 108 118L122 92H198L212 118C258 128 278 150 280 210Z" fill="${S}"/>`;

  // Visage de profil avec un masque souple sur le nez et la bouche, deux sangles et la prise du tuyau
  const visage = tr => `<g transform="${tr}"><path d="M28 112C30 96 22 84 16 66C8 34 26 8 54 8C74 8 85 20 86 36C86 43 90 49 95 58C97 62 92 64 89 64C91 68 90 71 89 73C91 77 89 80 87 82C87 91 79 93 68 91C63 94 62 100 63 112Z" fill="${S}" stroke="#9c6b50" stroke-width="1.500"/>
    <path d="M18 70C6 34 24 4 56 5C74 5 86 15 87 32C78 28 72 24 64 24C60 34 58 40 55 46L49 45C42 44 41 56 47 60C46 70 40 78 32 84C26 82 21 78 18 70Z" fill="#4a3a33"/><path d="M49 46C42 44 41 58 49 61C55 60 56 48 49 46Z" fill="#e9bfa6" stroke="#9c6b50" stroke-width="1.500"/>
    <path d="M73 40C76 37 81 37 84 39" fill="none" stroke="#4a3a33" stroke-width="2.500" stroke-linecap="round"/><path d="M75 46C78 44 82 44 84 46" fill="none" stroke="${N}" stroke-width="2"/><circle cx="80.500" cy="47.500" r="2.200" fill="${N}"/>
    <path d="M78 58C54 54 34 48 14 44M73 85C54 84 36 78 20 70" fill="none" stroke="${N}" stroke-width="4.500" stroke-linecap="round"/>
    <path d="M85 44C93 45 104 55 107 65C109 77 101 91 89 96C80 98 71 94 69 88C73 78 76 68 77 58C78 51 81 45 85 44Z" fill="#bcd8ee" stroke="${N}" stroke-width="2.200" stroke-linejoin="round"/>
    <path d="M85 44C81 45 78 51 77 58C76 68 73 78 69 88C70 92 73 94 76 95C80 84 83 72 84 62C85 54 87 48 89 46Z" fill="#6f9fc9" stroke="${N}" stroke-width="1.200"/><path d="M95 54C101 60 103 66 102 73" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(104 72) rotate(8)"><rect x="-4" y="-9" width="9" height="18" rx="3" fill="#3f5878" stroke="${N}" stroke-width="1.500"/><rect x="4" y="-7" width="10" height="14" rx="2" fill="#8ea6c2" stroke="${N}" stroke-width="1.500"/></g></g>`;

  window.ANIMATIONS = {
    ecg: ["Les électrodes captent l'activité électrique du cœur et la dessinent sous forme de courbe.", `
      <defs><linearGradient id="peau" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cf9b7d"/><stop offset=".5" stop-color="#f2d0b8"/><stop offset="1" stop-color="#cf9b7d"/></linearGradient><clipPath id="loupe"><circle cx="232" cy="212" r="76"/></clipPath></defs>
      <rect width="320" height="440" rx="10" fill="#eef3f9"/>
      <rect x="10" y="10" width="300" height="80" rx="8" fill="#0d2a1d"/><path d="M10 30H310M10 50H310M10 70H310M60 10V90M110 10V90M160 10V90M210 10V90M260 10V90" stroke="#2b5b45" stroke-width="1"/>
      <path d="M16 58H46l6-8 7 8h8l5 8 8-42 9 50 6-16h12l9-11 9 11h20l6-8 7 8h8l5 8 8-42 9 50 6-16h12l9-11 9 11h14l6-8 7 8h8l5 8 8-42 9 50 6-16h3" fill="none" stroke="#7dffb0" stroke-width="3" stroke-linejoin="round" pathLength="100" stroke-dasharray="100"><animate attributeName="stroke-dashoffset" values="100;0;0" keyTimes="0;.85;1" dur="5s" repeatCount="indefinite"/></path>
      <g transform="translate(78 106)"><ellipse cy="322" rx="46" ry="6" fill="#b8c6d6"/>
        <g fill="url(#peau)" stroke="#a8745a" stroke-width="1"><ellipse cy="24" rx="15.500" ry="21"/><path d="M0 46H8C9 55 14 58 24 60C36 62 42 68 43 80C44 96 46 108 47 120C50 138 53 152 54 166C56 176 57 184 54 190C52 195 48 193 47 187C46 180 46 174 46 168C43 152 39 138 37 124C35 112 33 100 32 92C32 106 29 120 27 130C26 140 30 150 32 162C34 185 32 205 29 226C30 245 28 268 24 300C24 308 28 314 30 320C30 325 18 325 16 320C15 312 15 306 15 300C13 275 13 255 13 230C10 205 5 185 2 170H0Z"/><path transform="scale(-1 1)" d="M0 46H8C9 55 14 58 24 60C36 62 42 68 43 80C44 96 46 108 47 120C50 138 53 152 54 166C56 176 57 184 54 190C52 195 48 193 47 187C46 180 46 174 46 168C43 152 39 138 37 124C35 112 33 100 32 92C32 106 29 120 27 130C26 140 30 150 32 162C34 185 32 205 29 226C30 245 28 268 24 300C24 308 28 314 30 320C30 325 18 325 16 320C15 312 15 306 15 300C13 275 13 255 13 230C10 205 5 185 2 170H0Z"/></g>
        <path d="M-9 45H9V60H-9ZM-3 60H3V166H-3Z" fill="#f0ccb3"/><path d="M-16 24C-18 4 -8 1 0 1S18 4 16 24C13 14 8 11 0 11S-13 14 -16 24Z" fill="#4a3a33"/>
        <path d="M-28.500 142H28.500C33 158 34 178 32.500 198H9C7 188 3 178 0 175C-3 178 -7 188 -9 198H-32.500C-34 178 -33 158 -28.500 142Z" fill="#5d7391" stroke="#3d5069"/>
        <path d="M-14 74C-8 77 -4 77 0 75C4 77 8 77 14 74M0 78V128" fill="none" stroke="#b98468" stroke-width="1" opacity=".7"/></g>
      <g fill="none" stroke="#5b6679" stroke-width="1.600"><path d="M28 272C20 340 60 392 190 388M128 272C150 330 160 376 190 380M58 398C80 428 150 420 190 396M98 398C120 412 160 408 190 392M88 200C120 226 120 368 190 376"/></g>
      ${[[28, 270, '#d2232a'], [128, 270, '#f0b400'], [58, 398, '#1d1d1d'], [98, 398, '#1e8a4c']].map(([x, y, c]) => `<rect x="${x - 7}" y="${y - 4.5}" width="14" height="9" rx="3" fill="#fff" stroke="${N}" stroke-width="1.500"/><circle cx="${x}" cy="${y}" r="3" fill="${c}"/>`).join('')}
      ${[[73, 198], [83, 198], [88, 203], [94, 207], [101, 206], [107, 203]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff" stroke="${N}" stroke-width="1.500"/>`).join('')}
      <path d="M84 178L190 148M84 222L190 276" stroke="${N}" stroke-width="1.200" stroke-dasharray="4 3"/>
      <circle cx="232" cy="212" r="76" fill="#fff"/><g clip-path="url(#loupe)"><path d="M150 152C176 146 200 140 214 128V110H250V128C264 140 288 146 314 152V300H150Z" fill="url(#peau)"/><path d="M196 152C212 160 224 160 232 154C240 160 252 160 268 152" fill="none" stroke="#b98468" stroke-width="2"/>${bat(202, 170, 66)}
        <g fill="none" stroke="#5b6679" stroke-width="2"><path d="M218 196C214 240 216 270 224 300M244 196C238 240 232 270 230 300M256 212C250 250 240 276 236 300M268 226C260 256 248 280 242 300M284 224C276 256 256 284 248 300M299 218C294 256 266 286 254 300"/></g>
        ${[[218, 194], [244, 194], [256, 210], [268, 224], [284, 222], [299, 216]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.500" fill="#fff" stroke="${N}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="3" fill="#8a97a8"/>`).join('')}</g>
      <circle cx="232" cy="212" r="76" fill="none" stroke="${N}" stroke-width="3"/>
      <path d="M268 368C306 358 314 330 314 290V90" fill="none" stroke="${N}" stroke-width="4"/><rect x="188" y="366" width="92" height="38" rx="7" fill="${N}"/><circle cx="202" cy="385" r="5" fill="#7dffb0"><animate attributeName="opacity" values="1;.3;1" dur="1.100s" repeatCount="indefinite"/></circle><text x="244" y="390" text-anchor="middle" fill="#fff">Appareil</text>
      <g font-weight="700">${t(232, 312, 'Les électrodes')}${t(232, 330, 'sont collées')}</g>`, '0 0 320 440'],
    soins: ["Dans votre chambre, les soignants portent une blouse jaune, un masque et des gants. Vos proches vous voient à travers la vitre.", `
      <rect width="320" height="226" rx="10" fill="#e9f1f8"/><rect y="190" width="320" height="36" fill="#cdd8e4"/>
      <rect x="10" y="14" width="84" height="46" rx="6" fill="#0d2a1d"/><path d="M14 40h18l4-5 4 5h5l5-18 6 28 5-14h8l5-6 5 10h9" fill="none" stroke="#7dffb0" stroke-width="2.500" pathLength="100" stroke-dasharray="100"><animate attributeName="stroke-dashoffset" values="100;0;0" keyTimes="0;.8;1" dur="3s" repeatCount="indefinite"/></path>
      <path d="M104 20V188M96 24H112" stroke="#7a8699" stroke-width="4"/><rect x="92" y="26" width="16" height="26" rx="5" fill="#b6d8f2" stroke="#7a8699"/><path d="M100 52C100 96 84 110 76 138" fill="none" stroke="#7a8699" stroke-width="2"/><circle r="3" fill="${B}"><animateMotion path="M100 52C100 96 84 110 76 138" dur="2.400s" repeatCount="indefinite"/></circle>
      <path d="M14 112V196M14 168H134M134 150V196" stroke="#7a8699" stroke-width="6" stroke-linecap="round"/><rect x="16" y="124" width="36" height="20" rx="8" fill="#fff" stroke="#9aa6b8"/>
      <circle cx="46" cy="122" r="13" fill="${S}"/><path d="M42 124q4 3 8 0" stroke="${N}" stroke-width="1.800" fill="none"/><circle cx="42" cy="119" r="1.500"/><circle cx="50" cy="119" r="1.500"/>
      <path d="M20 164V148C40 134 64 136 130 152V164Z" fill="#7fb3a1"><animate attributeName="d" values="M20 164V148C40 134 64 136 130 152V164Z;M20 164V148C40 129 64 131 130 152V164Z;M20 164V148C40 134 64 136 130 152V164Z" dur="3.200s" repeatCount="indefinite"/></path>
      <g><animateTransform attributeName="transform" type="translate" values="0 0;-5 0;0 0" dur="4s" repeatCount="indefinite"/><circle cx="170" cy="68" r="17" fill="${S}"/><path d="M153 64a17 17 0 0 1 34 0z" fill="#5b6f95"/><path d="M155 70h30v8c0 8-30 8-30 0z" fill="#fff" stroke="${N}" stroke-width="1.500"/><circle cx="163" cy="67" r="1.700"/><circle cx="177" cy="67" r="1.700"/>
      <path d="M150 92H190L200 190H140Z" fill="#ffd83d" stroke="#a87b00" stroke-width="2"/><path d="M152 98L134 134M188 98L198 136" stroke="#ffd83d" stroke-width="13" stroke-linecap="round"/><circle cx="132" cy="138" r="8" fill="#5c8fd6" stroke="${N}"/><circle cx="199" cy="141" r="8" fill="#5c8fd6" stroke="${N}"/></g>
      <rect x="216" y="22" width="96" height="136" fill="#fdf6e6"/>
      <g><circle cx="244" cy="82" r="14" fill="#c99671"/><path d="M230 79a14 14 0 0 1 28 0z" fill="#3a2a20"/><path d="M222 158C222 112 266 112 266 158Z" fill="#6b3fa0"/><path d="M240 87q4 3 8 0" stroke="${N}" stroke-width="1.800" fill="none"/></g>
      <g><circle cx="286" cy="98" r="12" fill="${S}"/><path d="M274 96a12 12 0 0 1 24 0z" fill="#8a5a2b"/><path d="M268 158C268 122 306 122 306 158Z" fill="#2f7d63"/><path d="M282 103q4 3 8 0" stroke="${N}" stroke-width="1.800" fill="none"/><path d="M272 132L262 108" stroke="#2f7d63" stroke-width="8" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="-14 272 132;14 272 132;-14 272 132" dur="1.200s" repeatCount="indefinite"/></path></g>
      <rect x="216" y="22" width="96" height="136" fill="#9fd0f2" opacity=".28"/><path d="M228 66L262 30M240 84L286 34" stroke="#fff" stroke-width="5" opacity=".8"/><rect x="216" y="22" width="96" height="136" fill="none" stroke="${N}" stroke-width="5"/>
      <g font-weight="700">${t(52, 214, 'Vous')}${t(170, 214, 'Soignant')}${t(264, 180, 'Vos proches')}</g>`, '0 0 320 226'],
    effort: ["Vous pédalez pendant que le masque mesure l'oxygène utilisé par votre corps.", `
      <rect width="320" height="262" rx="10" fill="#f3f7fb"/><ellipse cx="172" cy="238" rx="96" ry="7" fill="#d3deea"/>
      <g transform="translate(0 38)"><g fill="none" stroke="${N}" stroke-width="5" stroke-linecap="round"><path d="M96 196H240M150 196V96M134 94H168M212 196L204 74L190 70M150 150H208"/></g>
      <g><animateTransform attributeName="transform" type="rotate" from="0 178 150" to="360 178 150" dur="1.8s" repeatCount="indefinite"/><circle cx="178" cy="150" r="21" fill="${G}" stroke="${B}" stroke-width="5"/><path d="M178 122V178" stroke="${R}" stroke-width="6" stroke-linecap="round"/></g>
      <path d="M150 88L166 46" stroke="#3b6b57" stroke-width="24" stroke-linecap="round"/><path d="M168 52L200 74" stroke="${S}" stroke-width="10" stroke-linecap="round"/>
      <path stroke="#3b6b57" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M152 92L192 112L178 124"><animate attributeName="d" values="M152 92L192 112L178 124;M152 92L198 124L200 150;M152 92L192 134L178 176;M152 92L180 124L156 150;M152 92L192 112L178 124" dur="1.8s" repeatCount="indefinite"/></path>
      <path d="M201 21C236 16 240 44 262 44" fill="none" stroke="#fff" stroke-width="9"/><path d="M201 21C236 16 240 44 262 44" fill="none" stroke="#6f86a3" stroke-width="6"/><path d="M201 21C236 16 240 44 262 44" fill="none" stroke="#dfe8f2" stroke-width="4" stroke-dasharray="2 3"/>
      ${visage('translate(151 -10) scale(.42)')}
      <rect x="250" y="26" width="62" height="46" rx="6" fill="${N}"/><text x="281" y="56" text-anchor="middle" fill="#fff">O₂<animate attributeName="opacity" values="1;.35;1" dur="1.8s" repeatCount="indefinite"/></text></g>
      <path d="M124 40L160 24M118 108L158 54" stroke="${N}" stroke-width="1.200" stroke-dasharray="4 3"/>
      <clipPath id="loupe"><circle cx="74" cy="76" r="66"/></clipPath><circle cx="74" cy="76" r="66" fill="#fff"/><g clip-path="url(#loupe)"><path d="M119 98C130 100 140 104 154 112" fill="none" stroke="#6f86a3" stroke-width="15"/><path d="M119 98C130 100 140 104 154 112" fill="none" stroke="#dfe8f2" stroke-width="11" stroke-dasharray="3 4"/>${visage('translate(2 20) scale(1.080)')}</g><circle cx="74" cy="76" r="66" fill="none" stroke="${N}" stroke-width="3"/>
      <g font-weight="700">${t(74, 162, 'Le masque couvre')}${t(74, 180, 'le nez et la bouche')}${t(281, 130, 'Mesure')}</g>`, '0 0 320 262'],
    immuno: ["Vos défenses prennent le nouveau cœur pour un intrus. Le traitement les freine, comme un bouclier.", `
      <circle cx="160" cy="106" r="86" fill="#e9f3ff" stroke="${B}" stroke-width="6"><animate attributeName="stroke-width" values="5;10;5" dur="2.4s" repeatCount="indefinite"/></circle>
      ${bat(104, 48, 112)}
      ${[[30, 50, 113], [26, 150, 72], [290, 46, 245], [296, 154, -71]].map(([x, y, a], i) => `<g><animateTransform attributeName="transform" type="translate" values="0 0;${x < 160 ? 28 : -28} ${y < 100 ? 10 : -10};0 0" dur="2.4s" begin="${i * .3}s" repeatCount="indefinite"/><g transform="translate(${x} ${y})">${defense(a)}</g></g>`).join('')}
      ${t(160, 220, 'Défenses freinées, cœur protégé')}${legende(246)}`, '0 0 320 262'],
    oubli: ["Si le traitement est oublié, pris de façon irrégulière ou mal dosé, le bouclier s'ouvre : vos défenses peuvent atteindre le nouveau cœur.", `
      <circle cx="160" cy="106" r="86" fill="#e9f3ff" stroke="${B}" stroke-width="7"><animate attributeName="stroke-dasharray" values="540 0;540 0;24 66;24 66;540 0" keyTimes="0;.2;.36;.96;1" dur="10s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;.55;.55;1" keyTimes="0;.24;.4;.96;1" dur="10s" repeatCount="indefinite"/><animate attributeName="stroke" values="${B};${B};#9db0d6;#9db0d6;${B}" keyTimes="0;.24;.4;.96;1" dur="10s" repeatCount="indefinite"/></circle>
      ${bat(104, 48, 112)}
      <circle cx="160" cy="110" r="44" fill="#8a7a96" opacity="0"><animate attributeName="opacity" values="0;0;.3;.3;0" keyTimes="0;.66;.8;.96;1" dur="10s" repeatCount="indefinite"/></circle>
      ${[[30, 50, 86, 38, -9, -4, 113], [26, 150, 88, -30, -10, 3, 72], [290, 46, -86, 41, 9, -4, 245], [296, 154, -91, -33, 9, 3, -71]].map(([x, y, dx, dy, rx, ry, a]) => `<g><animateTransform attributeName="transform" type="translate" values="0 0;${rx} ${ry};0 0;${dx} ${dy};${dx} ${dy};0 0" keyTimes="0;.12;.3;.66;.96;1" dur="10s" repeatCount="indefinite"/><g transform="translate(${x} ${y})">${defense(a)}</g></g>`).join('')}
      <g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.7;.76;.96;1" dur="10s" repeatCount="indefinite"/><path d="M232 26L254 64H210Z" fill="#fff3cd" stroke="${R}" stroke-width="4" stroke-linejoin="round"/><path d="M232 38V52M232 57V59" stroke="${R}" stroke-width="4" stroke-linecap="round"/></g>
      ${[['Traitement bien pris : bouclier fermé', 0, .3], ['Oubli ou mauvais dosage : il s\'ouvre', .3, .66], ['Les défenses atteignent le cœur', .66, 1]].map(([s, a, b]) => `<g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${a};${a + .02};${b - .02};${b};1" dur="10s" repeatCount="indefinite"/>${t(160, 222, s)}</g>`).join('')}${legende(246)}`, '0 0 320 262'],
    heures: ["Des heures fixes gardent une quantité stable de médicament dans le sang. Schéma simplifié.", `
      <rect x="20" y="62" width="284" height="62" fill="#d5ecdf"/>${t(162, 52, 'Zone souhaitée')}
      <path d="M20 14V190H304" fill="none" stroke="${N}" stroke-width="3"/>
      <path d="M20 116C34 68 44 66 56 72C78 84 92 102 112 116C126 68 136 66 148 72C170 84 184 102 204 116C218 68 228 66 240 72C262 84 276 102 296 116" fill="none" stroke="${B}" stroke-width="5" pathLength="100" stroke-dasharray="100"><animate attributeName="stroke-dashoffset" values="100;0;0" keyTimes="0;.8;1" dur="7s" repeatCount="indefinite"/></path>
      ${[20, 112, 204].map(x => `<g transform="translate(${x + 4} 170)"><rect x="-13" y="-7" width="26" height="14" rx="7" fill="${R}"/><path d="M0 -7H6a7 7 0 0 1 0 14H0z" fill="#fff" stroke="${R}"/></g>`).join('')}
      ${t(24, 212, 'Prise', 'start')}${t(116, 212, 'Prise')}${t(208, 212, 'Prise')}`],
    lvad: ["Suivez les points rouges : le sang quitte le cœur, traverse la pompe et rejoint l'aorte. Les numéros correspondent aux photos.", `
      <path d="M24 340C22 220 34 128 60 104L118 84L124 50H196L202 84L260 104C286 128 298 220 296 340Z" fill="${S}"/><circle cx="160" cy="34" r="32" fill="${S}"/>
      ${bat(82, 76, 140)}
      <path id="sort" d="M186 208C236 214 248 170 232 132C220 104 180 84 152 102" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round"/><path d="M186 208C236 214 248 170 232 132C220 104 180 84 152 102" fill="none" stroke="#9fb0c6" stroke-width="13" stroke-linecap="round"/>
      <g transform="translate(176 206)"><circle r="20" fill="#dfe5ec" stroke="${N}" stroke-width="4"/><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1.2s" repeatCount="indefinite"/><path d="M0-12V12M-12 0H12" stroke="${N}" stroke-width="5" stroke-linecap="round"/></g></g>
      ${points('sort', 6, 2.6, R)}
      <path d="M170 226C164 262 140 262 128 286" fill="none" stroke="${N}" stroke-width="4"/>
      <rect x="96" y="284" width="62" height="38" rx="7" fill="${N}"/><circle cx="110" cy="298" r="5" fill="#7dffb0"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></circle>
      <path d="M96 304H62M158 304H194" stroke="${N}" stroke-width="4"/>
      <rect x="32" y="288" width="32" height="46" rx="6" fill="#3b6b57"/><rect x="192" y="288" width="32" height="46" rx="6" fill="#3b6b57"/>
      <g stroke="${N}" stroke-width="1.5"><path d="M196 208L262 232M140 112L60 136"/></g>
      <g font-weight="700">${t(266, 250, '1. Pompe')}${t(52, 152, 'Aorte')}${t(262, 316, '3. Batteries')}${t(127, 344, '2. Contrôleur')}</g>`, '0 0 320 358']
  };
})();

/* Examens en étapes. Dessin du cœur et trajets repris de l'application des cours d'éducation thérapeutique (« Examens animés »). */
(() => {
  const N = '#14213d', B = '#4a6fae', BL = '#dbe5f5', R = '#b52b38', RL = '#f7d6d9', T = '#d9480f', C = '#c9d3df';
  let n = 0;
  const txt = (x, y, s, a = 'middle', c = N) => `<text x="${x}" y="${y}" text-anchor="${a}" style="font-size:15px;font-weight:700;fill:${c};paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round">${s}</text>`;
  const trace = (d, o = {}) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${(o.l || 4) + 3}" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100 200" stroke-dashoffset="100"><animate attributeName="stroke-dashoffset" from="100" to="0" begin="${o.b || .4}s" dur="${o.d || 2.6}s" fill="freeze" calcMode="spline" keySplines=".4 0 .3 1" keyTimes="0;1"/></path><path d="${d}" fill="none" stroke="${o.c || T}" stroke-width="${o.l || 4}" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100 200" stroke-dashoffset="100"><animate attributeName="stroke-dashoffset" from="100" to="0" begin="${o.b || .4}s" dur="${o.d || 2.6}s" fill="freeze" calcMode="spline" keySplines=".4 0 .3 1" keyTimes="0;1"/></path>`;
  const pointe = (x, y, b = 3) => `<circle cx="${x}" cy="${y}" r="0" fill="${T}" stroke="#fff" stroke-width="2"><animate attributeName="r" from="0" to="7" begin="${b}s" dur=".4s" fill="freeze"/></circle>`;
  const coeur = (reperes = '') => { const g = 'muscle' + ++n; return `<defs><radialGradient id="${g}" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#eeb4b2"/><stop offset=".7" stop-color="#d98a8a"/><stop offset="1" stop-color="#b9605f"/></radialGradient></defs>
    <g fill="none" stroke-linecap="round"><path d="M236 114C226 100 160 94 84 106M246 114C268 104 318 102 352 112" stroke="${B}" stroke-width="14" opacity=".45"/><path d="M262 46C296 48 304 80 300 128" stroke="${R}" stroke-width="20" opacity=".45"/></g>
    <path d="M112 132C84 150 84 200 100 224C122 238 150 238 166 252C176 282 222 306 262 314C282 322 300 326 316 320C362 302 376 244 362 192C348 142 300 118 252 124C212 112 152 112 112 132Z" fill="url(#${g})" stroke="#a8575a" stroke-width="2"/>
    <g stroke-width="1.500"><path d="M109 152C108 134 148 128 166 140C180 152 182 196 170 212C150 228 112 220 106 194ZM180 218C198 207 220 205 232 210C236 240 246 274 262 302C230 300 196 286 178 262C168 246 170 226 180 218Z" fill="${BL}" stroke="${B}"/><path d="M252 142C278 128 320 138 324 158C322 176 290 180 264 176C248 170 242 152 252 142ZM254 190C288 176 338 190 346 230C350 264 330 296 300 312C276 290 256 240 254 190Z" fill="${RL}" stroke="${R}"/></g>
    <path d="M168 212l12 8M172 206l10 4M276 176l3 10M300 176l-3 10" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>
    <g fill="none" stroke-width="22"><path d="M116 -8V140" stroke="${B}" stroke-linecap="round"/><path d="M122 214C124 252 122 292 120 338" stroke="${B}"/><path d="M206 178C198 140 186 92 196 64C208 34 250 30 266 46" stroke="${R}" stroke-linecap="round"/><path d="M230 210C232 176 234 146 242 118" stroke="${B}" stroke-linecap="round"/><path d="M206 50L198 4M226 40L222 4M246 38L250 4" stroke="${R}" stroke-width="7" stroke-linecap="round"/></g>${reperes}`; };
  const corps = d => `<rect width="400" height="330" fill="#f3f7fb"/><ellipse cx="200" cy="38" rx="21" ry="27" fill="${C}"/><path d="M189 58V76C186 88 160 90 142 97C124 104 118 122 116 146L104 232C102 248 117 250 120 236L136 160L142 148C146 180 148 200 142 236C136 262 136 300 138 330H194L200 270L206 330H262C264 300 264 262 258 236C252 200 254 180 258 148L264 160L280 236C283 250 298 248 296 232L284 146C282 122 276 104 258 97C240 90 214 88 211 76V58Z" fill="${C}"/><image href="medias/coeur.svg" x="178" y="106" width="50" height="50"/>${d}`;
  const entree = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="${T}" stroke="#fff" stroke-width="2"/><circle cx="${x}" cy="${y}" r="8" fill="none" stroke="${T}" stroke-width="2"><animate attributeName="r" values="8;18" dur="1.800s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="1.800s" repeatCount="indefinite"/></circle>`;
  const aussi = (x, y, d) => `<path d="${d}" fill="none" stroke="${B}" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="${B}" stroke-width="3"/>`;
  const fil = d => `<path d="${d}" stroke="${N}" stroke-width="1.500" fill="none"/>`;
  const pansement = (x, y) => `<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="1.500s" dur=".8s" fill="freeze"/><rect x="${x - 15}" y="${y - 10}" width="30" height="20" rx="5" fill="#fff" stroke="${N}" stroke-width="2"/><rect x="${x - 6}" y="${y - 5}" width="12" height="10" rx="2" fill="#dbe5f5"/></g>`;
  const COU = 'M190 80C189 94 190 106 194 124', AINE_V = 'M172 258C177 238 194 226 195 204V148', AINE_A = 'M170 260C176 240 204 228 206 204V122C206 108 194 108 196 124';
  const VEINE = 'M116 -8V140Q116 165 132 172Q160 200 178 225Q192 240 206 246';
  const AORTE = 'M300 128C304 80 296 47 262 46C230 34 205 40 196 66C187 104 194 146 212 172';
  const IVA = 'M212 172L238 168C240 205 244 235 252 262C258 284 270 302 284 314', CIRC = 'M238 168C280 154 330 172 356 214';
  const artere = (d, l = 8) => `<path d="${d}" fill="none" stroke="#b97f2e" stroke-width="${l + 2.5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fbeecb" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const arteres = artere(IVA) + artere(CIRC, 6);
  const produit = (d, b, l = 5) => trace(d, { c: '#2f3a52', l, b, d: 1.6 }).replace(/<path[^>]*stroke="#fff".*?<\/path>/, '');
  const monte = `<path d="M300 330V128" fill="none" stroke="${T}" stroke-width="4" stroke-dasharray="3 6" opacity=".75"/>`;

  const M = 'acier';
  window.FILMS = {
    biopsie: [
      ["Le médecin endort la peau. Il passe le plus souvent par une veine du cou, parfois par une veine du pli de l'aine.",
        corps(`${aussi(172, 258, AINE_V)}${trace(COU)}${entree(190, 80)}${fil('M182 78L112 62')}${txt(8, 50, 'Cou : la voie', 'start')}${txt(8, 68, 'la plus utilisée', 'start')}${fil('M180 258L272 284')}${txt(276, 284, "Pli de l'aine :", 'start')}${txt(276, 302, 'aussi possible', 'start')}${txt(236, 136, 'Cœur', 'start')}`)],
      ["Un tube très fin descend dans la veine jusqu'au côté droit du cœur. Le médecin le suit en direct sur un écran de radiographie.",
        coeur() + trace(VEINE, { d: 3.5 }) + pointe(206, 246, 3.9) + txt(136, 28, 'Veine', 'start') + txt(8, 182, 'Côté droit', 'start') + txt(8, 200, 'du cœur', 'start')],
      ["Une pince minuscule prélève quelques fragments du muscle, d'environ un millimètre. Cela n'abîme pas votre cœur.",
        coeur(`<defs><linearGradient id="${M}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7fa"/><stop offset=".5" stop-color="#b4c1cf"/><stop offset="1" stop-color="#8293a7"/></linearGradient></defs>
          <clipPath id="sortie"><path d="M204 232L300 205V310H198L202 250Z"/></clipPath><g clip-path="url(#sortie)"><g><animateTransform attributeName="transform" type="translate" values="-34 -8;-7 -1.5;-7 -1.5;-34 -8;-34 -8" keyTimes="0;.3;.6;.85;1" dur="6s" repeatCount="indefinite"/><g transform="translate(236 251.500) rotate(12)"><rect x="-44" y="-2.600" width="38" height="5.200" fill="url(#${M})" stroke="${N}" stroke-width=".8"/><path d="M-40 -2.600v5.200M-36 -2.600v5.200M-32 -2.600v5.200M-28 -2.600v5.200M-24 -2.600v5.200M-20 -2.600v5.200M-16 -2.600v5.200M-12 -2.600v5.200" stroke="#6d7f95" stroke-width=".7"/><g><animateTransform attributeName="transform" type="rotate" values="0;-17;-17;0;0" keyTimes="0;.2;.38;.48;1" dur="6s" repeatCount="indefinite"/><path d="M0 .2C-1 -3.200 3 -5.400 9.500 -5.400C15 -5.400 18 -3 18 -.1C13 .5 5 .6 0 .2Z" fill="url(#${M})" stroke="${N}" stroke-width=".8" stroke-linejoin="round"/><path d="M4.500 -.7C7 -2.800 13 -2.800 15.500 -.8Z" fill="#6d7f95"/><path d="M4 -3.700C7 -4.700 11 -4.700 14 -3.200" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round"/></g><g><animateTransform attributeName="transform" type="rotate" values="0;17;17;0;0" keyTimes="0;.2;.38;.48;1" dur="6s" repeatCount="indefinite"/><g transform="scale(1 -1)"><path d="M0 .2C-1 -3.200 3 -5.400 9.500 -5.400C15 -5.400 18 -3 18 -.1C13 .5 5 .6 0 .2Z" fill="url(#${M})" stroke="${N}" stroke-width=".8" stroke-linejoin="round"/><path d="M4.500 -.7C7 -2.800 13 -2.800 15.500 -.8Z" fill="#6d7f95"/><path d="M4 -3.700C7 -4.700 11 -4.700 14 -3.200" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round"/></g></g><rect x="-8" y="-3.800" width="11" height="7.600" rx="2.600" fill="url(#${M})" stroke="${N}" stroke-width=".9"/><circle r="1.500" fill="#fff" stroke="${N}" stroke-width=".8"/></g>
          <circle cx="247.500" cy="254" r="2.500" fill="${R}" stroke="#fff" stroke-width=".8" opacity="0"><animate attributeName="opacity" values="0;0;1;1" keyTimes="0;.47;.48;1" dur="6s" repeatCount="indefinite"/></circle></g></g>
          <path d="M116 100V140Q116 165 132 172Q160 200 178 225Q192 240 204 245" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M116 100V140Q116 165 132 172Q160 200 178 225Q192 240 204 245" fill="none" stroke="${T}" stroke-width="8" stroke-linecap="round"/><ellipse cx="204.500" cy="245.200" rx="2" ry="4.200" transform="rotate(22 204.500 245.200)" fill="#8f2f06"/>
          <g style="font-weight:700"><text x="196" y="280" style="font-size:7.500px;paint-order:stroke;stroke:#fff;stroke-width:2px">Pince</text><text x="266" y="226" style="font-size:7.500px;paint-order:stroke;stroke:#fff;stroke-width:2px">Muscle</text><path d="M210 273L224 251M270 229L252 240" stroke="${N}" stroke-width=".8"/></g>`), '140 184 160 112'],
      ["Le tube est retiré. Le médecin appuie quelques minutes sur le point de ponction, puis vous avez un petit pansement.",
        corps(`${pansement(190, 80)}${fil('M172 78L112 62')}${txt(8, 50, 'Petit', 'start')}${txt(8, 68, 'pansement', 'start')}`)]
    ],
    corono: [
      ["Le médecin endort la peau, puis place un petit tube dans une artère du pli de l'aine. Chez les personnes greffées, c'est toujours la voie choisie en premier.",
        corps(`${trace(AINE_A)}${entree(170, 260)}${fil('M180 262L272 284')}${txt(276, 290, "Pli de l'aine", 'start')}${txt(236, 136, 'Cœur', 'start')}`)],
      ["Un tube très fin, le cathéter, remonte dans l'aorte jusqu'au départ des artères du cœur.",
        coeur(arteres) + monte + trace(AORTE, { d: 3 }) + pointe(212, 172, 3.4) + txt(150, 60, 'Aorte', 'middle') + txt(392, 300, 'Artères', 'end') + txt(392, 318, 'du cœur', 'end')],
      ["Le médecin injecte le produit de contraste. Il remplit les artères du cœur et les rend visibles à la radiographie.",
        coeur(arteres) + monte + `<path d="${AORTE}" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>` + produit(IVA, .6) + produit(CIRC, 1.3, 4) + txt(10, 296, 'Produit', 'start') + txt(10, 314, 'de contraste', 'start') + fil('M112 306C190 322 240 312 276 300')]
    ],
    catheter: [
      ["Le médecin endort la peau. Il passe le plus souvent par une veine du cou, parfois par une veine du pli de l'aine.",
        corps(`${aussi(172, 258, AINE_V)}${trace(COU)}${entree(190, 80)}${fil('M182 78L112 62')}${txt(8, 50, 'Cou : la voie', 'start')}${txt(8, 68, 'la plus utilisée', 'start')}${fil('M180 258L272 284')}${txt(276, 284, "Pli de l'aine :", 'start')}${txt(276, 302, 'aussi possible', 'start')}${txt(236, 136, 'Cœur', 'start')}`)],
      ["Une sonde très fine traverse le côté droit du cœur et mesure les pressions dans le cœur et vers les poumons.",
        coeur() + trace(VEINE + 'Q232 250 232 212L238 140Q250 112 332 108', { d: 4.5 }) + pointe(332, 108, 4.9) + txt(136, 28, 'Veine', 'start') + txt(392, 92, 'vers le poumon', 'end')]
    ]
  };
})();

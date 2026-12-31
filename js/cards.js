/* Artwork for the hero wheel. All drawn for this site except the two photos of Rohit. */
(function () {
  const K = '#111', G = '#dadada', R = '#d94a38', C = '#ece4d3', W = '#f3f3f1';
  const svg = (bg, body) => `<svg viewBox="0 0 320 454" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="454" fill="${bg}"/>${body}</svg>`;
  const T = (x, y, s, t, f = K, extra = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" ${extra}>${t}</text>`;
  const range = n => [...Array(n).keys()];
  const mark = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="13"><path d="M-54 -3A48 48 0 0 1 42 -3"/><path d="M-42 3A48 48 0 0 0 54 3"/><path d="M-15 -23L25 0L-15 23Z" fill="${c}" stroke="none"/></g>`;

  window.WHEEL_CARDS = [
    { label: 'ME', href: '#about', name: 'Rohit shoots + edits: about him',
      html: `<img src="images/rohit-portrait.jpg" alt="" width="720" height="1024">${`<span class="tag">ROHIT <br>SHOOTS <br>+ EDITS</span>`}` },
    { label: 'WIDE', href: '#work', name: '16:9 wide frame: selected edits',
      html: svg(W, `<g stroke="${K}" stroke-opacity=".18">${range(9).map(i => `<path d="M${i * 40} 0V454M0 ${i * 56.75}H320"/>`).join('')}</g><rect x="-60" y="150" width="440" height="247.5" fill="${K}"/><circle cx="160" cy="274" r="80" fill="${R}"/>${T(18, 124, 100, '16:9', K, 'textLength="284" lengthAdjust="spacingAndGlyphs"')} ${T(20, 430, 13, 'WIDE FRAME')}<path d="M137 236L203 274L137 312Z" fill="${W}"/>`) },
    { label: 'SHOOT', href: '#shoot', name: 'Behind the camera',
      html: `<img src="images/shoot-card.jpg" alt="" width="640" height="908"><svg class="finder" viewBox="0 0 320 454" aria-hidden="true"><path d="M58 150V112H96M224 112H262V150M262 304V342H224M96 342H58V304M160 211V243M144 227H176" fill="none" stroke="#fff" stroke-width="5"/></svg>` },
    { label: 'REEL', href: '#reel', name: 'Showreel',
      html: svg(K, `<path d="M160 227L160 -90A317 317 0 0 1 434 386Z" fill="#2b2b2b"/><g fill="none" stroke="${W}" stroke-width="3"><path d="M0 227H320M160 0V454" stroke-width="1.5"/><circle cx="160" cy="227" r="132"/><circle cx="160" cy="227" r="112"/></g><text x="160" y="299" font-size="200" text-anchor="middle" fill="${W}">3</text>`) },
    { label: 'CUT', href: '#process', name: 'Start to finish',
      html: svg(W, `${[[0, 96, 120], [128, 96, 210], [0, 150, 58], [66, 150, 146], [220, 150, 120], [40, 204, 90], [138, 204, 60], [206, 204, 130], [0, 258, 190], [198, 258, 70], [0, 312, 104], [112, 312, 220]].map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="46" rx="5" fill="${[K, '#bdbdbb', K, R, '#bdbdbb', '#bdbdbb', K, '#bdbdbb', K, R, '#bdbdbb', K][i]}"/>`).join('')}<path d="M212 62V392" stroke="${K}" stroke-width="3"/><path d="M198 46H226V64L212 78L198 64Z" fill="${K}"/>${T(20, 58, 30, 'CUT')}${T(20, 428, 13, 'ON THE BEAT')}`) },
    { label: 'TALL', href: '#shorts', name: 'Shorts',
      html: svg(K, `<g fill="none" stroke="${W}">${range(8).map(i => `<rect x="${92 - i * 20}" y="${106 - i * 35.5}" width="${136 + i * 40}" height="${242 + i * 71}" rx="${12 + i * 3}" stroke-opacity="${(1 - i * .11).toFixed(2)}" stroke-width="2"/>`).join('')}</g><rect x="92" y="106" width="136" height="242" rx="12" fill="${R}"/><text x="160" y="246" font-size="52" text-anchor="middle" fill="${K}">9:16</text>`) },
    { label: 'HELLO', href: '#contact', name: 'Contact',
      html: svg(R, `<text transform="translate(262 436) rotate(-90)" font-size="246" fill="${K}" textLength="418" lengthAdjust="spacingAndGlyphs">HI</text>`) },
    { label: 'EASE', href: '#tools', name: 'Tools',
      html: svg(W, `<g stroke="${K}" stroke-opacity=".16">${range(8).map(i => `<path d="M${40 + i * 34.3} 96V366M40 ${96 + i * 38.6}H280"/>`).join('')}</g><path d="M40 366C190 366 130 96 280 96" fill="none" stroke="${K}" stroke-width="9"/><path d="M40 366H190M280 96H130" stroke="${R}" stroke-width="3"/><g fill="${R}"><circle cx="190" cy="366" r="9"/><circle cx="130" cy="96" r="9"/></g><g fill="${K}"><path d="M40 348L58 366L40 384L22 366Z"/><path d="M280 78L298 96L280 114L262 96Z"/></g>${T(20, 58, 30, 'EASE')}${T(20, 428, 13, 'IN AND OUT')}`) },
    { label: 'TYPE', href: '#process', name: 'Start to finish: titles',
      html: svg(K, range(8).map(i => `<text x="${-30 - (i % 3) * 46}" y="${54 + i * 58}" font-size="60" ${i === 3 ? `fill="${W}"` : `fill="${K}" stroke="${W}" stroke-width="2.8" paint-order="stroke"`}>TITLE TITLE</text>`).join('')) },
    { label: 'OWN', href: '#personal', name: 'Personal projects',
      html: `<img src="images/rohit-book.jpg" alt="" width="640" height="908">` },
    { label: 'GRADE', href: '#grade', name: 'Try the grade',
      html: `<span class="grade"><i></i><b></b></span>` },
    { label: 'WORK', href: '#work', name: 'Selected edits',
      html: svg(R, mark(160, 227, 2.05, K) + `<path d="M152 34H168L160 44ZM152 420H168L160 410Z" fill="${K}"/>`) }
  ];
  window.ROHIT_MARK = mark;
})();

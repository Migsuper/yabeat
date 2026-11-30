/* Inline vector art keeps every cover, sticker, and icon available offline. */
(() => {
  const paths = {
    music: '<path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2.4"/><ellipse cx="18" cy="16" rx="3" ry="2.4"/>',
    play: '<path d="M8 4.9a1 1 0 0 0-1.5.85v12.5a1 1 0 0 0 1.5.85l10-6.25a1 1 0 0 0 0-1.7z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M9 5v14m6-14v14" stroke-width="3"/>',
    star: '<path d="m12 2.8 2.78 5.63 6.22.91-4.5 4.38 1.06 6.2L12 17l-5.56 2.92 1.06-6.2L3 9.34l6.22-.91z"/>',
    spark: '<path d="M12 2.5 14.6 9.4 21.5 12l-6.9 2.6-2.6 6.9-2.6-6.9L2.5 12l6.9-2.6z"/>',
    heart: '<path d="M20.8 5.8a5 5 0 0 0-7 0L12 7.5l-1.8-1.7a5 5 0 1 0-7 7L12 21l8.8-8.2a5 5 0 0 0 0-7z"/>',
    settings: '<path d="m10 3-.6 2.3-1.6.9-2.3-.7-2 3.4 1.7 1.6v2.9l-1.7 1.6 2 3.4 2.3-.7 1.6.9L10 21h4l.6-2.4 1.6-.9 2.3.7 2-3.4-1.7-1.6v-2.9l1.7-1.6-2-3.4-2.3.7-1.6-.9L14 3z"/><circle cx="12" cy="12" r="3"/>',
    right: '<path d="M4 12h15m-6-6 6 6-6 6"/>', left: '<path d="M20 12H5m6-6-6 6 6 6"/>',
    keyboard: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M6.5 9h.1m3.6 0h.1m3.5 0h.1m3.6 0h.1M6.5 13h.1m3.6 0h.1m3.5 0h.1m3.6 0h.1M9 16h6"/>',
    headphones: '<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="5" height="8" rx="2"/><rect x="16" y="12" width="5" height="8" rx="2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    record: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M6.5 12A5.5 5.5 0 0 1 12 6.5m0 11a5.5 5.5 0 0 0 5.5-5.5"/>',
    trophy: '<path d="M7 4h10v6a5 5 0 1 1-10 0V4zm5 11v5m-4 0h8M7 6H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4"/>',
    exit: '<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5m4-12 4 4-4 4m4-4H9"/>',
    volume: '<path d="M3 9v6h4l5 4V5L7 9zm13 0a4.4 4.4 0 0 1 0 6m2.5-9a8 8 0 0 1 0 12"/>',
    replay: '<path d="M4 5v5h5M4.6 10a8 8 0 1 1 .4 6"/>',
    home: '<path d="M3 11 12 3l9 8m-16-1v10h5v-6h4v6h5V10"/>',
    check: '<path d="m5 12 4 4L19 6"/>', flower: '<path d="M12 8C6 0 1 8 7 11c-8 3-3 11 3 6 .4 8 10 5 7-1 7 3 11-6 3-6 2-7-6-9-8-2z"/><circle cx="12" cy="12" r="1.7"/>',
    circle: '<circle cx="12" cy="12" r="8.5"/>', bolt: '<path d="m13.5 2-9 12H11l-.5 8 9-12H13z"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>'
  };
  const icon = (key, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[key] || ''}</svg>`;
  const twinkle = (x, y, r, color) => `<path d="M${x} ${y-r}q1 ${r-1} ${r} ${r}q${1-r} 1 ${-r} ${r}q-1 ${1-r} ${-r} ${-r}q${r-1} -1 ${r} ${-r}Z" fill="${color}"/>`;
  const face = (x, y, ink = '#3e2b4d') => `<g transform="translate(${x} ${y})"><ellipse cx="-11" cy="-2" rx="2.7" ry="3.7" fill="${ink}"/><ellipse cx="11" cy="-2" rx="2.7" ry="3.7" fill="${ink}"/><path d="M-3 2q3 4 6 0" stroke="${ink}" stroke-width="1.9" stroke-linecap="round" fill="none"/><ellipse cx="-16" cy="5" rx="4" ry="2" fill="#f299b5"/><ellipse cx="16" cy="5" rx="4" ry="2" fill="#f299b5"/></g>`;
  const arts = {
    strawberry: ['#f8c3d6', '#eaa3c1', `<g transform="rotate(-12 48 51)"><path d="M47 31c16-14 34 0 27 17-5 13-17 25-26 28-10 2-23-12-27-25-5-16 9-28 26-20Z" fill="#f87fa0" stroke="#6f3859" stroke-width="2.1"/><path d="M47 35c-8 4-15 3-19-1 5-5 10-7 14-7-1-4 0-8 4-12 5 5 6 8 6 12 5-2 11-1 15 3-4 6-13 8-20 5Z" fill="#a6dfb8" stroke="#457a69" stroke-width="1.7"/><path d="m33 44 1.5 3m27-5-1 3M44 64l1 2m11-7-1 3m-25-7 1 2" stroke="#ffdc9e" stroke-width="2" stroke-linecap="round"/>${face(48,51)}</g>`],
    cloud: ['#cbe3ff', '#afd0fb', `<path d="M25 65c-20-1-15-24 0-24 0-16 23-23 31-9 11-4 21 3 21 14 15 3 12 19-2 19Z" fill="#fff9f0" stroke="#6277b3" stroke-width="2"/>${face(50,51,'#42628e')}<path d="m33 72-3 5m17-4-3 6m17-7-3 5" stroke="#7099df" stroke-width="2.4" stroke-linecap="round"/>`],
    boba: ['#c9edda', '#a9dfc9', `<g transform="rotate(10 49 52)"><path d="m49 43 9-26h7l-9 27" fill="#ef9fba" stroke="#735d81" stroke-width="2"/><path d="M27 36h43l-6 39H33Z" fill="#eab882" stroke="#6a5b69" stroke-width="2"/><rect x="24" y="32" width="49" height="8" rx="4" fill="#ffecbd" stroke="#6a5b69" stroke-width="2"/><g fill="#805774"><circle cx="40" cy="69" r="3"/><circle cx="48" cy="65" r="3"/><circle cx="55" cy="70" r="3"/><circle cx="60" cy="64" r="2.7"/></g>${face(49,52)}</g>`],
    moon: ['#dbcef9', '#cab8f3', `<path d="M59 21c-29-7-45 26-28 46 17 18 44 10 48-10-22 9-41-15-20-36Z" fill="#ffe19a" stroke="#76538d" stroke-width="2"/>${face(49,58)}${twinkle(66,36,8,'#fff9ea')}${twinkle(77,25,4,'#8f66c3')}`],
    comet: ['#ffdfc4', '#ffc9a9', `<path d="m22 64 22-23m-19 34 22-23m-9 23 17-18" stroke="#e78e97" stroke-width="5" stroke-linecap="round"/><path d="m58 21 6 14 15 2-11 10 3 15-14-7-13 7 2-15-11-10 16-2Z" fill="#ffef9c" stroke="#9c624e" stroke-width="2"/>${face(57,44)}`]
  };
  function cover(song) {
    const [base, accent, subject] = arts[song.art];
    return `<svg class="cover-art" viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" fill="${base}"/><circle cx="48" cy="48" r="39" fill="none" stroke="${accent}"/><circle cx="48" cy="48" r="33" fill="none" stroke="${accent}" stroke-dasharray="2 4"/>${twinkle(16,32,8,'#fff9ef')}${twinkle(79,67,8,'#fff9ef')}${twinkle(76,18,4,'#fff9ef')}<circle cx="16" cy="68" r="2" fill="#fff9ef"/><circle cx="82" cy="40" r="2" fill="#fff9ef"/>${subject}</svg>`;
  }

  function hero() {
    return `<div class="hero-art" role="img" aria-label="The arcade mascot, smiling with pink and blue bunny ears on a mint record sleeve">
      <svg viewBox="0 0 568 426" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="art-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 0h24M0 0v24" stroke="#fff" stroke-opacity=".58" fill="none"/></pattern>
          <pattern id="sleeve-grid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 0h16M0 0v16" stroke="#f5fff4" stroke-opacity=".8" fill="none"/></pattern>
          <radialGradient id="art-ground" cx="47%" cy="45%" r="75%"><stop stop-color="#f4edff"/><stop offset="1" stop-color="#e4d5fa"/></radialGradient>
          <linearGradient id="vinyl" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#4c386a"/><stop offset=".58" stop-color="#38284e"/><stop offset="1" stop-color="#251d3c"/></linearGradient>
          <linearGradient id="sleeve" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#ddf7e5"/><stop offset="1" stop-color="#b9e7d1"/></linearGradient>
          <filter id="disc-shadow" x="-30%" y="-30%" width="165%" height="180%"><feDropShadow dx="5" dy="13" stdDeviation="10" flood-color="#624b86" flood-opacity=".26"/></filter>
          <filter id="sleeve-shadow" x="-35%" y="-30%" width="180%" height="180%"><feDropShadow dx="4" dy="9" stdDeviation="7" flood-color="#492f65" flood-opacity=".23"/></filter>
        </defs>
        <rect width="568" height="426" fill="url(#art-ground)"/><rect width="568" height="426" fill="url(#art-grid)"/>
        <g fill="none" stroke="#fff" opacity=".72"><ellipse cx="284" cy="225" rx="265" ry="111" transform="rotate(-19 284 225)"/><ellipse cx="284" cy="225" rx="274" ry="122" transform="rotate(-19 284 225)" stroke-dasharray="3 7"/><ellipse cx="284" cy="225" rx="246" ry="103" transform="rotate(-19 284 225)" opacity=".6"/></g>
        <path d="M23 48V24h24m474 0h24v24M23 378v24h24m474 0h24v-24" stroke="#8763bd" opacity=".45" stroke-width="1.4" fill="none"/>
        <g class="art-spark">${twinkle(76,83,14,'#a17cd3')}${twinkle(98,111,7,'#fffcf2')}${twinkle(499,283,14,'#fffcf1')}${twinkle(518,311,7,'#aa7bdd')}${twinkle(103,312,12,'#fef9ec')}${twinkle(463,94,9,'#fcf9e9')}${twinkle(380,46,10,'#fff9ef')}</g>
        <g filter="url(#disc-shadow)"><circle cx="362" cy="218" r="128" fill="url(#vinyl)" stroke="#594477" stroke-width="2"/>
          <g fill="none" stroke="#b295d5" stroke-width="1" opacity=".38">${[118,111,104,96,87,78,69,61,52].map(r => `<circle cx="362" cy="218" r="${r}"/>`).join('')}</g>
          <path d="M361 218l89-80a120 120 0 0 1 27 49Z" fill="#d7bafd" opacity=".16"/><path d="m361 218 103 54a120 120 0 0 1-30 37Z" fill="#edcbff" opacity=".13"/>
          <circle cx="362" cy="218" r="43" fill="#f1acd0"/><circle cx="362" cy="218" r="35" fill="none" stroke="#ffebf5" stroke-dasharray="2 3"/><circle cx="362" cy="218" r="7" fill="#392b51"/>
        </g>
        <g transform="rotate(-11 248 220)" filter="url(#sleeve-shadow)">
          <rect x="111" y="82" width="274" height="274" rx="12" fill="#8ebfac"/>
          <rect x="108" y="77" width="274" height="274" rx="12" fill="url(#sleeve)" stroke="#fbfff6" stroke-width="2"/>
          <rect x="117" y="86" width="256" height="256" rx="8" fill="url(#sleeve-grid)" stroke="#85b8a3" stroke-width="1"/>
          <text x="132" y="107" fill="#45665c" font-family="monospace" font-size="9.5" font-weight="700" letter-spacing="1.2">KAWAII RECORDS</text>
          <path d="M334 98h23m-23 4h23m-23 4h23" stroke="#649684" stroke-width="1.1"/>
          <circle cx="245" cy="219" r="96" fill="#ecf8de" stroke="#fafbee" stroke-width="1.5"/>
          <circle cx="245" cy="219" r="85" fill="none" stroke="#93c3ad" stroke-dasharray="2 4"/>
          <image href="mascot.png" x="171" y="116" width="148" height="178"/>
          ${twinkle(166,177,12,'#79bcaa')}${twinkle(322,174,10,'#eab1dc')}${twinkle(323,258,9,'#77baa4')}${twinkle(164,258,8,'#e5afd2')}
          <path d="M179 299h132" stroke="#9cc5b5" stroke-width="1"/>
          <text x="245" y="322" fill="#436a5f" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-size="19" font-weight="900" letter-spacing="3">BUNNY BEATS</text>
        </g>
        <g class="art-float"><g transform="translate(37 190) rotate(-13)"><rect width="59" height="56" rx="15" fill="#855bb9" opacity=".16" y="4"/><rect width="59" height="56" rx="15" fill="#fbe1ed" stroke="#fff8f4" stroke-width="2"/><path d="M26 34V17l16-4v17M26 23l16-4" fill="none" stroke="#a56bd0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="21" cy="35" rx="6" ry="4" fill="#a56bd0"/><ellipse cx="37" cy="31" rx="6" ry="4" fill="#a56bd0"/></g></g>
        <g class="art-float art-float-alt"><path d="M473 356c-8-7-16 3 0 14 16-11 8-21 0-14Z" fill="#f7c5de" stroke="#a874bf" stroke-width="1.5" transform="rotate(16 473 362)"/></g>
        <g class="art-float art-float-alt"><g transform="translate(440 41) rotate(12)"><rect width="93" height="57" rx="13" y="4" fill="#9a78ba" opacity=".17"/><rect width="93" height="57" rx="13" fill="#fff0bc" stroke="#fffaf0" stroke-width="2"/>${twinkle(16,22,6,'#9c6f3e')}<text x="51" y="24" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="800" font-size="11" fill="#684b42">GOOD VIBES</text><text x="51" y="39" text-anchor="middle" font-family="monospace" font-weight="700" font-size="9" letter-spacing="1.1" fill="#8b695b">ONLY!</text></g></g>
      </svg>
      <div class="art-label"><span></span> NOW SPINNING <b>•</b> VOL. 01</div>
      <div class="art-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    </div>`;
  }
  globalThis.BeatArt = { icon, cover, hero };
})();

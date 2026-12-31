/* Original SVG flowers (roses, lilies, orchids) and drifting petals. */
(function () {
  "use strict";

  const ring = (n, path, attrs, offset = 0) =>
    Array.from({ length: n }, (_, i) => `<path d="${path}" transform="rotate(${offset + (360 / n) * i})" ${attrs}/>`).join("");

  const rose = (x, y, s, dark, mid, light) => `<g transform="translate(${x} ${y}) scale(${s})">
    ${ring(5, "M0 0C-30-8-36-40-10-46Q0-40 10-46C36-40 30-8 0 0Z", `fill="${dark}" stroke="${mid}"`)}
    ${ring(5, "M0 0C-22-6-26-28-8-33Q0-28 8-33C26-28 22-6 0 0Z", `fill="${mid}" stroke="${light}" stroke-width=".7"`, 36)}
    ${ring(4, "M0 0C-13-4-16-18-4-21Q8-22 11-12Q12-3 0 0Z", `fill="${dark}" stroke="${light}" stroke-width=".8"`, 15)}
    <path d="M-7 1C-9-10 9-12 8 0C7 8-4 8-3 0C-3-5 4-5 3 0" fill="none" stroke="${light}" stroke-width="1.4"/></g>`;

  const lily = (x, y, s, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
    ${ring(3, "M0 0C-17-16-15-42 0-60C15-42 17-16 0 0Z", 'fill="#d9c7b4" stroke="#8d6a5a" stroke-width=".8"')}
    ${ring(3, "M0 0C-15-15-13-38 0-54C13-38 15-15 0 0Z", 'fill="#f1e4d0" stroke="#b08d7a" stroke-width=".8"', 60)}
    ${ring(6, "M0-4V-40", 'stroke="#9a3a55" stroke-width="1" opacity=".55"', 30)}
    ${ring(5, "M0 0Q7-13 3-27", 'fill="none" stroke="#a9b37c" stroke-width="1.2"', 8)}
    ${ring(5, "M3-30a3 3 0 1 0 .1 0Z", 'fill="#d0952f"', 8)}</g>`;

  const orchid = (x, y, s, a, petal, lip) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
    ${ring(3, "M0 0C-15-14-13-36 0-44C13-36 15-14 0 0Z", `fill="${petal}" opacity=".85"`)}
    <path d="M0 0C-14-30-54-28-48-4C-44 14-14 12 0 0ZM0 0C14-30 54-28 48-4C44 14 14 12 0 0Z" fill="${petal}" stroke="#f3dce8" stroke-width=".8"/>
    <path d="M0-2C-12 8-22 28-8 32Q0 34 0 24Q0 34 8 32C22 28 12 8 0-2Z" fill="${lip}"/>
    <circle cy="1" r="6" fill="#f4e3c1"/><circle cy="4" r="2.4" fill="#c98a2c"/></g>`;

  const leaf = (x, y, a, s) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
    <path d="M0 0C22-24 60-22 88 0C60 22 22 24 0 0Z" fill="#1f3328" stroke="#456050"/>
    <path d="M2 0H80M22 0l16-12M22 0l16 12M46 0l14-10M46 0l14 10" stroke="#5d7a64" fill="none" stroke-width=".8"/></g>`;

  const vine = `<g fill="none" stroke="#b8924e" stroke-width="1" opacity=".55">
    <path d="M0 250C30 180 20 120 90 90S210 70 260 0"/><path d="M90 90c30 10 60-4 54-28-18-14-38 8-22 18M40 150c36 0 56 24 40 42-16 10-28-14-12-20"/></g>`;

  const bouquets = {
    tl: vine + leaf(40, 70, 40, 1.3) + leaf(70, 40, 5, 1.2) + leaf(20, 100, 82, 1.1) +
      rose(62, 66, 1.45, "#4b0f22", "#7d1c36", "#c35a6d") + orchid(150, 40, .9, 20, "#7b4a86", "#a8336a") +
      rose(34, 160, .9, "#8a4a55", "#b9737c", "#f0c3c2"),
    br: vine + leaf(48, 70, 36, 1.3) + leaf(84, 30, -6, 1.1) +
      lily(74, 76, 1.35, 16) + rose(160, 46, .85, "#3a1638", "#5e2759", "#a66a9e") + rose(42, 154, 1.05, "#a98a6a", "#cfb08c", "#f7e8cd"),
    tr: vine + leaf(50, 56, 24, 1) + orchid(60, 58, 1.05, -30, "#d8cbd8", "#8e2f62") + orchid(118, 34, .7, 10, "#b98bb4", "#7a2350"),
    bl: vine + leaf(40, 62, 50, 1) + rose(58, 60, 1.05, "#5c1420", "#99283a", "#dd7b7f") + lily(130, 34, .75, -20)
  };

  function bloom(host) {
    Object.entries(bouquets).forEach(([corner, art]) => {
      const d = document.createElement("div");
      d.className = "bouquet " + corner;
      d.innerHTML = `<svg viewBox="0 0 260 260">${art}</svg>`;
      host.append(d);
    });
  }

  function petals(host, count) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colors = ["#8e2440", "#b85a6c", "#e3b7b4", "#6d3064", "#efe0c8"];
    for (let i = 0; i < count; i++) {
      const p = document.createElement("i");
      const dur = 16 + Math.random() * 16;
      p.className = "petal";
      p.style.cssText = `left:${Math.random() * 100}%;--c:${colors[i % colors.length]};--s:${8 + Math.random() * 10}px;` +
        `--drift:${Math.random() * 200 - 100}px;animation-duration:${dur}s;animation-delay:${-Math.random() * dur}s`;
      host.append(p);
    }
  }

  window.Flora = { bloom, petals };
})();

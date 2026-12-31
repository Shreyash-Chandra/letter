/* Draws one postcard. Shared by the visitor page and the admin preview. */
(function () {
  "use strict";

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;   // textContent: typed text can never run as code
    return n;
  };

  const CORNER = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M2 38V12Q2 2 12 2H38M7 30V14Q7 7 14 7H30M7 20q11 1 13-13M12 12q9-3 10 5-6 4-7-2"/></svg>';

  const LOCK = `
  <svg class="lock-art" viewBox="0 0 160 170" aria-hidden="true">
    <g fill="none" stroke="#8d6a2f" stroke-width="1.3">
      <path d="M22 130C4 104 8 62 34 44M138 130c18-26 14-68-12-86"/>
      <path d="M17 112q-14-2-13-15 13 0 13 15zM14 82q-10-9-3-20 11 8 3 20zM24 56q-4-13 8-19 6 12-8 19zM143 112q14-2 13-15-13 0-13 15zM146 82q10-9 3-20-11 8-3 20zM136 56q4-13-8-19-6 12 8 19z" fill="#8d6a2f" opacity=".45"/>
    </g>
    <path d="M55 76V55a25 25 0 0 1 50 0v21" fill="none" stroke="#a87f37" stroke-width="10" stroke-linecap="round"/>
    <rect x="40" y="72" width="80" height="70" rx="14" fill="#c49a4a" stroke="#7d5a22" stroke-width="2"/>
    <rect x="47" y="79" width="66" height="56" rx="9" fill="none" stroke="#f0d79a" stroke-width="1.2"/>
    <circle cx="80" cy="101" r="8" fill="#4a1626"/><path d="M76 105h8l3 18H73z" fill="#4a1626"/>
  </svg>`;

  function fill(card, data, index) {
    card.textContent = "";
    card.classList.toggle("is-locked", data.locked);

    ["tl", "tr", "bl", "br"].forEach((p) => {
      const c = el("span", "corner " + p);
      c.innerHTML = CORNER;
      card.append(c);
    });

    const scroll = el("div", "card-scroll");
    scroll.tabIndex = 0;

    if (data.locked) {
      const box = el("div", "locked-box");
      box.innerHTML = LOCK;
      box.append(
        el("p", "locked-date", data.date),
        el("h2", "card-title", "Not just yet"),
        el("p", "locked-note", "This postcard is waiting to be unlocked.")
      );
      scroll.append(box);
    } else {
      const head = el("header", "card-head");
      const mark = el("div", "postmark");
      mark.append(el("span", "", data.date));
      head.append(el("span", "card-number", "Postcard " + ["I", "II", "III", "IV", "V", "VI"][index]));
      if (data.date) head.append(mark);
      scroll.append(head, el("h2", "card-title", data.title));
      if (data.subtitle) scroll.append(el("p", "card-subtitle", data.subtitle));
      if (/^(data:image\/|https:\/\/)/.test(data.photo || "")) {
        const fig = el("figure", "card-photo");
        const img = el("img");
        img.src = data.photo;
        img.alt = "Photograph for " + (data.title || "this postcard");
        fig.append(img);
        scroll.append(fig);
      }
      scroll.append(el("div", "card-body", data.body));
      if (data.signoff) scroll.append(el("p", "card-sign", data.signoff));
    }
    card.append(scroll);
  }

  window.Postcard = {
    create(data, index) {
      const card = el("article", "card");
      fill(card, data, index);
      return card;
    },
    fill
  };
})();

/* Visitor experience: sealed envelope -> growing stack of postcards. */
(function () {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const scene = $("#scene"), envelope = $("#envelope"), slot = $("#slot"), stack = $("#stack");
  const hint = $("#hint"), nav = $("#nav"), prevBtn = $("#prev"), nextBtn = $("#next");
  const counter = $("#counter"), live = $("#live");
  const TILT = [-1.6, 1.9, -0.8, 2.3, -1.9, 0.5];
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 20 : ms));

  let letter = [], cards = [], current = 0, state = "closed", size = {};

  /* ---------- layout ---------- */
  function layout() {
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const envW = Math.min(620, vw * 0.94, (vh - 40) / 1.2);
    const envH = envW * 0.64;
    const cardW = Math.min(400, vw - 76);
    const cardH = Math.max(300, Math.min(590, vh - 196));
    const stackTop = Math.max(48, (vh - 76 - cardH - 56) / 2 + 24);
    size = { vw, vh, envW, envH, cardW, cardH };

    const s = document.documentElement.style;
    s.setProperty("--env-w", envW + "px");
    s.setProperty("--env-h", envH + "px");
    s.setProperty("--card-w", cardW + "px");
    s.setProperty("--card-h", cardH + "px");
    s.setProperty("--stack-top", stackTop + "px");

    const closedY = (vh - envH) / 2;
    // Once open, the envelope rests low so it always shows beneath the stack.
    const openY = Math.min(vh - envH - 66, Math.max(stackTop + cardH + 52 - envH, envW * 0.57));
    s.setProperty("--env-y", (state === "closed" ? closedY : openY) + "px");
  }

  /* ---------- stack ---------- */
  function place(card, i) {
    const depth = current - i;
    card.classList.toggle("waiting", depth < 0);
    card.classList.toggle("on-top", depth === 0);
    card.inert = depth !== 0;
    card.setAttribute("aria-hidden", depth !== 0);
    card.style.zIndex = i + 1;
    card.style.transform = depth < 0
      ? "translate(112%, -26px) rotate(11deg) rotateY(-32deg)"
      : `translate(${-depth * 9}px, ${-depth * 8}px) rotate(${TILT[i]}deg)`;
  }

  function render() {
    cards.forEach(place);
    const last = current === letter.length - 1;
    prevBtn.disabled = current === 0;
    nextBtn.querySelector("span").textContent = last ? "Read again" : "Next";
    counter.textContent = `${current + 1} of ${letter.length}`;
    const c = letter[current];
    live.textContent = c.locked
      ? `Postcard ${current + 1}, ${c.date}. Waiting to be unlocked.`
      : `Postcard ${current + 1}: ${c.title}`;
  }

  function go(to) {
    if (state !== "open" || to < 0 || to >= letter.length) return;
    current = to;
    render();
    refresh();
  }

  /* ---------- opening sequence ---------- */
  async function open() {
    if (state !== "closed" || !letter.length) return;
    state = "opening";
    envelope.disabled = true;
    hint.classList.add("gone");
    envelope.classList.add("breaking");
    await wait(550);

    layout();                               // glide down to make room
    await wait(750);
    envelope.classList.add("flap-open");
    await wait(550);
    envelope.classList.add("flap-behind");
    await wait(700);

    // A small copy of postcard one rises out from inside the pocket.
    const { envW, envH, cardW, cardH } = size;
    const k = Math.min(envW * 0.5 / cardW, (envW * 0.72) / cardH);
    const copy = Postcard.create(letter[0], 0);
    copy.inert = true;
    copy.classList.add("copy");
    copy.style.left = (envW - cardW) / 2 + "px";
    copy.style.top = -(cardH * (1 - k) / 2) + "px";   // scaled top sits at the envelope's top edge
    slot.append(copy);
    const from = `translateY(${envH * 0.1}px) scale(${k})`;
    const to = `translateY(${envH * 0.25 - cardH * k}px) scale(${k})`;
    copy.style.transform = to;
    await copy.animate([{ transform: from }, { transform: to }],
      { duration: calm ? 1 : 1700, easing: "cubic-bezier(.45,.05,.3,1)", fill: "backwards" }).finished;

    // Hand over to the real card at exactly the same spot, then settle it in front.
    const a = copy.getBoundingClientRect();
    const b = stack.getBoundingClientRect();
    const start = `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${a.width / cardW})`;

    current = 0;
    state = "open";
    stack.classList.add("ready");
    cards[0].style.transition = "none";
    render();
    copy.remove();
    await cards[0].animate(
      [{ transform: start }, { transform: cards[0].style.transform }],
      { duration: calm ? 1 : 1100, easing: "cubic-bezier(.3,.1,.2,1)" }).finished;
    cards[0].style.transition = "";
    envelope.classList.add("resting");
    nav.classList.add("shown");
    nextBtn.focus({ preventScroll: true });
  }

  /* ---------- content ---------- */
  async function refresh() {
    let fresh;
    try { fresh = await Store.getLetter(); } catch (e) { return; }
    fresh.forEach((data, i) => {
      if (JSON.stringify(data) !== JSON.stringify(letter[i])) {
        letter[i] = data;
        Postcard.fill(cards[i], data, i);
      }
    });
  }

  async function load() {
    try {
      letter = await Store.getLetter();
      if (!letter.length) throw new Error("empty");
    } catch (e) {
      hint.textContent = "The letter is delayed. Tap the envelope to try again.";
      envelope.addEventListener("click", load, { once: true });
      return;
    }
    hint.textContent = "A letter for you… open when you're ready.";
    stack.textContent = "";
    cards = letter.map((data, i) => {
      const card = Postcard.create(data, i);
      stack.append(card);
      place(card, i);
      card.classList.add("waiting");
      return card;
    });
  }

  /* ---------- events ---------- */
  envelope.addEventListener("click", open);
  nextBtn.addEventListener("click", () => go(current === letter.length - 1 ? 0 : current + 1));
  prevBtn.addEventListener("click", () => go(current - 1));
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") go(current + 1);
    if (e.key === "ArrowLeft") go(current - 1);
  });

  let touch = null;
  stack.addEventListener("touchstart", (e) => { touch = e.changedTouches[0]; }, { passive: true });
  stack.addEventListener("touchend", (e) => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) go(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  window.addEventListener("resize", () => { if (state !== "opening") layout(); });
  window.addEventListener("focus", () => { if (cards.length) refresh(); });
  window.addEventListener("storage", () => { if (cards.length) refresh(); });

  Flora.bloom($("#flora"));
  Flora.petals($("#petals"), window.innerWidth < 700 ? 12 : 22);
  layout();
  requestAnimationFrame(() => scene.classList.add("lit"));
  load();
})();

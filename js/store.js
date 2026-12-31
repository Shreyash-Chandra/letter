/* Storage layer: Supabase when configured, otherwise this browser's localStorage. */
(function () {
  "use strict";

  const cfg = window.LETTER_CONFIG || {};
  const URL_ = (cfg.SUPABASE_URL || "").replace(/\/+$/, "");
  const KEY = cfg.SUPABASE_KEY || "";
  const online = Boolean(URL_ && KEY);

  const LOCAL_KEY = "loveLetter.v2";
  const SESSION_KEY = "loveLetter.session";
  const lorem = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet.\n\nSed posuere consectetur est at lobortis. Cras mattis consectetur purus sit amet fermentum, vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor.";

  const make = (id, title, date, subtitle, body, signoff, locked) =>
    ({ id, title, date, subtitle, body, signoff, photo: "", locked });

  const DEFAULTS = [
    make(1, "The Day We Matched", "23rd November 2026", "", "I remember the exact moment we matched, 23rd November, at around 3:30 PM. I was procrastinating getting ready for college because I had to go meet my teacher, and for once, my procrastination ended up being one of the best possible outcomes.\n\nWith you, things never felt like trying too hard. Or am I being weird? Everything just went so smoothly, and we got unexpectedly close in no time. I could never have imagined that I'd be writing letters for you by the end of the year, but here I am, lol.\n\nWe called on the very second day of knowing each other, and our first-ever call lasted 1.5 hours. I still remember you walking on the terrace in the cold while talking to me. Even though we barely knew each other back then, we somehow felt comfortable enough to talk for that long.\n\nTime passes by so fast whenever I'm talking to you. We video call for hours every day, and to me, every day feels like today we can break our previous record.\n\nThank you for being you. Thank you for letting me be me. I'm sorry for overwhelming you with all of this, but I hope it gives you a good start to the year.\n\nThank you for believing in me, and for being my luck.\n\nYou're awesome.", "", false),
    make(2, "Our Little World", "7th December 2026", "", "7th December.\n\nI wish I could have seen your live facial reaction that day when you first saw our little virtual world. Our first date, maybe?\n\nNow that I'm writing all of this, I feel like I've overwhelmed you A LOT of times. But I honestly loved sitting on that rock on top of a hill and watching the sunset in front of us that day.\n\nYou're the only person I've put SO MUCH effort into without ever feeling like I did it for nothing. Thank you for that.\n\nI hope we get to hang out and watch the sunset with fireworks and a campfire in our world again.\n\nAnd hopefully, someday, we get to do all of this for real too.", "", false),
    make(3, "No Rushing", "", "", "I understand that coming out of a relationship that lasted 5 years must not be easy, especially when all of this is happening less than two months after your breakup. I never once thought things would be easy for us, and well, they aren't.\n\nAt times, I feel like you're distancing yourself from me, and I HATE when that happens. Not because I expect you to be available all the time, but because I genuinely enjoy having you around.\n\nI don't want you to think of me as just a \"potential partner\". I want to be more than that. I want to be your friend, someone you can trust with all your emotions, someone you can talk to without having to worry that being vulnerable with me will make you lose me.\n\nI was well aware of what I was signing up for, and I'm still here. I am genuinely excited to meet you and hopefully show you the kind of love and kindness you might not have received in the last five years (Sorry, maybe).\n\nMore than anything, I want you to be happy and to realise that you deserve so much more than you sometimes give yourself credit for. I want to give you the things you've been missing, but I also want you to feel comfortable enough to let me.\n\nI don't want us to rush anything. Let time eventually heal what needs to be healed and let things fall into place for us.\n\nAnd please, don't ever think that you're wasting my time. If anything, you're teaching me how to be a good partner even without being my partner (yet), and how to be a better human being in general.\n\nI know I say a lot of things, and sometimes probably too much, but I genuinely mean them.\n\nI need you in my life, and I hope you want me in yours too.", "", false),
    make(4, "A Fourth Secret", "7 January", "Lorem ipsum", lorem, "Yours", true),
    make(5, "A Fifth Whisper", "8 January", "Dolor sit amet", lorem, "Yours", true),
    make(6, "The Last Page", "10 January", "Consectetur", lorem, "Yours, always", true)
  ];

  const clone = (v) => JSON.parse(JSON.stringify(v));

  /* What a visitor is allowed to see of a locked postcard: number and date only. */
  const redact = (c) => c.locked
    ? { id: c.id, date: c.date, locked: true, title: "", subtitle: "", body: "", signoff: "", photo: "" }
    : c;

  function readLocal() {
    try {
      const saved = JSON.parse(localStorage.getItem(LOCAL_KEY));
      if (Array.isArray(saved)) {
        return DEFAULTS.map((d) => Object.assign({}, d, saved.find((s) => s.id === d.id)));
      }
    } catch (e) { /* unreadable storage: fall back to defaults */ }
    return clone(DEFAULTS);
  }

  function writeLocal(cards) {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(cards));
    } catch (e) {
      throw new Error("This browser's storage is full or blocked. Try a smaller photo.");
    }
  }

  function session() {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
  }

  async function api(path, options = {}, token) {
    const headers = { apikey: KEY, "Content-Type": "application/json", ...options.headers };
    if (token) headers.Authorization = "Bearer " + token;
    const res = await fetch(URL_ + path, { ...options, headers, cache: "no-store" });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      if (res.status === 401 && token) sessionStorage.removeItem(SESSION_KEY);
      throw new Error((data && (data.error_description || data.msg || data.message)) || "Request failed (" + res.status + ")");
    }
    return data;
  }

  const fromRow = (r) => ({
    id: r.id, title: r.title, date: r.card_date, subtitle: r.subtitle,
    body: r.body, signoff: r.signoff, photo: r.photo, locked: r.locked
  });
  const toRow = (c) => {
    const row = {};
    const map = { title: "title", date: "card_date", subtitle: "subtitle", body: "body", signoff: "signoff", photo: "photo", locked: "locked" };
    Object.keys(map).forEach((k) => { if (k in c) row[map[k]] = c[k]; });
    return row;
  };

  async function update(id, changes) {
    if (!online) {
      const cards = readLocal();
      Object.assign(cards.find((c) => c.id === id), changes);
      writeLocal(cards);
      return;
    }
    const s = session();
    if (!s) throw new Error("Your session ended. Please sign in again.");
    const rows = await api("/rest/v1/postcards?id=eq." + id, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(toRow(changes))
    }, s.token);
    if (!rows || !rows.length) throw new Error("Not saved: this account is not listed as an admin.");
  }

  window.Store = {
    online,
    LOCAL_KEY,

    /* Visitor view: locked postcards arrive without their contents. */
    async getLetter() {
      if (!online) return readLocal().map(redact);
      const rows = await api("/rest/v1/rpc/get_letter", { method: "POST", body: "{}" });
      return rows.map(fromRow).sort((a, b) => a.id - b.id);
    },

    /* Owner view */
    async getAll() {
      if (!online) return readLocal();
      const s = session();
      if (!s) throw new Error("Please sign in.");
      const rows = await api("/rest/v1/postcards?select=*&order=id", {}, s.token);
      if (!rows.length) throw new Error("No postcards visible. Is this account in the admins table?");
      return rows.map(fromRow);
    },

    save: (card) => update(card.id, {
      title: card.title, date: card.date, subtitle: card.subtitle,
      body: card.body, signoff: card.signoff, photo: card.photo
    }),
    setLocked: (id, locked) => update(id, { locked }),

    async signIn(email, password) {
      const data = await api("/auth/v1/token?grant_type=password", {
        method: "POST", body: JSON.stringify({ email, password })
      });
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ token: data.access_token }));
    },
    signedIn: () => !online || Boolean(session()),
    signOut: () => sessionStorage.removeItem(SESSION_KEY)
  };
})();

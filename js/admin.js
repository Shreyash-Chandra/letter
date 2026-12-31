/* Owner's writing desk: edit, photograph, lock/unlock and preview. */
(function () {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const form = $("#editor"), status = $("#status"), tabs = $("#tabs");
  const FIELDS = ["title", "date", "subtitle", "body", "signoff"];

  let cards = [], index = 0, photo = "", dirty = false;

  const say = (msg) => { status.textContent = msg; };
  const draft = () => {
    const d = { ...cards[index], photo };
    FIELDS.forEach((f) => { d[f] = form.elements[f].value; });
    return d;
  };

  function preview() {
    const d = draft();
    d.locked = $("#asLocked").checked;
    const host = $("#previewCard");
    host.textContent = "";
    host.append(Postcard.create(d, index));
  }

  function lockUI() {
    const c = cards[index];
    $("#lockRow").hidden = c.id < 4;          // postcards 1-3 are always open
    $("#lockState").textContent = c.locked ? "Locked: visitors cannot read this." : "Unlocked: visitors can read this.";
    $("#lockBtn").textContent = c.locked ? "Unlock now" : "Lock again";
  }

  function show(i) {
    index = i;
    const c = cards[i];
    FIELDS.forEach((f) => { form.elements[f].value = c[f]; });
    photo = c.photo;
    dirty = false;
    $("#photo").value = "";
    $("#asLocked").checked = false;
    say("");
    [...tabs.children].forEach((t, n) => {
      t.setAttribute("aria-current", n === i);
      t.textContent = `Postcard ${n + 1}${cards[n].locked ? " 🔒" : ""}`;
    });
    lockUI();
    preview();
  }

  /* Shrink photos before saving so they load quickly and fit in storage. */
  async function shrink(file) {
    const img = new Image();
    const url = URL.createObjectURL(file);
    try {
      img.src = url;
      await img.decode();
      const k = Math.min(1, 900 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * k);
      canvas.height = Math.round(img.height * k);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/jpeg", 0.82);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  form.addEventListener("input", (e) => {
    if (e.target.id === "photo") return;
    dirty = true;
    say("Unsaved changes");
    preview();
  });

  $("#photo").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      photo = await shrink(file);
      dirty = true;
      say("Photograph added. Remember to save.");
      preview();
    } catch (err) {
      say("That image could not be read. Try a JPG or PNG.");
    }
  });

  $("#removePhoto").addEventListener("click", () => {
    photo = "";
    dirty = true;
    $("#photo").value = "";
    say("Photograph removed. Remember to save.");
    preview();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = draft(), button = form.querySelector("[type=submit]");
    button.disabled = true;
    say("Saving…");
    try {
      await Store.save(d);
      Object.assign(cards[index], d);
      dirty = false;
      say("Saved.");
    } catch (err) {
      say(err.message);
    }
    button.disabled = false;
  });

  $("#lockBtn").addEventListener("click", async () => {
    const c = cards[index], next = !c.locked;
    if (!next && !confirm(`Unlock postcard ${c.id}? Visitors will be able to read it.` + (dirty ? "\nYour unsaved edits will NOT be included." : ""))) return;
    try {
      await Store.setLocked(c.id, next);
      c.locked = next;
      lockUI();
      tabs.children[index].textContent = `Postcard ${index + 1}${next ? " 🔒" : ""}`;
      say(next ? "Locked." : "Unlocked.");
    } catch (err) {
      say(err.message);
    }
  });

  $("#asLocked").addEventListener("change", preview);
  window.addEventListener("beforeunload", (e) => { if (dirty) e.preventDefault(); });

  async function openDesk() {
    cards = await Store.getAll();
    tabs.textContent = "";
    cards.forEach((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.addEventListener("click", () => {
        if (i !== index && dirty && !confirm("Leave without saving your changes?")) return;
        show(i);
      });
      tabs.append(b);
    });
    $("#login").hidden = true;
    $("#desk").hidden = false;
    $("#signout").hidden = !Store.online;
    show(0);
  }

  function showLogin(message) {
    $("#login").hidden = false;
    $("#desk").hidden = true;
    if (message) alert(message);
  }

  $("#login").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await Store.signIn($("#email").value, $("#password").value);
      await openDesk();
      $("#password").value = "";
    } catch (err) {
      Store.signOut();
      showLogin(err.message);
    }
  });

  $("#signout").addEventListener("click", () => { Store.signOut(); location.reload(); });

  $("#demo").hidden = Store.online;
  if (Store.signedIn()) openDesk().catch((err) => { Store.signOut(); showLogin(err.message); });
  else showLogin();
})();

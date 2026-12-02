// Payment gate. Runs in <head> so paid users never see the lock screen flash.
(() => {
  const root = document.documentElement;
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
  // While payments are switched off (config.js), everyone gets in.
  // Add ?preview=1 to the address to test the lock screen yourself while it is switched off for everyone else.
  if (!(window.PAY || {}).enabled && !/[?&]preview=1\b/.test(location.search)) { root.classList.add("unlocked"); return; }
  if (get("unlocked") === "1") root.classList.add("unlocked");
  const unlock = () => { set("unlocked", "1"); root.classList.add("unlocked"); window.scrollTo(0, 0); };
  const post = (path, body) => fetch(window.PAY.api.replace(/\/$/, "") + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then(r => r.json());

  // Signed in by email earlier? Ask the server it still counts (it may have been signed out from another device).
  const token = get("token");
  if (token && (window.PAY || {}).api) {
    post("/check", { token }).then(r => { if (r.ok === false) { set("token", null); set("unlocked", null); set("signedout", "1"); root.classList.remove("unlocked"); showSignedOut(); } }).catch(() => {});
  }

  const showSignedOut = () => {
    const m = document.getElementById("g-msg");
    if (m) { m.textContent = "You were signed out on this device because the email was signed in on another one. Sign in again to continue."; m.classList.add("info"); set("signedout", null); }
  };
  document.addEventListener("DOMContentLoaded", () => {
    const P = window.PAY || {};
    const $ = id => document.getElementById(id);
    $("g-list").textContent = P.listPrice; $("g-price").textContent = P.price;
    const pay = $("g-pay");
    if (P.link) pay.href = P.link; else pay.addEventListener("click", e => { e.preventDefault(); $("g-msg").textContent = "Payment link not set up yet."; });

    if (get("signedout") === "1") showSignedOut();
    // Sign in with the email that paid
    let email = "";
    const step = n => { $("g-step1").hidden = n !== 1; $("g-step2").hidden = n !== 2; $("g-msg").textContent = ""; $("g-msg").classList.remove("info"); $(n === 1 ? "g-email" : "g-otp").focus(); };
    $("g-back").addEventListener("click", () => step(1));
    $("g-form").addEventListener("submit", async e => {
      e.preventDefault();
      const msg = $("g-msg"); msg.classList.remove("info");
      if (!P.api) { msg.textContent = "Sign-in isn't ready yet. Try again soon."; return; }
      try {
        if (!$("g-step1").hidden) {
          email = $("g-email").value.trim().toLowerCase();
          const r = await post("/request-code", { email });
          if (!r.ok) { msg.textContent = "That doesn't look like an email address."; return; }
          $("g-sent").textContent = email; $("g-otp").value = ""; step(2);
          msg.textContent = "Check your inbox and spam folder. It can take a minute."; msg.classList.add("info");
        } else {
          const r = await post("/verify", { email, code: $("g-otp").value });
          if (!r.ok) { msg.textContent = "That code didn't work. Check it, or go back to get a new one."; return; }
          set("token", r.token); unlock();
        }
      } catch { msg.textContent = "Couldn't reach the server. Check your internet and try again."; }
    });

    // Gift code (from the developer)
    const hex = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
    $("g-gift").addEventListener("submit", async e => {
      e.preventDefault();
      const code = $("g-code").value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (code && (P.hashes || []).includes(await hex(code))) unlock();
      else $("g-gmsg").textContent = "That code didn't work. Check it and try again.";
    });
  });
})();

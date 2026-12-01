// Payment gate. Runs in <head> so paid users never see the lock screen flash.
(() => {
  const root = document.documentElement;
  try { if (localStorage.getItem("unlocked") === "1") root.classList.add("unlocked"); } catch {}
  document.addEventListener("DOMContentLoaded", () => {
    const P = window.PAY || {};
    const $ = id => document.getElementById(id);
    $("g-list").textContent = P.listPrice; $("g-price").textContent = P.price;
    const pay = $("g-pay");
    if (P.link) pay.href = P.link; else pay.addEventListener("click", e => { e.preventDefault(); $("g-msg").textContent = "Payment link not set up yet."; });
    const hex = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
    $("g-form").addEventListener("submit", async e => {
      e.preventDefault();
      const code = $("g-code").value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      let ok = code && (P.hashes || []).includes(await hex(code));
      if (code && !ok && P.api) {
        try {
          const r = await fetch(P.api.replace(/\/$/, "") + "/check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
          ok = r.ok && (await r.json()).ok === true;
        } catch { $("g-msg").textContent = "Couldn't reach the server. Check your internet and try again."; return; }
      }
      if (!ok) { $("g-msg").textContent = "That code didn't work. Check it and try again."; return; }
      try { localStorage.setItem("unlocked", "1"); } catch {}
      root.classList.add("unlocked");
      window.scrollTo(0, 0);
    });
  });
})();

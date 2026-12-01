// Day / dark switch. The choice is remembered in this browser when allowed.
(() => {
  const button = document.getElementById("theme");
  const apply = dark => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    button.textContent = dark ? "☀️ Light mode" : "🌙 Dark mode";
  };
  let dark = false;
  try { dark = localStorage.getItem("theme") === "dark"; } catch {}
  apply(dark);
  button.addEventListener("click", () => {
    dark = !dark;
    apply(dark);
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
  });
})();

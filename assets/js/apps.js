/**
 * MAE app directory. Edit this list to add every future app site in the ecosystem.
 * URLs are the only values that must change after a site is published.
 */
const MAE_APPLICATIONS = [
  { id: "music", name: "MAE Music", description: "Ad-free terminal playback", href: "https://maeapps.github.io/maemusic/", mark: "M", status: "Available" },
  { id: "time", name: "MAE Time", description: "Timers, focus, and time", href: "https://maeapps.github.io/maetime/", mark: "T", status: "Current" },
];

(function initializeAppSwitcher() {
  const switcher = document.querySelector("[data-app-switcher]");
  if (!switcher) return;
  const trigger = switcher.querySelector(".app-switcher-trigger");
  const menu = switcher.querySelector("[data-app-menu]");
  const current = switcher.querySelector("[data-current-app]");
  const page = document.body.dataset.maeApp || "time";
  if (current) current.textContent = MAE_APPLICATIONS.find((app) => app.id === page)?.name || "MAE Apps";
  if (menu) {
    menu.innerHTML = MAE_APPLICATIONS.map((app) =>
      '<a class="app-switcher-item" role="menuitem" href="' + app.href + '"' + (app.id === page ? ' aria-current="page"' : "") + '>' +
      '<span class="app-switcher-mark">' + app.mark + "</span><span><strong>" + app.name + "</strong><small>" + app.description + "</small></span>" +
      '<span class="app-switcher-state">' + app.status + "</span></a>"
    ).join("");
  }
  const close = () => { switcher.classList.remove("is-open"); trigger?.setAttribute("aria-expanded", "false"); };
  trigger?.addEventListener("click", () => { const open = !switcher.classList.contains("is-open"); switcher.classList.toggle("is-open", open); trigger.setAttribute("aria-expanded", String(open)); });
  document.addEventListener("click", (event) => { if (!switcher.contains(event.target)) close(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });
})();

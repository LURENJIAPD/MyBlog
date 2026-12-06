/* AERO WEB 2004—2009 — shared decorative bubbles. */

(function () {
  "use strict";

  document.querySelectorAll("[data-aero-bubbles]").forEach((field) => {
    const total = Number(field.dataset.aeroBubbles) || 10;

    for (let i = 0; i < total; i += 1) {
      const bubble = document.createElement("span");
      bubble.className = "aero-bubble";
      bubble.style.left = `${Math.round(Math.random() * 94)}%`;
      bubble.style.top = `${Math.round(8 + Math.random() * 82)}%`;
      bubble.style.setProperty("--s", `${12 + Math.round(Math.random() * 54)}px`);
      bubble.style.setProperty("--dur", `${10 + Math.random() * 10}s`);
      bubble.style.setProperty("--delay", `${-Math.random() * 14}s`);
      bubble.style.setProperty("--op", `${0.22 + Math.random() * 0.4}`);
      field.appendChild(bubble);
    }
  });
})();

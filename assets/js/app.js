/* 陆仁贾PD · 技术博客 — background wallpaper switcher */

(function () {
  "use strict";

  const backgrounds = [
    { src: "images/bg-1.jpg" },
    { src: "images/bg-2.jpg" },
    { src: "images/bg-3.jpg" },
    { src: "images/bg-4.jpg" },
    { src: "images/bg-5.jpg" },
    { src: "images/bg-6.jpg" },
  ];

  const page = document.body.dataset.page;
  fetch("pages/site.json", { cache: "no-store" })
    .then((response) => response.json())
    .then((data) => {
      document.querySelectorAll("[data-window-title]").forEach((el) => {
        el.textContent = data.windowTitle[page];
      });
      document.querySelectorAll("[data-kicker]").forEach((el) => {
        el.textContent = data.kicker[page];
      });
      document.querySelectorAll("[data-subtitle]").forEach((el) => {
        el.textContent = data.subtitle[page];
      });
      document.querySelectorAll("[data-site-heading]").forEach((el) => {
        el.textContent = data.name;
      });
      document.querySelectorAll("[data-marquee]").forEach((el) => {
        el.textContent = data.marquee;
      });
      document.querySelectorAll("[data-site-name]").forEach((el) => {
        el.textContent = data.name;
      });
      document.querySelectorAll("[data-site-text]").forEach((el) => {
        el.textContent = data.text;
      });
      document.querySelectorAll("[data-copyright]").forEach((el) => {
        el.textContent = data.copyright;
      });
    });

  const stage = document.querySelector("[data-bg-stage]");
  const dotsWrap = document.querySelector("[data-bg-dots]");
  const indexEls = Array.from(document.querySelectorAll("[data-bg-index]"));
  const prevButton = document.querySelector("[data-bg-prev]");
  const nextButton = document.querySelector("[data-bg-next]");
  const pauseButton = document.querySelector("[data-bg-pause]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const layers = backgrounds.map((bg) => {
    const layer = document.createElement("div");
    layer.className = "bg-layer";
    layer.style.backgroundImage = `url("${bg.src}")`;
    stage.appendChild(layer);
    return layer;
  });

  const dots = backgrounds.map((bg, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "bg-dot";
    dot.dataset.bgDot = String(index);
    dot.style.backgroundImage = `url("${bg.src}")`;
    dot.setAttribute("aria-label", `切换到背景 ${index + 1}`);
    dot.setAttribute("aria-pressed", "false");
    dotsWrap.appendChild(dot);
    return dot;
  });

  /* floating background bubbles that scatter in random directions */
  const bubbleField = document.createElement("div");
  bubbleField.className = "bg-bubble-field";
  bubbleField.setAttribute("aria-hidden", "true");
  document.querySelector(".sea-scene").appendChild(bubbleField);

  const shellRect = document.querySelector(".sea-shell").getBoundingClientRect();
  const leftSpace = shellRect.left;
  const rightSpace = window.innerWidth - shellRect.right;

  const floatBubbles = Array.from({ length: 100 }, (_, index) => {
    const bubble = document.createElement("span");
    bubble.className = "bg-bubble";
    const side = index % 2 === 0 ? "left" : "right";
    const space = side === "left" ? leftSpace : rightSpace;

    if (space > 70) {
      const min = side === "left" ? 8 : shellRect.right + 12;
      const max = side === "left" ? shellRect.left - 12 : window.innerWidth - 8;
      bubble.style.left = `${min + Math.random() * (max - min)}px`;
    } else {
      bubble.style.left = `${2 + Math.random() * 96}%`;
    }

    bubble.style.top = `${4 + Math.random() * 92}%`;
    bubble.style.setProperty("--size", `${10 + Math.round(Math.random() * 40)}px`);
    bubble.style.setProperty("--duration", `${14 + Math.random() * 18}s`);
    bubble.style.setProperty("--delay", `${-Math.random() * 26}s`);
    bubble.style.setProperty("--opacity", `${0.32 + Math.random() * 0.23}`);

    const body = document.createElement("span");
    body.className = "bg-bubble-body";
    bubble.appendChild(body);
    bubbleField.appendChild(bubble);
    return body;
  });

  const aeroBubbles = Array.from(document.querySelectorAll(".aero-bubble"));

  const bubbleItems = [
    ...floatBubbles.map((body) => ({
      element: body.parentElement,
      body,
      aero: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      tilt: (Math.random() - 0.5) * 1.5,
      stiffness: 1.15 + Math.random() * 0.25,
      damping: 1.3 + Math.random() * 0.2,
    })),
    ...aeroBubbles.map((element) => ({
      element,
      body: null,
      aero: true,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      tilt: (Math.random() - 0.5) * 1.5,
      stiffness: 1.15 + Math.random() * 0.25,
      damping: 1.3 + Math.random() * 0.2,
    })),
  ];

  let pointerX = -9999;
  let pointerY = -9999;
  let scatterFrame = 0;
  let lastFrameTime = 0;

  const applyBubbleOffset = (item) => {
    if (item.aero) {
      item.element.style.setProperty("--scatter-x", `${item.x.toFixed(2)}px`);
      item.element.style.setProperty("--scatter-y", `${item.y.toFixed(2)}px`);
    } else {
      item.body.style.transform = `translate3d(${item.x.toFixed(2)}px, ${item.y.toFixed(2)}px, 0)`;
    }
  };

  const animateBubbles = (now) => {
    scatterFrame = 0;
    const dt = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.05) : 0;
    lastFrameTime = now;
    let moving = false;

    bubbleItems.forEach((item) => {
      const rect = item.element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2 - (item.aero ? item.x : 0);
      const centerY = rect.top + rect.height / 2 - (item.aero ? item.y : 0);
      const distance = Math.hypot(centerX - pointerX, centerY - pointerY);
      let targetX = 0;
      let targetY = 0;

      if (distance < 160) {
        const angle = Math.atan2(centerY - pointerY, centerX - pointerX) + item.tilt;
        const force = 100 + (1 - distance / 160) * 80;
        targetX = Math.cos(angle) * force;
        targetY = Math.sin(angle) * force;
      }

      item.vx += ((targetX - item.x) * item.stiffness - item.vx * item.damping) * dt;
      item.vy += ((targetY - item.y) * item.stiffness - item.vy * item.damping) * dt;
      item.x += item.vx * dt;
      item.y += item.vy * dt;

      if (
        Math.abs(item.x - targetX) < 0.08 &&
        Math.abs(item.y - targetY) < 0.08 &&
        Math.abs(item.vx) < 0.08 &&
        Math.abs(item.vy) < 0.08
      ) {
        item.x = targetX;
        item.y = targetY;
        item.vx = 0;
        item.vy = 0;
      } else {
        moving = true;
      }

      applyBubbleOffset(item);
    });

    if (moving) {
      scatterFrame = window.requestAnimationFrame(animateBubbles);
    } else {
      lastFrameTime = 0;
    }
  };

  const scheduleScatter = () => {
    if (!scatterFrame) scatterFrame = window.requestAnimationFrame(animateBubbles);
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      scheduleScatter();
    },
    { passive: true }
  );

  window.addEventListener("pointerleave", () => {
    pointerX = -9999;
    pointerY = -9999;
    scheduleScatter();
  });

  let current = Number(window.localStorage.getItem("myblog-bg")) || 0;
  let paused = reducedMotion.matches;
  let timer = null;

  const updatePauseButton = () => {
    pauseButton.textContent = paused ? "继续" : "暂停";
    pauseButton.setAttribute("aria-pressed", String(paused));
    pauseButton.setAttribute(
      "aria-label",
      paused ? "继续自动切换背景" : "暂停自动切换背景"
    );
  };

  const draw = () => {
    layers.forEach((layer, index) => {
      layer.classList.toggle("is-active", index === current);
    });

    dots.forEach((dot, index) => {
      const active = index === current;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-pressed", String(active));
    });

    indexEls.forEach((el) => {
      el.textContent = String(current + 1).padStart(2, "0");
    });

    window.localStorage.setItem("myblog-bg", String(current));
  };

  const clearTimer = () => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };

  const startTimer = () => {
    clearTimer();
    if (paused || document.hidden) return;
    timer = window.setInterval(() => {
      current = (current + 1) % backgrounds.length;
      draw();
    }, 9000);
  };

  const go = (index) => {
    current = (index + backgrounds.length) % backgrounds.length;
    draw();
    startTimer();
  };

  prevButton.addEventListener("click", () => go(current - 1));
  nextButton.addEventListener("click", () => go(current + 1));

  dots.forEach((dot) => {
    dot.addEventListener("click", () => go(Number(dot.dataset.bgDot)));
  });

  pauseButton.addEventListener("click", () => {
    paused = !paused;
    updatePauseButton();
    if (paused) clearTimer();
    else startTimer();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearTimer();
    else startTimer();
  });

  reducedMotion.addEventListener("change", (event) => {
    paused = event.matches;
    updatePauseButton();
    if (paused) clearTimer();
    else startTimer();
  });

  draw();
  updatePauseButton();
  startTimer();
})();

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const fitText = document.querySelector("[data-fit-text]");

if (fitText && !CSS.supports("text-fit", "grow")) {
  let lastAvailableWidth = 0;
  let resizeFrame = 0;

  const resizeFittedText = () => {
    const availableWidth = fitText.getBoundingClientRect().width;
    if (!availableWidth || Math.abs(availableWidth - lastAvailableWidth) < 0.5) return;

    lastAvailableWidth = availableWidth;

    const range = document.createRange();
    range.selectNodeContents(fitText);
    const renderedWidth = range.getBoundingClientRect().width;
    const renderedSize = Number.parseFloat(getComputedStyle(fitText).fontSize);
    if (!renderedWidth || !renderedSize) return;

    const fittedSize = (renderedSize * availableWidth) / renderedWidth;
    fitText.style.fontSize = `${fittedSize}px`;
  };

  const scheduleFittedTextResize = () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(resizeFittedText);
  };

  scheduleFittedTextResize();

  if ("ResizeObserver" in window) {
    new ResizeObserver(scheduleFittedTextResize).observe(fitText);
  } else {
    window.addEventListener("resize", scheduleFittedTextResize, { passive: true });
  }

  document.fonts?.ready.then(() => {
    lastAvailableWidth = 0;
    scheduleFittedTextResize();
  });
}

if (!reducedMotion.matches) {
  const selectors = [
    ".chapter-number",
    ".chapter h2",
    ".chapter .lead",
    ".chapter .text-stack",
    ".chapter blockquote",
    ".module-card",
    ".project",
    ".company-panel",
    ".work-list article",
    ".declarations article",
    ".timeline-list article",
    ".thought",
    ".manifesto h2",
    ".manifesto > p",
    ".manifesto footer",
  ];

  const revealItems = [];

  document.querySelectorAll("section").forEach((section) => {
    section.querySelectorAll(selectors.join(",")).forEach((item, index) => {
      item.classList.add("reveal-item");
      item.style.setProperty("--reveal-delay", `${Math.min(index, 6) * 70}ms`);
      revealItems.push(item);
    });
  });

  document.documentElement.classList.add("motion-ready");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -7% 0px",
    },
  );

  revealItems.forEach((item) => observer.observe(item));
}

// On wide screens the page scrolls inside .device__screen. Wheel and keyboard
// scrolling that lands outside it (the backdrop, or no focused element) is
// forwarded to the screen so the page still scrolls from anywhere.
const deviceScreen = document.querySelector(".device__screen");

if (deviceScreen) {
  const isFramed = () => getComputedStyle(deviceScreen).overflowY === "auto";
  const lineHeight = 16;

  window.addEventListener(
    "wheel",
    (event) => {
      if (!isFramed() || deviceScreen.contains(event.target)) return;
      const unit = event.deltaMode === 1 ? lineHeight : event.deltaMode === 2 ? deviceScreen.clientHeight : 1;
      deviceScreen.scrollBy({ top: event.deltaY * unit, left: 0 });
    },
    { passive: true },
  );

  const keySteps = {
    ArrowDown: () => lineHeight * 3,
    ArrowUp: () => -lineHeight * 3,
    PageDown: () => deviceScreen.clientHeight * 0.9,
    PageUp: () => -deviceScreen.clientHeight * 0.9,
    " ": (event) => (event.shiftKey ? -1 : 1) * deviceScreen.clientHeight * 0.9,
    Home: () => -deviceScreen.scrollHeight,
    End: () => deviceScreen.scrollHeight,
  };

  window.addEventListener("keydown", (event) => {
    const step = keySteps[event.key];
    if (!step || !isFramed() || event.defaultPrevented) return;
    const active = document.activeElement;
    if (active && active !== document.body && deviceScreen.contains(active)) return;
    if (active && active.matches("input, textarea, select, [contenteditable]")) return;
    event.preventDefault();
    deviceScreen.scrollBy({ top: step(event), left: 0, behavior: "smooth" });
  });
}

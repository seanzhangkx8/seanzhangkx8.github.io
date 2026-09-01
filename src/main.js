document.documentElement.classList.add("js");

function updateHangzhouTime() {
  const time = document.getElementById("local-time");
  if (!time) return;

  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Shanghai",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  time.textContent = `${formatter.format(new Date())} CST`;
  time.dateTime = new Date().toISOString();
}

function initPlaceSwitch() {
  const buttons = [...document.querySelectorAll("[data-place-button]")];
  const images = [...document.querySelectorAll("[data-place-image]")];
  const copyBlocks = [...document.querySelectorAll("[data-place-copy]")];
  if (!buttons.length || !images.length || !copyBlocks.length) return;

  const selectPlace = (place) => {
    buttons.forEach((button) => {
      const active = button.dataset.placeButton === place;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    images.forEach((image) => {
      const active = image.dataset.placeImage === place;
      image.hidden = !active;
      image.classList.toggle("is-active", active);
    });

    copyBlocks.forEach((block) => {
      const active = block.dataset.placeCopy === place;
      block.hidden = !active;
      block.classList.toggle("is-active", active);
    });
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => selectPlace(button.dataset.placeButton));
  });
}

function initWorkList() {
  const items = [...document.querySelectorAll(".neo-work-item")];
  items.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      items.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
}

function initSectionTracking() {
  const links = [...document.querySelectorAll("[data-section-link]")];
  const sections = links
    .map((link) => document.getElementById(link.dataset.sectionLink))
    .filter(Boolean);

  if (!("IntersectionObserver" in window) || !links.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;

      links.forEach((link) => {
        const active = link.dataset.sectionLink === visible.target.id;
        link.classList.toggle("is-current", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    },
    { rootMargin: "-30% 0px -55%", threshold: [0, 0.2, 0.5] }
  );

  sections.forEach((section) => observer.observe(section));
}

function initUtilityText() {
  const year = document.getElementById("current-year");
  if (year) year.textContent = String(new Date().getFullYear());
}

window.addEventListener("DOMContentLoaded", () => {
  updateHangzhouTime();
  window.setInterval(updateHangzhouTime, 60_000);
  initPlaceSwitch();
  initWorkList();
  initSectionTracking();
  initUtilityText();
});

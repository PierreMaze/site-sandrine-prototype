(() => {
  "use strict";
  const mobileMenu = document.querySelector(".mobile-nav");
  if (!mobileMenu) return;
  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => { mobileMenu.open = false; });
  });
  mobileMenu.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileMenu.open) {
      mobileMenu.open = false;
      mobileMenu.querySelector("summary")?.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (mobileMenu.open && !mobileMenu.contains(event.target)) mobileMenu.open = false;
  });
})();

(() => {
  "use strict";
  const list = document.getElementById("reviews-list");
  const toggle = document.querySelector(".review-toggle");
  if (!list || !toggle) return;
  const additionalReviews = [...list.querySelectorAll("figure")].slice(3);
  if (!additionalReviews.length) return;
  const setExpanded = (expanded) => {
    additionalReviews.forEach((review) => { review.hidden = !expanded; });
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.textContent = expanded ? "Réduire les témoignages" : "Voir tous les témoignages";
  };
  setExpanded(false);
  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    setExpanded(!expanded);
    if (expanded) toggle.scrollIntoView({ block: "nearest" });
  });
})();


(() => {
  "use strict";
  document.querySelectorAll("[data-detail-open]").forEach((trigger) => {
    const dialog = document.getElementById("detail-" + trigger.dataset.detailOpen);
    if (!dialog || typeof dialog.showModal !== "function") return;
    trigger.addEventListener("click", () => {
      if (dialog.open) return;
      dialog.showModal();
      dialog.querySelector("h2").focus({ preventScroll: true });
    });
    dialog.querySelector("[data-detail-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    dialog.querySelectorAll("[data-detail-contact]").forEach(link => {
      link.addEventListener("click", () => { dialog.dataset.contactNavigation = "true"; dialog.close(); });
    });
    dialog.addEventListener("close", () => {
      const navigating = dialog.dataset.contactNavigation === "true";
      delete dialog.dataset.contactNavigation;
      if (!navigating && !document.querySelector("dialog[open]")) trigger.focus({ preventScroll: true });
      dialog.scrollTop = 0;
      const body = dialog.querySelector(".offer-detail-body");
      if (body) body.scrollTop = 0;
    });
  });
})();

(() => {
  "use strict";
  document.querySelectorAll(".offer-compact-dialog").forEach(dialog => {
    const select = dialog.querySelector("[data-service-select]");
    const panels = [...dialog.querySelectorAll("[data-service-panel]")];
    const booking = dialog.querySelector("[data-booking]");
    if (!select || !booking) return;
    const show = () => {
      panels.forEach(panel => { panel.hidden = panel.dataset.servicePanel !== select.value; });
      booking.dataset.bookingService = select.value;
      booking.dispatchEvent(new Event("booking:refresh"));
    };
    select.addEventListener("change", show);
    show();
  });
})();
(() => {
  "use strict";
  if (!("IntersectionObserver" in window) || !window.matchMedia) return;

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (motionPreference.matches || navigator.connection?.saveData) return;

  const targets = [...document.querySelectorAll([
    "main .section-heading", ".parcours-identity", ".parcours-copy",
    ".offer-featured", ".offer-category-card", ".review-quote", ".review-actions",
    ".faq-intro", ".faq-list", ".contact-intro", ".contact-methods", ".closing-content"
  ].join(","))];
  const viewportBottom = window.innerHeight + 32;
  // Read all positions before changing any classes.
  const belowViewport = targets.filter(element => !element.hidden &&
    element.getBoundingClientRect().top > viewportBottom);
  if (!belowViewport.length) return;

  const pending = new Set(belowViewport);
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) reveal(entry.target);
    });
  }, { rootMargin: "0px 0px -24px 0px", threshold: 0.03 });

  function stop() {
    observer.disconnect();
    document.removeEventListener("focusin", onFocus);
    motionPreference.removeEventListener?.("change", onPreference);
  }
  function reveal(element) {
    if (!pending.delete(element)) return;
    element.classList.add("motion-visible");
    observer.unobserve(element);
    if (!pending.size) stop();
  }
  function onFocus(event) {
    const element = event.target.closest?.(".motion-reveal");
    if (element) reveal(element);
  }
  function onPreference(event) {
    if (!event.matches) return;
    pending.forEach(element => element.classList.remove("motion-reveal", "motion-visible"));
    pending.clear();
    stop();
  }

  document.addEventListener("focusin", onFocus);
  motionPreference.addEventListener?.("change", onPreference);
  belowViewport.forEach(element => {
    element.classList.add("motion-reveal");
    observer.observe(element);
  });
})();

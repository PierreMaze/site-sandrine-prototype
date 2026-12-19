(() => {
  "use strict";
  const config = window.SANDRINE_SITE || {};
  const $ = (id) => document.getElementById(id);
  const providerUrl = (value, domain) => {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value.trim());
      const host = url.hostname.toLowerCase();
      return url.protocol === "https:" && !url.username && !url.password && !url.port &&
        (host === domain || host.endsWith("." + domain)) ? url.href : "";
    } catch { return ""; }
  };
  const calendly = config.bookingProvider === "calendly";
  const provider = calendly ? "Calendly" : "Planity";
  const domain = calendly ? "calendly.com" : "planity.com";
  const bookingUrl = providerUrl(calendly ? config.calendlyUrl : config.planityUrl, domain);
  const serviceUrls = (calendly ? config.calendlyServiceUrls : config.planityServiceUrls) || {};
  const widgetKey = typeof config.planityWidgetKey === "string" ? config.planityWidgetKey.trim() : "";
  const dialog = $("booking-dialog");
  const frameContainer = $("planity-frame-container");
  const external = $("booking-external");
  const useWidget = Boolean(!calendly && widgetKey && (config.planityMode === "modal" || !bookingUrl));
  $("booking-title").textContent = "Réserver sur " + provider;
  $("booking-description").textContent = "Consultez les disponibilités de Sandrine sur " + provider + ".";
  external.textContent = "Ouvrir " + provider;
  if (bookingUrl) { external.href = bookingUrl; external.hidden = false; }
  document.querySelectorAll("[data-booking-provider]").forEach((label) => { label.textContent = provider; });
  document.querySelectorAll("[data-booking-label]").forEach((label) => {
    label.textContent = label.textContent.replace("Planity", provider);
  });
  const openBooking = () => {
    if (useWidget) {
      $("booking-description").textContent = "Consultez les disponibilités de Sandrine dans le module Planity.";
      const frame = document.createElement("iframe");
      frame.title = "Réservation Planity";
      frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation");
      frame.src = "planity.html";
      frameContainer.replaceChildren(frame);
      frameContainer.hidden = false;
      dialog.classList.add("has-widget");
    } else {
      $("booking-description").textContent = "La réservation en ligne n’est pas encore disponible. Contactez Sandrine pour convenir d’un rendez-vous.";
    }
    dialog.showModal();
  };
  const refreshBooking = (link) => {
    const serviceUrl = link.dataset.bookingService ? providerUrl(serviceUrls[link.dataset.bookingService], domain) : "";
    const categoryUrl = link.dataset.bookingCategory ? providerUrl(serviceUrls[link.dataset.bookingCategory], domain) : "";
    const url = serviceUrl || categoryUrl || (link.dataset.bookingService ? bookingUrl : (!useWidget ? bookingUrl : ""));
    link.setAttribute("href", url || "#contact");
    if (url) link.removeAttribute("aria-haspopup");
    else if (dialog && typeof dialog.showModal === "function") link.setAttribute("aria-haspopup", "dialog");
    return url;
  };
  document.querySelectorAll("[data-booking]").forEach((link) => {
    if (link.hasAttribute("aria-label")) link.setAttribute("aria-label", link.getAttribute("aria-label").replace("Planity", provider));
    refreshBooking(link);
    link.addEventListener("booking:refresh", () => refreshBooking(link));
    link.addEventListener("click", (event) => {
      if (refreshBooking(link) || !dialog || typeof dialog.showModal !== "function") return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openBooking();
    });
  });
  if (dialog) {
    dialog.querySelector(".booking-dialog-close").addEventListener("click", () => dialog.close());
    dialog.querySelector("[data-booking-contact]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      frameContainer.replaceChildren();
      frameContainer.hidden = true;
      dialog.classList.remove("has-widget");
    });
  }
  const year = $("footer-year");
  if (year) year.textContent = String(Math.max(2027, new Date().getFullYear()));
})();

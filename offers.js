(() => {
  "use strict";
  const promotions = Array.isArray(window.SANDRINE_SITE?.promotions) ? window.SANDRINE_SITE.promotions : [];
  const ids = new Set(["soin-energetique", "massage-magnetique", "seance-magnetisme", "degagement", "consultation-radiesthesie", "bilan-radiesthesie"]);
  const date = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", dateStyle: "medium", timeStyle: "short" });
  const money = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const timestamp = value => typeof value === "string" && /(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? Date.parse(value) : NaN;
  const valid = promotions.filter(item => item && ids.has(item.serviceId) && Number.isInteger(item.discountPercent) &&
    item.discountPercent > 0 && item.discountPercent < 100)
    .map(item => ({ ...item, start: timestamp(item.startsAt), end: timestamp(item.endsAt) }))
    .filter(item => Number.isFinite(item.start) && Number.isFinite(item.end) && item.start < item.end);
  const render = () => {
    document.querySelectorAll("[data-detail-price]").forEach(price => {
      price.textContent = money.format(Number(price.dataset.price));
    });
    document.querySelectorAll(".offer-promotion, .detail-promotion").forEach(note => note.remove());
    const active = new Map(), now = Date.now();
    valid.filter(item => item.start <= now && now < item.end).forEach(item => {
      if (!active.has(item.serviceId) || active.get(item.serviceId).discountPercent < item.discountPercent) active.set(item.serviceId, item);
    });
    active.forEach((item, id) => {
      const service = document.querySelector('[data-treatment-id="' + id + '"]');
      const price = service?.querySelector("[data-detail-price]");
      if (!price) return;
      const base = Number(price.dataset.price);
      const original = document.createElement("del");
      original.textContent = money.format(base);
      price.replaceChildren(original, document.createTextNode(" " + money.format(base * (100 - item.discountPercent) / 100)));
      const label = typeof item.label === "string" && item.label.trim() ? item.label.trim().slice(0, 80) : "Offre temporaire";
      const note = document.createElement("p");
      note.className = "detail-promotion";
      note.textContent = label + " · −" + item.discountPercent + " % jusqu’au " + date.format(item.end);
      service.querySelector(".offer-detail-price-row").before(note);
      const card = document.querySelector('[data-offer-category="' + service.dataset.category + '"]');
      const art = card?.querySelector(".offer-card-art");
      if (art && !art.querySelector(".offer-promotion")) {
        const badge = document.createElement("span");
        badge.className = "offer-promotion";
        badge.textContent = "Offre en cours";
        art.append(badge);
      }
    });
  };
  render();
  if (valid.length) setInterval(render, 60000);
})();
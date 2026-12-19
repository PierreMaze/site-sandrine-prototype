(() => {
  "use strict";
  const dialog = document.getElementById("devis");
  const form = document.getElementById("quote-form");
  if (!dialog || !form) return;
  const submit = document.getElementById("quote-submit");
  const status = document.getElementById("quote-status");
  const mailto = document.getElementById("quote-mailto");
  const mode = document.getElementById("quote-mode");
  const config = window.SANDRINE_SITE?.emailjs || {};
  const publicId = (value) => typeof value === "string" && /^[A-Za-z0-9_-]+$/.test(value.trim()) ? value.trim() : "";
  const publicKey = publicId(config.publicKey);
  const serviceId = publicId(config.serviceId);
  const templateId = publicId(config.templateId);
  const configured = Boolean(publicKey && serviceId && templateId);
  const fallbackEmail = typeof config.fallbackEmail === "string" && /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(config.fallbackEmail)
    ? config.fallbackEmail : "sandrine@magnetismegeobiologie.com";
  let sending = false;
  let opener = null;
  const open = (trigger = null) => {
    if (dialog.open) return;
    opener = trigger;
    dialog.showModal();
    document.getElementById("quote-title").focus({ preventScroll: true });
  };
  document.querySelectorAll("[data-quote-open]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const detail = link.closest(".offer-detail-dialog");
      if (detail?.open) detail.close();
      open(detail ? document.querySelector('[data-detail-open="geobiologie"]') : link);
    });
  });
  dialog.querySelector("[data-quote-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (location.hash === "#devis") history.replaceState(history.state, "", "#geobiologie");
    (opener || document.querySelector("[data-quote-open]"))?.focus({ preventScroll: true });
    opener = null;
  });
  const openHash = () => {
    if (location.hash === "#devis") open();
    else if (dialog.open) dialog.close();
  };
  openHash();
  window.addEventListener("hashchange", openHash);
  submit.disabled = false;
  submit.textContent = configured ? "Envoyer ma demande" : "Préparer mon e-mail";
  mode.textContent = configured ? "Votre demande sera transmise à Sandrine par e-mail."
    : "L’envoi en ligne n’est pas encore configuré. Vous pourrez ouvrir un brouillon dans votre messagerie.";
  const prepareEmail = (data) => {
    const value = (name) => String(data.get(name) || "").trim();
    const body = [
      "Demande de devis en géobiologie", "",
      "Prénom : " + value("first_name"), "Nom : " + value("last_name"),
      "E-mail : " + value("email"), "Téléphone : " + (value("phone") || "Non renseigné"),
      "Entreprise : " + (value("company") || "Non renseignée"),
      "Commune : " + value("city"), "Type de lieu : " + value("place_type"),
      "Surface : " + (value("surface") ? value("surface") + " m²" : "Non renseignée"),
      "", "Demande :", value("message")
    ].join("\n");
    mailto.href = "mailto:" + fallbackEmail + "?subject=" + encodeURIComponent("Demande de devis en géobiologie") +
      "&body=" + encodeURIComponent(body);
    mailto.hidden = false;
  };
  form.addEventListener("input", () => {
    mailto.hidden = true;
    mailto.removeAttribute("href");
    if (!sending) status.textContent = "";
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    const data = new FormData(form);
    if (!configured) {
      prepareEmail(data);
      status.textContent = "Le brouillon est prêt. Ouvrez-le pour le relire et l’envoyer depuis votre messagerie.";
      return;
    }
    data.append("service_id", serviceId);
    data.append("template_id", templateId);
    data.append("user_id", publicKey);
    data.append("reply_to", String(data.get("email") || ""));
    sending = true;
    submit.disabled = true;
    status.textContent = "Envoi de la demande…";
    mailto.hidden = true;
    try {
      const response = await fetch("https://api.emailjs.com/api/v1.0/email/send-form", { method: "POST", body: data });
      if (!response.ok) throw new Error("Envoi non confirmé");
      status.textContent = "Votre demande a été envoyée à Sandrine.";
      form.reset();
    } catch {
      status.textContent = "L’envoi n’a pas pu être confirmé. Vérifiez votre messagerie avant de réessayer.";
      prepareEmail(new FormData(form));
    } finally {
      sending = false;
      submit.disabled = false;
    }
  });
})();

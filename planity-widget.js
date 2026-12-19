(() => {
  "use strict";
  const config = window.SANDRINE_SITE || {};
  const status = document.getElementById("widget-status");
  const container = document.getElementById("planity-widget");
  const key = typeof config.planityWidgetKey === "string" ? config.planityWidgetKey.trim() : "";
  try {
    const url = new URL(config.planityUrl || "");
    if (url.protocol === "https:" && !url.username && !url.password && !url.port &&
        (url.hostname === "planity.com" || url.hostname.endsWith(".planity.com"))) {
      document.getElementById("widget-fallback-link").href = url.href;
      document.getElementById("widget-fallback").hidden = false;
    }
  } catch {}
  if (!key) {
    status.textContent = "Le module Planity n’est pas configuré.";
    return;
  }
  window.planity = { key, primaryColor: "#19353c", appointmentContainer: container };
  const load = (src) => new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  const observer = new MutationObserver(() => {
    if (container.childElementCount) {
      status.hidden = true;
      observer.disconnect();
    }
  });
  observer.observe(container, { childList: true, subtree: true });
  const timeout = setTimeout(() => {
    if (!container.childElementCount) status.textContent = "Le module met du temps à répondre. Utilisez le lien proposé ou contactez Sandrine.";
  }, 15000);
  (async () => {
    try {
      await load("https://d2skjte8udjqxw.cloudfront.net/widget/production/2/polyfills.latest.js");
      await load("https://d2skjte8udjqxw.cloudfront.net/widget/production/2/app.latest.js");
    } catch {
      clearTimeout(timeout);
      observer.disconnect();
      status.hidden = false;
      status.textContent = "Le module Planity est indisponible pour le moment.";
    }
  })();
})();

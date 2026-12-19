// Configuration publique destinée au navigateur. Ne jamais placer de jeton privé ici.
window.SANDRINE_SITE = Object.freeze({
  // Choisir « planity » ou « calendly » après validation avec Sandrine.
  bookingProvider: "planity",
  planityUrl: "",
  // Liens directs facultatifs par catégorie ou par prestation, si Planity les fournit.
  planityServiceUrls: Object.freeze({}),
  planityWidgetKey: "",
  // "link" ouvre Planity directement. "modal" utilise le module si sa clé est disponible.
  planityMode: "link",
  calendlyUrl: "",
  calendlyServiceUrls: Object.freeze({}),
  promotions: Object.freeze([]),
  emailjs: Object.freeze({
    publicKey: "",
    serviceId: "",
    templateId: "",
    fallbackEmail: "sandrine@magnetismegeobiologie.com"
  })
});

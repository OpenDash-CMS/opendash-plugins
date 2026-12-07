// Official OpenDash CMS Plugin (Boa ES2024 script mode, manifest_schema 4).
// Source: https://github.com/OpenDash-CMS/opendash-plugins

function readBannerConfig() {
  const resp = od.settings.get() || {};
  const raw = resp.settings || {};
  const enabled = raw.enabled === undefined ? true : Boolean(raw.enabled);
  const badge = typeof raw.badge_text === "string" ? raw.badge_text.trim() : "Release";
  const message = typeof raw.message === "string" && raw.message.trim()
    ? raw.message.trim()
    : "OpenDash CMS v0.2.1 is now available with Cloud Library templates and signed updates.";
  const ctaLabel = typeof raw.cta_label === "string" ? raw.cta_label.trim() : "";
  const ctaUrl = sanitizeBannerUrl(raw.cta_url);
  const tone = raw.tone === "primary" || raw.tone === "subtle" ? raw.tone : "contrast";
  const position = raw.position === "top" ? "top" : "bottom";
  const dismissible = raw.dismissible === undefined ? true : Boolean(raw.dismissible);
  return {
    enabled: enabled,
    badge: badge,
    message: message,
    ctaLabel: ctaLabel,
    ctaUrl: ctaUrl,
    tone: tone,
    position: position,
    dismissible: dismissible,
  };
}

function sanitizeBannerUrl(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.indexOf("/") === 0 && trimmed.indexOf("//") !== 0) {
    return trimmed;
  }
  if (trimmed.indexOf("https://") === 0 || trimmed.indexOf("http://") === 0) {
    return trimmed;
  }
  return "";
}

od.addFilter("filter:render/footer", (env) => {
  const cfg = readBannerConfig();
  if (!cfg.enabled || !cfg.message) {
    return "";
  }
  const locale = (env && env.payload && env.payload.locale) || (env && env.locale) || "en";
  const revision = Number(od.kv.get("banner_revision") || 1);
  const closeLabel = od.i18n.__("Dismiss announcement", "announcement-bar", locale);

  const badgeHtml = cfg.badge
    ? '<span class="od-ann-badge">' + od.escapeHtml(cfg.badge) + "</span>"
    : "";
  const ctaHtml = cfg.ctaLabel && cfg.ctaUrl
    ? '<a class="od-ann-cta" href="' + od.escapeAttr(cfg.ctaUrl) + '">' + od.escapeHtml(cfg.ctaLabel) + "</a>"
    : "";
  const closeHtml = cfg.dismissible
    ? '<button type="button" class="od-ann-close" data-od-ann-close aria-label="' +
      od.escapeAttr(closeLabel) +
      '">&times;</button>'
    : "";

  const html =
    '<aside class="od-ann-bar od-ann-bar--' +
    od.escapeAttr(cfg.tone) +
    " od-ann-bar--" +
    od.escapeAttr(cfg.position) +
    '" role="region" aria-label="' +
    od.escapeAttr(od.i18n.__("Site Announcement", "announcement-bar", locale)) +
    '" data-od-ann-bar data-od-ann-rev="' +
    od.escapeAttr(String(revision)) +
    '">' +
    '<div class="od-ann-inner">' +
    '<div class="od-ann-copy">' +
    badgeHtml +
    '<p class="od-ann-msg">' +
    od.escapeHtml(cfg.message) +
    "</p>" +
    "</div>" +
    '<div class="od-ann-actions">' +
    ctaHtml +
    closeHtml +
    "</div>" +
    "</div>" +
    "</aside>";

  return {
    html: html,
    styles: ['<link rel="stylesheet" href="/plugins/announcement-bar/assets/announcement-bar.css">'],
    head_scripts: ['<script defer src="/plugins/announcement-bar/assets/announcement-bar.mjs"></script>'],
  };
});

od.addRoute("status", () => {
  const cfg = readBannerConfig();
  const revision = Number(od.kv.get("banner_revision") || 1);
  return {
    status: 200,
    content_type: "application/json",
    json: {
      ok: true,
      plugin: "announcement-bar",
      version: "1.0.0",
      enabled: cfg.enabled,
      tone: cfg.tone,
      position: cfg.position,
      revision: revision,
    },
  };
});

od.addAction("reset_banner_state", () => {
  const nextRevision = Number(od.kv.get("banner_revision") || 1) + 1;
  od.kv.set("banner_revision", nextRevision);
  od.log.info("Announcement bar revision bumped to " + String(nextRevision));
  return { ok: true, revision: nextRevision };
});

// Official OpenDash CMS Plugin (Boa ES2024 script mode, manifest_schema 4).
// Source: https://github.com/OpenDash-CMS/opendash-plugins

function readSeoSettings() {
  const resp = od.settings.get() || {};
  const raw = resp.settings || {};
  const minDesc = Number(raw.min_description_chars);
  const maxDesc = Number(raw.max_description_chars);
  const typesRaw = typeof raw.audit_content_types === "string" && raw.audit_content_types.trim()
    ? raw.audit_content_types
    : "post,page";
  const contentTypes = typesRaw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .slice(0, 12);

  return {
    canonicalOrigin: normalizeOrigin(raw.canonical_origin),
    enforceTrailingSlash: Boolean(raw.enforce_trailing_slash),
    minDescriptionChars: Number.isFinite(minDesc) && minDesc >= 10 ? Math.trunc(minDesc) : 50,
    maxDescriptionChars: Number.isFinite(maxDesc) && maxDesc >= 60 ? Math.trunc(maxDesc) : 160,
    contentTypes: contentTypes.length > 0 ? contentTypes : ["post", "page"],
  };
}

function normalizeOrigin(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  if (trimmed.indexOf("https://") === 0 || trimmed.indexOf("http://") === 0) {
    return trimmed;
  }
  return "";
}

function buildCanonicalPath(typeKey, slug, enforceSlash) {
  const cleanSlug = typeof slug === "string" ? slug.trim().replace(/^\/+|\/+$/g, "") : "";
  if (!cleanSlug) return enforceSlash ? "/" : "";
  if (typeKey === "page") {
    return "/" + cleanSlug + (enforceSlash ? "/" : "");
  }
  if (typeKey === "post") {
    return "/posts/" + cleanSlug + (enforceSlash ? "/" : "");
  }
  return "/" + encodeURIComponent(typeKey) + "/" + cleanSlug + (enforceSlash ? "/" : "");
}

function extractMetaDescription(values) {
  if (!values || typeof values !== "object") return "";
  const candidates = [values.seo_description, values.meta_description, values.excerpt];
  for (let i = 0; i < candidates.length; i++) {
    const v = candidates[i];
    if (typeof v === "string" && v.trim().length > 0) {
      return v.trim();
    }
  }
  return "";
}

function auditSingleEntry(entry, settings) {
  const issues = [];
  const title = typeof entry.title === "string" ? entry.title.trim() : "";
  const slug = typeof entry.slug === "string" ? entry.slug.trim() : "";
  const typeKey = typeof entry.type_key === "string"
    ? entry.type_key
    : (typeof entry.content_type_key === "string" ? entry.content_type_key : "post");
  const values = entry.values && typeof entry.values === "object" ? entry.values : {};
  const desc = extractMetaDescription(values);
  const explicitCanonical = typeof values.canonical_url === "string" ? values.canonical_url.trim() : "";

  if (!title) {
    issues.push("missing_title");
  } else if (title.length > 70) {
    issues.push("title_over_70_chars");
  }

  if (!desc) {
    issues.push("missing_meta_description");
  } else if (desc.length < settings.minDescriptionChars) {
    issues.push("description_too_short");
  } else if (desc.length > settings.maxDescriptionChars) {
    issues.push("description_too_long");
  }

  if (explicitCanonical) {
    if (explicitCanonical.indexOf("https://") !== 0 && explicitCanonical.indexOf("http://") !== 0) {
      issues.push("invalid_canonical_scheme");
    } else if (settings.enforceTrailingSlash && !explicitCanonical.endsWith("/")) {
      issues.push("canonical_missing_trailing_slash");
    }
  } else if (!settings.canonicalOrigin) {
    issues.push("canonical_origin_unset");
  }

  return {
    id: entry.id || entry.entry_id || 0,
    type_key: typeKey,
    slug: slug,
    title: title,
    description_length: desc.length,
    issues: issues,
  };
}

function persistEntryAudit(env, eventName) {
  const payload = env && env.payload ? env.payload : {};
  const typeKey = typeof payload.type_key === "string" ? payload.type_key : "";
  const entryId = Number(payload.entry_id || payload.id || 0);
  if (!typeKey || !entryId) return { ok: false, skipped: true };

  const settings = readSeoSettings();
  const res = od.content.get(typeKey, entryId, env.locale || undefined);
  const entry = res && res.entry ? res.entry : null;
  if (!entry) return { ok: false, missing: true };

  const report = auditSingleEntry(entry, settings);
  report.event = eventName;
  report.audited_at_ms = env.occurred_at_ms || 0;
  od.kv.set("entry_audit:" + typeKey + ":" + String(entryId), report);

  const count = Number(od.kv.get("checks_total") || 0) + 1;
  od.kv.set("checks_total", count);
  if (report.issues.length > 0) {
    od.log.warn(
      "SEO audit findings for " + typeKey + "/" + report.slug + ": " + report.issues.join(", ")
    );
  } else {
    od.log.info("SEO audit passed for " + typeKey + "/" + report.slug);
  }
  return report;
}

function runFullAudit(trigger, occurredAtMs) {
  const settings = readSeoSettings();
  const findings = [];
  let totalChecked = 0;

  for (let i = 0; i < settings.contentTypes.length; i++) {
    const tk = settings.contentTypes[i];
    let listed;
    try {
      listed = od.content.list({
        type_key: tk,
        published_only: true,
        limit: 50,
        offset: 0,
      });
    } catch (_err) {
      continue;
    }
    const items = listed && Array.isArray(listed.items) ? listed.items : [];
    for (let j = 0; j < items.length; j++) {
      totalChecked += 1;
      const itemReport = auditSingleEntry(items[j], settings);
      if (itemReport.issues.length > 0) {
        findings.push(itemReport);
      }
    }
  }

  const summary = {
    trigger: trigger,
    audited_at_ms: occurredAtMs || 0,
    total_checked: totalChecked,
    issue_count: findings.length,
    findings: findings.slice(0, 50),
  };
  od.kv.set("last_audit", summary);
  od.log.info(
    "SEO catalog audit (" + trigger + "): checked=" + totalChecked + ", issues=" + findings.length
  );
  return summary;
}

od.on("content/after_publish", (env) => {
  return persistEntryAudit(env, "content/after_publish");
});

od.on("content/after_save", (env) => {
  return persistEntryAudit(env, "content/after_save");
});

od.addFilter("filter:seo/head", (env) => {
  const payload = env && env.payload ? env.payload : {};
  const values = payload.values && typeof payload.values === "object" ? payload.values : {};
  if (typeof values.canonical_url === "string" && values.canonical_url.trim()) {
    return {};
  }
  const settings = readSeoSettings();
  if (!settings.canonicalOrigin) {
    return {};
  }
  const typeKey = typeof payload.type_key === "string" ? payload.type_key : "post";
  const slug = typeof payload.slug === "string" ? payload.slug : "";
  const relPath = buildCanonicalPath(typeKey, slug, settings.enforceTrailingSlash);
  if (!relPath) {
    return {};
  }
  return {
    canonical_url: settings.canonicalOrigin + relPath,
  };
});

od.addAction("run_seo_audit", (env) => {
  return runFullAudit("manual_action", env && env.occurred_at_ms ? env.occurred_at_ms : 0);
});

od.addRoute("status", () => {
  const lastAudit = od.kv.get("last_audit");
  const checksTotal = Number(od.kv.get("checks_total") || 0);
  const settings = readSeoSettings();
  return {
    status: 200,
    content_type: "application/json",
    json: {
      ok: true,
      plugin: "seo-sitemap-helper",
      version: "1.2.0",
      checks_total: checksTotal,
      canonical_origin_configured: Boolean(settings.canonicalOrigin),
      last_audit: lastAudit || null,
    },
  };
});

od.addRoute("audit-dashboard", (env) => {
  const settings = readSeoSettings();
  const lastAudit = od.kv.get("last_audit");
  const checksTotal = Number(od.kv.get("checks_total") || 0);
  const locale = (env && env.locale) || "en";
  const heading = od.i18n.__("SEO Canonical & Metadata Audit", "seo-sitemap-helper", locale);
  const rowsHtml = lastAudit && Array.isArray(lastAudit.findings) && lastAudit.findings.length > 0
    ? lastAudit.findings
        .map((item) => {
          return (
            "<tr>" +
            "<td>" + od.escapeHtml(item.type_key) + "</td>" +
            "<td><code>" + od.escapeHtml(item.slug) + "</code></td>" +
            "<td>" + od.escapeHtml(item.title) + "</td>" +
            "<td>" + od.escapeHtml(String(item.description_length)) + "</td>" +
            "<td>" + od.escapeHtml((item.issues || []).join(", ")) + "</td>" +
            "</tr>"
          );
        })
        .join("")
    : '<tr><td colspan="5" class="od-seo-empty">' +
      od.escapeHtml(od.i18n.__("No audit findings recorded yet. Run the Canonical & Meta Audit action from Plugins or the Dashboard widget.", "seo-sitemap-helper", locale)) +
      "</td></tr>";

  const html =
    "<!doctype html>" +
    '<html lang="' + od.escapeAttr(locale) + '">' +
    "<head>" +
    '<meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<title>" + od.escapeHtml(heading) + "</title>" +
    '<link rel="stylesheet" href="/plugins/seo-sitemap-helper/assets/seo-audit.css">' +
    "</head>" +
    '<body class="od-seo-body">' +
    '<main class="od-seo-wrap">' +
    '<header class="od-seo-header">' +
    "<h1>" + od.escapeHtml(heading) + "</h1>" +
    '<p class="od-seo-sub">' +
    od.escapeHtml(od.i18n.__("Publish-time canonical URL, title, and meta description verification inside the Boa JS worker.", "seo-sitemap-helper", locale)) +
    "</p>" +
    "</header>" +
    '<section class="od-seo-stats">' +
    '<div class="od-seo-stat"><span class="od-seo-label">Entry Checks</span><strong>' + od.escapeHtml(String(checksTotal)) + "</strong></div>" +
    '<div class="od-seo-stat"><span class="od-seo-label">Last Audit Checked</span><strong>' + od.escapeHtml(String(lastAudit ? lastAudit.total_checked : 0)) + "</strong></div>" +
    '<div class="od-seo-stat"><span class="od-seo-label">Open Findings</span><strong>' + od.escapeHtml(String(lastAudit ? lastAudit.issue_count : 0)) + "</strong></div>" +
    '<div class="od-seo-stat"><span class="od-seo-label">Canonical Origin</span><strong>' + od.escapeHtml(settings.canonicalOrigin || "Site Default") + "</strong></div>" +
    "</section>" +
    '<section class="od-seo-table-wrap">' +
    '<table class="od-seo-table">' +
    "<thead><tr><th>Type</th><th>Slug</th><th>Title</th><th>Desc Chars</th><th>Findings</th></tr></thead>" +
    "<tbody>" + rowsHtml + "</tbody>" +
    "</table>" +
    "</section>" +
    "</main>" +
    "</body>" +
    "</html>";

  return {
    status: 200,
    layout: "standalone",
    content_type: "text/html",
    body: html,
  };
});

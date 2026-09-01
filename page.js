/* ---------------------------------------------------------------------------
 * page.js — shared engine for the designer workflow pages.
 *
 * Each stage is its own page (pending/completed/approved .html + a tiny .js
 * that calls initPage("<id>")). This module renders that page's
 * <arcgis-feature-table> over the electrification_projects layer, filtered
 * by the page's base where-clause (config.pages) AND scoped to the signed-in
 * cartographer (cartography_by = <username>), with per-column filters. Clicking a
 * row opens the map view (map.html?oid=<objectid>).
 * ------------------------------------------------------------------------- */

import esriConfig from "https://js.arcgis.com/4.31/@arcgis/core/config.js";
import FeatureLayer from "https://js.arcgis.com/4.31/@arcgis/core/layers/FeatureLayer.js";
import { ensureSignedIn } from "./oauth.js";

const CFG = window.APP_CONFIG;
const $ = (id) => document.getElementById(id);

let pageId = null;
let page = null; // the config.pages entry for this page
let ctrl = null; // { barEl, chipsEl, tableEl, layer, activeFilters }
let filterField = null;
let baseWhere = null; // page.where scoped to the signed-in user

function pageConfig(id) {
  const p = (CFG.pages || []).find((x) => x.id === id);
  if (!p) throw new Error(`Unknown page "${id}".`);
  return p;
}

function columnsFor() {
  return page.columns || [];
}

/* ------------------------------------------------------------------------ *
 * Table construction
 * ------------------------------------------------------------------------ */

function buildPane() {
  const host = $("pane-" + pageId);

  const body = document.createElement("div");
  body.className = "pane-body";

  const bar = document.createElement("div");
  bar.className = "active-filters";
  bar.hidden = true;

  const label = document.createElement("span");
  label.className = "af-label";
  label.textContent = "Filters:";

  const chips = document.createElement("div");
  chips.className = "filter-chips";

  const clearAll = document.createElement("calcite-button");
  clearAll.className = "clear-all-filters";
  clearAll.setAttribute("appearance", "transparent");
  clearAll.setAttribute("kind", "danger");
  clearAll.setAttribute("scale", "s");
  clearAll.setAttribute("icon-start", "x-circle");
  clearAll.textContent = "Clear all";
  clearAll.addEventListener("click", clearAllFilters);

  bar.append(label, chips, clearAll);

  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  const table = document.createElement("arcgis-feature-table");
  table.setAttribute("hide-selection-column", "");
  table.setAttribute("hide-header", "");
  wrap.appendChild(table);

  body.append(bar, wrap);
  host.appendChild(body);

  ctrl = { barEl: bar, chipsEl: chips, tableEl: table, layer: null, activeFilters: {} };
}

function buildTableTemplate() {
  return {
    columnTemplates: columnsFor().map((c) => {
      const template = {
        type: "field",
        fieldName: c.field,
        label: c.label,
        width: c.width,
        autoWidth: false
      };
      if (c.dateFormat) template.format = { dateFormat: c.dateFormat };
      if (c.filterable !== false) {
        template.menuConfig = {
          items: [
            {
              label: "Filter…",
              iconClass: "esri-icon-filter",
              clickFunction: () => promptFilter(c.field, c.label)
            },
            {
              label: "Clear filter",
              iconClass: "esri-icon-close",
              clickFunction: () => applyFilter(c.field, null)
            }
          ]
        };
      }
      return template;
    })
  };
}

async function initTable(username) {
  // Scope the page's tasks to the signed-in cartographer.
  baseWhere = `${page.where} AND cartography_by = '${username.replace(/'/g, "''")}'`;

  ctrl.layer = new FeatureLayer({
    url: CFG.projectsLayerUrl,
    outFields: ["*"],
    displayField: "project_name",
    definitionExpression: baseWhere
  });
  await ctrl.layer.load();

  ctrl.tableEl.tableTemplate = buildTableTemplate();
  ctrl.tableEl.layer = ctrl.layer;

  ctrl.tableEl.addEventListener("arcgisCellClick", (event) => {
    const oid = objectIdFromCellEvent(event);
    if (oid == null) return;
    const mode = page.readonlyMap ? "readonly" : "full";
    window.location.href = "map.html?oid=" + encodeURIComponent(oid) + "&mode=" + mode;
  });
}

/* ------------------------------------------------------------------------ *
 * Filtering
 * ------------------------------------------------------------------------ */

function promptFilter(field, label) {
  filterField = field;
  const input = $("filter-input");
  $("filter-dialog-heading").textContent = `Filter — ${label}`;
  $("filter-dialog-label").textContent = `"${label}" contains`;
  input.value = ctrl.activeFilters[field] || "";
  $("filter-dialog").open = true;
  requestAnimationFrame(() => input.setFocus && input.setFocus());
}

function wireFilterDialog() {
  const dialog = $("filter-dialog");
  const input = $("filter-input");
  const apply = () => {
    if (filterField) applyFilter(filterField, input.value.trim() || null);
    dialog.open = false;
  };
  $("filter-apply").addEventListener("click", apply);
  $("filter-cancel").addEventListener("click", () => (dialog.open = false));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") apply();
  });
}

function applyFilter(field, value) {
  if (value) ctrl.activeFilters[field] = value;
  else delete ctrl.activeFilters[field];
  syncFilters();
}

function clearAllFilters() {
  Object.keys(ctrl.activeFilters).forEach((f) => delete ctrl.activeFilters[f]);
  syncFilters();
}

function syncFilters() {
  const base = baseWhere;
  const clauses = Object.entries(ctrl.activeFilters).map(
    ([f, v]) => `UPPER(${f}) LIKE UPPER('%${v.replace(/'/g, "''")}%')`
  );
  const filterExpr = clauses.join(" AND ");
  ctrl.layer.definitionExpression = filterExpr ? `(${base}) AND (${filterExpr})` : base;
  renderChips();
}

function renderChips() {
  ctrl.chipsEl.innerHTML = "";
  const entries = Object.entries(ctrl.activeFilters);
  ctrl.barEl.hidden = entries.length === 0;
  entries.forEach(([field, value]) => {
    const col = columnsFor().find((c) => c.field === field);
    const chip = document.createElement("calcite-chip");
    chip.setAttribute("closable", "");
    chip.setAttribute("scale", "s");
    chip.setAttribute("appearance", "outline-fill");
    chip.setAttribute("kind", "brand");
    chip.textContent = `${col ? col.label : field}: ${value}`;
    chip.addEventListener("calciteChipClose", () => applyFilter(field, null));
    ctrl.chipsEl.appendChild(chip);
  });
}

/* ------------------------------------------------------------------------ *
 * Helpers
 * ------------------------------------------------------------------------ */

function objectIdFromCellEvent(event) {
  const d = event.detail || {};
  const feature =
    d.feature || d.graphic || (d.item && d.item.feature) || (d.target && d.target.feature) || null;
  if (feature && feature.attributes) {
    const a = feature.attributes;
    return a.objectid ?? a.OBJECTID ?? a.ObjectId ?? null;
  }
  return d.objectId != null ? d.objectId : null;
}

function alertUser(title, message, kind) {
  $("alert-title").textContent = title;
  $("alert-message").textContent = message;
  const el = $("app-alert");
  el.kind = kind;
  el.open = true;
}

/* ------------------------------------------------------------------------ *
 * Boot
 * ------------------------------------------------------------------------ */

async function boot() {
  try {
    esriConfig.portalUrl = CFG.portalUrl;
    const username = await ensureSignedIn();
    if (!username) throw new Error("Could not determine the signed-in user.");

    await customElements.whenDefined("arcgis-feature-table");
    buildPane();
    wireFilterDialog();
    await initTable(username);
  } catch (err) {
    alertUser("Could not load projects", err.message, "danger");
  } finally {
    $("boot-scrim").hidden = true;
  }
}

/** Entry point each page calls. */
export function initPage(id) {
  pageId = id;
  page = pageConfig(id);
  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
}

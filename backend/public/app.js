/* ================================================================
   FIBER PLANNER — app.js
   ================================================================ */

// ── 1. BASE TILE LAYER DEFINITIONS ───────────────────────────────

const basemaps = {
  Street: L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19,
  }),
  Gray: L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    { attribution: "&copy; OpenStreetMap &copy; CARTO", maxZoom: 19 },
  ),
  Dark: L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    { attribution: "&copy; OpenStreetMap &copy; CARTO", maxZoom: 19 },
  ),
};

// ── 2. MAP INIT ───────────────────────────────────────────────────

const map = L.map("map", {
  center: [1.3521, 103.8198],
  zoom: 11,
  layers: [basemaps.Gray],
});

// ── 3. FIBER LINE COLOURS ─────────────────────────────────────────

const fiberColors = {
  "FIBER-LINE-A": "#e41a1c",
  "FIBER-LINE-B": "#377eb8",
  "FIBER-LINE-C": "#4daf4a",
  "FIBER-LINE-D": "#984ea3",
  "FIBER-LINE-E": "#ff7f00",
  "FIBER-LINE-F": "#ffff33",
  "FIBER-LINE-G": "#a65628",
  "FIBER-LINE-H": "#f781bf",
  "FIBER-LINE-I": "#999999",
  "FIBER-LINE-J": "#66c2a5",
  "FIBER-LINE-K": "#fc8d62",
  "FIBER-LINE-L": "#8da0cb",
};

function darkenColor(hex, factor = 0.6) {
  const r = parseInt(hex.substr(1, 2), 16);
  const g = parseInt(hex.substr(3, 2), 16);
  const b = parseInt(hex.substr(5, 2), 16);
  return `rgb(${Math.floor(r * factor)},${Math.floor(g * factor)},${Math.floor(b * factor)})`;
}

// ── 4. LAYER REGISTRIES (populated during initialize) ─────────────
//
//  manholeLayerMap  : { manholeId  (string) → { layer: L.CircleMarker, feature } }
//  segmentLayerMap  : { segmentId  (string) → { layer: L.Path,         feature, lineName } }
//
// These are the single source of truth for the search/highlight system.

const manholeLayerMap = {};
const segmentLayerMap = {};

const overlays = {};

// ── 5. HIGHLIGHT STATE ────────────────────────────────────────────
//
// Only one feature is ever highlighted at a time.
// clearHighlight() restores original style + removes glow class.

let activeHighlight = null; // { layer, glowClass, originalStyle, type }

function clearHighlight() {
  if (!activeHighlight) return;

  const { layer, glowClass, originalStyle, type } = activeHighlight;

  // Remove glow CSS
  const el = layer.getElement();
  if (el) el.classList.remove(glowClass);

  // Restore Leaflet style
  if (type === "manhole") {
    layer.setStyle(originalStyle);
    layer.setRadius(originalStyle.radius);
  } else {
    layer.setStyle(originalStyle);
  }

  activeHighlight = null;
}

/**
 * Apply a glowing highlight to a layer.
 *
 * @param {L.CircleMarker|L.Path} layer  - the Leaflet layer to highlight
 * @param {"manhole"|"segment"}   type   - controls glow colour + style
 * @param {object}                originalStyle - saved style to restore later
 */
function applyHighlight(layer, type, originalStyle) {
  clearHighlight();

  if (type === "manhole") {
    layer.setStyle({
      fillColor: "#facc15",
      color: "#f97316",
      weight: 3,
      fillOpacity: 1,
    });
    layer.setRadius(13);
  } else {
    layer.setStyle({
      color: "#c084fc",
      weight: 9,
      opacity: 1,
    });
  }

  const glowClass = type === "manhole" ? "glow-manhole" : "glow-segment";
  const el = layer.getElement();
  if (el) el.classList.add(glowClass);

  activeHighlight = { layer, glowClass, originalStyle, type };
}

// ── 6. BASEMAP SWITCHER CONTROL ───────────────────────────────────

const BasemapControl = L.Control.extend({
  options: { position: "bottomleft" },

  onAdd() {
    const container = L.DomUtil.create("div", "basemap-control leaflet-bar");
    L.DomEvent.disableClickPropagation(container);
    L.DomEvent.disableScrollPropagation(container);

    const title = L.DomUtil.create("strong", "", container);
    title.textContent = "Basemap";

    let activeBtn = null;

    Object.keys(basemaps).forEach((name) => {
      const btn = L.DomUtil.create("button", "basemap-btn", container);
      btn.textContent = name;
      btn.type = "button";

      if (name === "Gray") {
        btn.classList.add("active");
        activeBtn = btn;
      }

      L.DomEvent.on(btn, "click", () => {
        Object.values(basemaps).forEach((l) => {
          if (map.hasLayer(l)) map.removeLayer(l);
        });
        map.addLayer(basemaps[name]);
        if (activeBtn) activeBtn.classList.remove("active");
        btn.classList.add("active");
        activeBtn = btn;
      });
    });

    return container;
  },
});

new BasemapControl().addTo(map);

// ── 7. SEARCH CONTROL ─────────────────────────────────────────────

const SearchControl = L.Control.extend({
  options: { position: "topright" },

  onAdd() {
    const container = L.DomUtil.create("div", "search-control leaflet-bar");
    L.DomEvent.disableClickPropagation(container);
    L.DomEvent.disableScrollPropagation(container);

    // Title
    const title = L.DomUtil.create("strong", "", container);
    title.textContent = "Search";

    // Type toggle  (Manhole | Segment)
    const typeRow = L.DomUtil.create("div", "search-type-row", container);

    const btnManhole = L.DomUtil.create(
      "button",
      "search-type-btn active",
      typeRow,
    );
    btnManhole.textContent = "Manhole";
    btnManhole.type = "button";

    const btnSegment = L.DomUtil.create("button", "search-type-btn", typeRow);
    btnSegment.textContent = "Segment";
    btnSegment.type = "button";

    let searchType = "manhole"; // default

    L.DomEvent.on(btnManhole, "click", () => {
      searchType = "manhole";
      btnManhole.classList.add("active");
      btnSegment.classList.remove("active");
      input.placeholder = "Manhole ID…";
      setStatus("", "");
    });

    L.DomEvent.on(btnSegment, "click", () => {
      searchType = "segment";
      btnSegment.classList.add("active");
      btnManhole.classList.remove("active");
      input.placeholder = "Segment ID…";
      setStatus("", "");
    });

    // Input + Search button
    const inputRow = L.DomUtil.create("div", "search-input-row", container);

    const input = L.DomUtil.create("input", "search-input", inputRow);
    input.type = "text";
    input.placeholder = "Manhole ID…";

    const searchBtn = L.DomUtil.create("button", "search-btn", inputRow);
    searchBtn.textContent = "→";
    searchBtn.type = "button";
    searchBtn.title = "Search";

    // Status line
    const statusEl = L.DomUtil.create("div", "search-status", container);

    function setStatus(msg, state) {
      statusEl.textContent = msg;
      statusEl.className = "search-status" + (state ? ` ${state}` : "");
    }

    // ── Search handler ──────────────────────────────────────────

    function doSearch() {
      const rawId = input.value.trim();
      if (!rawId) return;

      clearHighlight();
      setStatus("Searching…", "loading");

      if (searchType === "manhole") {
        const entry = manholeLayerMap[rawId];

        if (!entry) {
          setStatus(`Manhole "${rawId}" not found.`, "notfound");
          return;
        }

        const { layer, feature } = entry;

        // Snapshot original style before we overwrite it
        const opts = layer.options;
        const originalStyle = {
          fillColor: opts.fillColor,
          color: opts.color,
          weight: opts.weight,
          fillOpacity: opts.fillOpacity,
          radius: opts.radius,
        };

        applyHighlight(layer, "manhole", originalStyle);

        // Pan + zoom to the manhole
        map.setView(layer.getLatLng(), Math.max(map.getZoom(), 15), {
          animate: true,
        });

        setStatus(`✓ Manhole ${feature.properties.code || rawId}`, "found");
      } else {
        // segment
        const entry = segmentLayerMap[rawId];

        if (!entry) {
          setStatus(`Segment "${rawId}" not found.`, "notfound");
          return;
        }

        const { layer, lineName } = entry;

        const opts = layer.options;
        const originalStyle = {
          color: opts.color || fiberColors[lineName],
          weight: opts.weight || 5,
          opacity: opts.opacity || 1,
        };

        applyHighlight(layer, "segment", originalStyle);

        // Fit map to the segment bounds
        map.fitBounds(layer.getBounds(), { padding: [60, 60], animate: true });

        setStatus(`✓ Segment ${rawId} (${lineName})`, "found");
      }
    }

    L.DomEvent.on(searchBtn, "click", doSearch);

    // Allow Enter key inside the input
    L.DomEvent.on(input, "keydown", (e) => {
      if (e.key === "Enter") doSearch();
    });

    // Clicking the map clears the highlight
    map.on("click", () => {
      clearHighlight();
      setStatus("", "");
    });

    return container;
  },
});

new SearchControl().addTo(map);

// ── 8. DRAW CONTROL ───────────────────────────────────────────────

const drawnItems = new L.FeatureGroup().addTo(map);

const drawControl = new L.Control.Draw({
  position: "bottomright",
  edit: {
    featureGroup: drawnItems,
    edit: true,
    remove: true,
  },
  draw: {
    polyline: {
      shapeOptions: {
        color: "#2563eb",
        weight: 3,
        opacity: 0.9,
        dashArray: "8 6",
      },
      showLength: true,
      metric: true,
    },
    polygon: false,
    rectangle: false,
    circle: false,
    circlemarker: false,
    marker: false,
  },
});

map.addControl(drawControl);

// ── 9. DRAWN-LINES SIDEBAR ────────────────────────────────────────

const PALETTE = [
  "#2563eb",
  "#e41a1c",
  "#4daf4a",
  "#ff7f00",
  "#984ea3",
  "#a65628",
  "#f781bf",
  "#66c2a5",
];

// Building marker icon — rendered as a tinted div with an SVG building glyph
function makeBuildingIcon(color) {
  return L.divIcon({
    className: "", // suppress Leaflet's default white square
    html: `
      <div style="
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: ${color};
        border: 2px solid rgba(0,0,0,0.45);
        border-radius: 6px 6px 6px 0;
        box-shadow: 0 2px 6px rgba(0,0,0,0.35);
        transform: rotate(0deg);
      ">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18"
             viewBox="0 0 24 24" fill="white">
          <path d="M3 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v4h4a1 1 0 0 1 1 1v11H3z
                   M5 19h2v-2H5v2zm0-4h2v-2H5v2zm0-4h2V9H5v2zm4 8h2v-2H9v2zm0-4h2v-2H9v2z
                   M9 9H7V7H9v2zm6 10h2v-2h-2v2zm0-4h2v-2h-2v2z"/>
        </svg>
      </div>`,
    iconSize: [32, 32],
    iconAnchor: [0, 32], // tip of the bottom-left corner sits on the start point
    popupAnchor: [16, -32],
  });
}

let drawnLineCounter = 0;
let paletteIndex = 0;

const drawnLineRegistry = {};

const panel = document.getElementById("drawn-lines-panel");
const listEl = document.getElementById("drawn-lines-list");
const clearAllBtn = document.getElementById("clear-all-btn");

function refreshPanel() {
  const count = Object.keys(drawnLineRegistry).length;
  panel.style.display = count > 0 ? "block" : "none";
  listEl.innerHTML = "";

  Object.entries(drawnLineRegistry).forEach(([id, entry]) => {
    const item = document.createElement("div");
    item.className = "drawn-line-item";

    const swatch = document.createElement("div");
    swatch.className = "swatch";
    swatch.style.background = entry.color;

    const label = document.createElement("span");
    label.className = "label";
    label.textContent = entry.label;

    const delBtn = document.createElement("button");
    delBtn.className = "del-btn";
    delBtn.title = "Remove";
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      drawnItems.removeLayer(entry.layer);
      if (entry.marker) drawnItems.removeLayer(entry.marker);
      delete drawnLineRegistry[id];
      refreshPanel();
    });

    item.addEventListener("click", () => {
      map.fitBounds(entry.layer.getBounds(), { padding: [40, 40] });
    });

    item.appendChild(swatch);
    item.appendChild(label);
    item.appendChild(delBtn);
    listEl.appendChild(item);
  });
}

clearAllBtn.addEventListener("click", () => {
  drawnItems.clearLayers(); // removes lines AND markers (all are in drawnItems)
  Object.keys(drawnLineRegistry).forEach((k) => delete drawnLineRegistry[k]);
  refreshPanel();
});

map.on(L.Draw.Event.CREATED, (e) => {
  const layer = e.layer;
  drawnLineCounter += 1;
  const id = `line-${drawnLineCounter}`;
  const color = PALETTE[paletteIndex % PALETTE.length];
  paletteIndex += 1;

  layer.setStyle({ color, weight: 3, opacity: 0.9, dashArray: "8 6" });
  drawnItems.addLayer(layer);

  const label = `Line ${drawnLineCounter}`;
  layer.bindPopup(`<b>${label}</b>`);

  // ── Building marker at the line's start point ─────────────────
  const latlngs = layer.getLatLngs();
  const startLatLng = Array.isArray(latlngs[0]) ? latlngs[0][0] : latlngs[0];

  const buildingMarker = L.marker(startLatLng, {
    icon: makeBuildingIcon(color),
    draggable: false,
    interactive: true,
  });

  buildingMarker.bindPopup(`
    <div style="min-width:160px">
      <b>📍 Start — ${label}</b><br/>
      <span style="font-size:11px;color:#666">
        ${startLatLng.lat.toFixed(5)}, ${startLatLng.lng.toFixed(5)}
      </span>
    </div>
  `);

  drawnItems.addLayer(buildingMarker);

  drawnLineRegistry[id] = { layer, marker: buildingMarker, color, label };

  refreshPanel();
});

map.on(L.Draw.Event.EDITED, () => refreshPanel());
map.on(L.Draw.Event.DELETED, (e) => {
  e.layers.eachLayer((layer) => {
    const entry = Object.entries(drawnLineRegistry).find(
      ([, v]) => v.layer === layer,
    );
    if (entry) {
      const [id, val] = entry;
      if (val.marker) drawnItems.removeLayer(val.marker);
      delete drawnLineRegistry[id];
    }
  });
  refreshPanel();
});

// ── 10. NETWORK DATA INITIALIZATION ──────────────────────────────

async function initialize() {
  /* ── Fiber Lines ── */

  const fiberResponse = await fetch("/api/fiber-lines");
  const fiberGeojson = await fiberResponse.json();

  const groupedLines = {};
  const manholeUsage = {};

  fiberGeojson.features.forEach((feature) => {
    const lineName = feature.properties.line_name;
    if (!groupedLines[lineName]) groupedLines[lineName] = [];
    groupedLines[lineName].push(feature);
  });

  Object.keys(groupedLines).forEach((lineName) => {
    const layer = L.geoJSON(groupedLines[lineName], {
      style: { color: fiberColors[lineName], weight: 5 },

      onEachFeature: (feature, layer) => {
        // ─── Register segment for search ──────────────────────
        const segmentId = String(feature.properties.segment_id);
        segmentLayerMap[segmentId] = { layer, feature, lineName };
        // ──────────────────────────────────────────────────────

        layer.on("click", async () => {
          const response = await fetch(`/api/network/segment/${segmentId}`);
          const data = await response.json();

          L.popup()
            .setLatLng(layer.getBounds().getCenter())
            .setContent(
              `
              <div style="min-width:240px">
                <h3 style="margin-top:0">Fiber Segment</h3>
                <b>Fiber Line:</b> ${data.line_name}<br/><br/>
                <b>Segment ID:</b> ${data.segment_id}<br/><br/>
                <b>Path:</b> ${data.start_manhole} ⇄ ${data.end_manhole}<br/><br/>
                <b>Owner:</b> ${data.owner}<br/><br/>
                <b>Status:</b> ${data.status}
              </div>
            `,
            )
            .openOn(map);
        });
      },
    });

    layer.addTo(map);
    overlays[lineName] = layer;
  });

  /* ── Manhole relationship ── */

  fiberGeojson.features.forEach((feature) => {
    const lineName = feature.properties.line_name;
    feature.geometry.coordinates.forEach((coord) => {
      const key = `${coord[0]},${coord[1]}`;
      if (!manholeUsage[key]) manholeUsage[key] = new Set();
      manholeUsage[key].add(lineName);
    });
  });

  /* ── Manholes ── */

  const mhResponse = await fetch("/api/manholes");
  const mhGeojson = await mhResponse.json();

  const manholeLayer = L.geoJSON(mhGeojson, {
    pointToLayer: (feature, latlng) => {
      const key = `${feature.geometry.coordinates[0]},${feature.geometry.coordinates[1]}`;
      const lines = manholeUsage[key] ? Array.from(manholeUsage[key]) : [];

      let fillColor = "#555";
      let outlineColor = "#000";

      if (lines.length === 1) {
        fillColor = darkenColor(fiberColors[lines[0]]);
        outlineColor = fillColor;
      }
      if (lines.length >= 2) {
        fillColor = "#ffffff";
        outlineColor = "#000000";
      }

      return L.circleMarker(latlng, {
        radius: 6,
        fillColor,
        color: outlineColor,
        weight: 2,
        fillOpacity: 1,
      });
    },

    onEachFeature: (feature, layer) => {
      // ─── Register manhole for search ──────────────────────────
      const manholeId = String(feature.properties.id);
      manholeLayerMap[manholeId] = { layer, feature };
      // ──────────────────────────────────────────────────────────

      layer.on("click", async () => {
        const response = await fetch(`/api/network/manhole/${manholeId}`);
        const edges = await response.json();

        const grouped = {};
        edges.forEach((edge) => {
          if (!grouped[edge.line_name]) grouped[edge.line_name] = [];
          grouped[edge.line_name].push(edge);
        });

        let html = `<div style="min-width:280px"><h3 style="margin-top:0">${feature.properties.code}</h3>`;

        Object.keys(grouped).forEach((line) => {
          html += `<div style="margin-bottom:12px;padding:8px;border:1px solid #ccc;border-radius:6px;">`;
          html += `<b>${line}</b><br/><br/>`;
          grouped[line].forEach((edge) => {
            html += `${edge.start_manhole} ⇄ ${edge.end_manhole}, Status: ${edge.status.toUpperCase()}<br/>`;
          });
          html += `</div>`;
        });

        html += `</div>`;

        L.popup().setLatLng(layer.getLatLng()).setContent(html).openOn(map);
      });
    },
  });

  manholeLayer.addTo(map);
  overlays["Manholes"] = manholeLayer;

  /* ── Datacenters ── */

  const dcResponse = await fetch("/api/datacenters");
  const dcGeojson = await dcResponse.json();

  const datacenterLayer = L.geoJSON(dcGeojson, {
    pointToLayer: (feature, latlng) =>
      L.circleMarker(latlng, {
        radius: 10,
        fillColor: "#ff0000",
        color: "#000000",
        weight: 2,
        fillOpacity: 1,
      }),

    onEachFeature: (feature, layer) => {
      layer.bindPopup(`<b>${feature.properties.name}</b>`);
    },
  });

  datacenterLayer.addTo(map);
  overlays["Datacenters"] = datacenterLayer;

  /* ── Layer toggle control ── */
  L.control.layers(null, overlays).addTo(map);
}

initialize();

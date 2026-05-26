/* ================================================================
   FIBER PLANNER — app.js
   ================================================================ */

// ── 1. BASE TILE LAYER DEFINITIONS ──────────────────────────────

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

// ── 2. MAP INIT — start with Gray as default ─────────────────────

const map = L.map("map", {
  center: [1.3521, 103.8198],
  zoom: 11,
  layers: [basemaps.Gray], // active basemap on load
});

// ── 3. FIBER LINE COLOURS ────────────────────────────────────────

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

// ── 4. OVERLAY REGISTRY (fiber lines, manholes, datacenters) ─────

const overlays = {};

// ── 5. BASEMAP SWITCHER CONTROL ──────────────────────────────────

const BasemapControl = L.Control.extend({
  options: { position: "topleft" },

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

      // Mark the starting basemap as active
      if (name === "Gray") {
        btn.classList.add("active");
        activeBtn = btn;
      }

      L.DomEvent.on(btn, "click", () => {
        // Swap tile layers
        Object.values(basemaps).forEach((layer) => {
          if (map.hasLayer(layer)) map.removeLayer(layer);
        });
        map.addLayer(basemaps[name]);

        // Update button states
        if (activeBtn) activeBtn.classList.remove("active");
        btn.classList.add("active");
        activeBtn = btn;
      });
    });

    return container;
  },
});

new BasemapControl().addTo(map);

// ── 6. DRAW CONTROL ──────────────────────────────────────────────

// FeatureGroup that receives everything Leaflet-Draw creates
const drawnItems = new L.FeatureGroup().addTo(map);

const drawControl = new L.Control.Draw({
  position: "topleft",
  edit: {
    featureGroup: drawnItems, // required — lets Edit/Delete work
    edit: true,
    remove: true,
  },
  draw: {
    // Enable only polyline drawing; disable the rest
    polyline: {
      shapeOptions: {
        color: "#2563eb",
        weight: 3,
        opacity: 0.9,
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

// ── 7. DRAWN-LINES SIDEBAR ────────────────────────────────────────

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

let drawnLineCounter = 0;
let paletteIndex = 0;

// { id → { layer, color, label } }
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
      delete drawnLineRegistry[id];
      refreshPanel();
    });

    // Click row → pan to line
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
  drawnItems.clearLayers();
  Object.keys(drawnLineRegistry).forEach((k) => delete drawnLineRegistry[k]);
  refreshPanel();
});

// ── 8. REACT TO DRAW EVENTS ───────────────────────────────────────

map.on(L.Draw.Event.CREATED, (e) => {
  const layer = e.layer;

  drawnLineCounter += 1;
  const id = `line-${drawnLineCounter}`;
  const color = PALETTE[paletteIndex % PALETTE.length];
  paletteIndex += 1;

  // Apply chosen palette colour to the new polyline
  layer.setStyle({ color, weight: 3, opacity: 0.9 });
  drawnItems.addLayer(layer);

  const label = `Line ${drawnLineCounter}`;
  drawnLineRegistry[id] = { layer, color, label };

  // Bind a simple popup to the line itself
  layer.bindPopup(`<b>${label}</b>`);

  refreshPanel();
});

// When the user finishes an edit session, re-sync the panel
map.on(L.Draw.Event.EDITED, () => refreshPanel());

// When the user deletes via the toolbar
map.on(L.Draw.Event.DELETED, (e) => {
  e.layers.eachLayer((layer) => {
    const entry = Object.entries(drawnLineRegistry).find(
      ([, v]) => v.layer === layer,
    );
    if (entry) delete drawnLineRegistry[entry[0]];
  });
  refreshPanel();
});

// ── 9. NETWORK DATA INITIALIZATION ───────────────────────────────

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
        layer.on("click", async () => {
          const segmentId = feature.properties.segment_id;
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
      layer.on("click", async () => {
        const manholeId = feature.properties.id;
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

  /* ── Layer control (fiber lines + manholes + datacenters) ── */
  L.control.layers(null, overlays).addTo(map);
}

initialize();

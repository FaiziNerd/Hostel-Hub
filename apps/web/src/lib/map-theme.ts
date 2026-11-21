import { getVersion, setWorkerUrl, type MapLibreMap } from "maplibre-gl";

/**
 * MapLibre computes its worker URL at runtime, which the bundler can't follow.
 * scripts/copy-maplibre-worker.mjs copies the worker to public/vendor (runs
 * before dev/build); point MapLibre at that copy. Call before creating a map.
 */
export function configureMapWorker() {
  setWorkerUrl(`/vendor/maplibre-gl-worker-${getVersion()}.mjs`);
}

/**
 * Basemap: OpenFreeMap's light "positron" vector style (free, no API key,
 * commercial use allowed; attribution is shown by the map). We recolour a
 * few layers at runtime to sit in Hostel Hub's palette: off-white canvas,
 * soft green parks, light blue water, white roads, spaced uppercase labels.
 */
export const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

/** Shown behind the canvas while tiles load (matches --color-canvas). */
export const MAP_BACKGROUND = "#f0f6f2";

type PaintProperty = Parameters<MapLibreMap["setPaintProperty"]>[1];

const paint: Array<[layer: string, property: PaintProperty, value: string | number]> = [
  ["background", "background-color", MAP_BACKGROUND],
  ["landuse_residential", "fill-color", "#e9efea"],
  ["park", "fill-color", "#d3e9d8"],
  ["landcover_wood", "fill-color", "#d9ebdd"],
  ["water", "fill-color", "#c8dee8"],
  ["waterway", "line-color", "#b6d3e0"],
  ["building", "fill-color", "#e3e9e4"],
  ["building", "fill-outline-color", "#d6ddd8"],
  ["highway_path", "line-color", "#e4ebe6"],
  ["highway_minor", "line-color", "#ffffff"],
  ["highway_major_casing", "line-color", "#d5ddd7"],
  ["highway_major_inner", "line-color", "#ffffff"],
  ["highway_motorway_casing", "line-color", "#cfd8d2"],
  ["highway-name-minor", "text-color", "#7d8c84"],
  ["highway-name-major", "text-color", "#6a7f75"],
  ["water_name_point_label", "text-color", "#4f7d92"],
  ["water_name_line_label", "text-color", "#4f7d92"],
];

const areaLabels = ["label_other", "label_village"];
const cityLabels = ["label_town", "label_city", "label_city_capital"];

function set(map: MapLibreMap, layer: string, run: () => void) {
  // Guard every tweak: if OpenFreeMap renames a layer, the map still renders.
  if (map.getLayer(layer)) run();
}

export function applyMapTheme(map: MapLibreMap) {
  for (const [layer, property, value] of paint) {
    set(map, layer, () => map.setPaintProperty(layer, property, value));
  }
  for (const layer of [...areaLabels, ...cityLabels]) {
    const city = cityLabels.includes(layer);
    set(map, layer, () => {
      map.setPaintProperty(layer, "text-color", city ? "#10281d" : "#587065");
      map.setPaintProperty(layer, "text-halo-color", MAP_BACKGROUND);
      map.setLayoutProperty(layer, "text-transform", "uppercase");
      map.setLayoutProperty(layer, "text-letter-spacing", city ? 0.18 : 0.1);
    });
  }
}

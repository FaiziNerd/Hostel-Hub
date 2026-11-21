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
 * Basemap: OpenFreeMap's dark vector style (free, no API key, commercial use
 * allowed; attribution is shown by the map). We recolour a few layers at
 * runtime so it reads like a night map in Hostel Hub's greens: green parks,
 * blue-grey water, quiet roads and spaced-out uppercase area labels.
 */
export const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/dark";

/** Shown behind the canvas while tiles load, so there's no white flash. */
export const MAP_BACKGROUND = "#101412";

type PaintProperty = Parameters<MapLibreMap["setPaintProperty"]>[1];

const paint: Array<[layer: string, property: PaintProperty, value: string | number]> = [
  ["background", "background-color", MAP_BACKGROUND],
  ["landuse_residential", "fill-color", "#141a17"],
  ["landcover_wood", "fill-color", "#173022"],
  ["landuse_park", "fill-color", "#1b3a28"],
  ["water", "fill-color", "#132a36"],
  ["waterway", "line-color", "#17323f"],
  ["building", "fill-color", "#161c19"],
  ["building", "fill-outline-color", "#1e2622"],
  ["highway_path", "line-color", "#1d2421"],
  ["highway_minor", "line-color", "#252c29"],
  ["highway_major_subtle", "line-color", "#353e39"],
  ["highway_motorway_subtle", "line-color", "#414b45"],
  ["highway_name_other", "text-color", "#5d6863"],
  ["water_name", "text-color", "#4f7385"],
  ["water_name", "text-halo-color", "#0c0f0d"],
];

const areaLabels = ["place_other", "place_suburb", "place_village"];
const cityLabels = ["place_town", "place_city", "place_city_large"];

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
      map.setPaintProperty(layer, "text-color", city ? "#c9d3cd" : "#8a978f");
      map.setPaintProperty(layer, "text-halo-color", "#0c0f0d");
      map.setLayoutProperty(layer, "text-transform", "uppercase");
      map.setLayoutProperty(layer, "text-letter-spacing", city ? 0.18 : 0.1);
    });
  }
}

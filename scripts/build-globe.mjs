// Builds public/outside/globe.json for the Places globe (components/Places.tsx)
// from the world-atlas / us-atlas packages and content/places.json. Runs before
// dev and build, so editing places.json is enough. Coordinates are rounded to
// 0.01° (about 1 km), which is plenty for a globe a few hundred pixels wide.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { feature, mesh } from "topojson-client";
import { geoArea, geoBounds, geoCentroid, geoDistance } from "d3-geo";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const places = read("../content/places.json");
const land110 = read("../node_modules/world-atlas/land-110m.json");
const world110 = read("../node_modules/world-atlas/countries-110m.json");
const world50 = read("../node_modules/world-atlas/countries-50m.json");
const us = read("../node_modules/us-atlas/states-10m.json");

const r = (n) => Math.round(n * 100) / 100;
// round, and drop points within q degrees of the last one kept (the ring's last
// point always stays, so rings close). At the zoom that shows a place, a pixel is
// roughly 0.03° (small countries) to 0.1° (the US), so q stays under that.
let q = 0.01;
const ring = (pts) => {
  const out = [];
  pts.forEach(([x, y], i) => {
    const p = [r(x), r(y)];
    const last = out[out.length - 1];
    if (!last || i === pts.length - 1 ? !last || last[0] !== p[0] || last[1] !== p[1] : Math.abs(p[0] - last[0]) >= q || Math.abs(p[1] - last[1]) >= q) out.push(p);
  });
  return out;
};
const geom = (g) => {
  if (g.type === "Polygon") return { type: g.type, coordinates: g.coordinates.map(ring).filter((x) => x.length > 3) };
  if (g.type === "MultiPolygon")
    return { type: g.type, coordinates: g.coordinates.map((p) => p.map(ring).filter((x) => x.length > 3)).filter((p) => p.length) };
  if (g.type === "MultiLineString") return { type: g.type, coordinates: g.coordinates.map(ring).filter((x) => x.length > 1) };
  if (g.type === "LineString") return { type: g.type, coordinates: ring(g.coordinates) };
  throw new Error(g.type);
};

const countries50 = feature(world50, world50.objects.countries).features;
const countries110 = feature(world110, world110.objects.countries).features;
const states = feature(us, us.objects.states).features;

const main = (g) => {
  const polys = g.type === "MultiPolygon" ? g.coordinates.map((c) => ({ type: "Polygon", coordinates: c })) : [g];
  return polys.reduce((a, b) => (geoArea(b) > geoArea(a) ? b : a));
};

// only the parts of a country within ~15° of its largest piece: France without
// French Guiana, Chile without Easter Island (being in Paris isn't being in Cayenne)
const near = (g) => {
  if (g.type !== "MultiPolygon") return g;
  const c = geoCentroid(main(g));
  const keep = g.coordinates.filter((p) => geoDistance(geoCentroid({ type: "Polygon", coordinates: p }), c) < 0.26);
  return { type: "MultiPolygon", coordinates: keep };
};

const out = {
  land: geom(feature(land110, land110.objects.land).features[0].geometry),
  borders: geom(mesh(world110, world110.objects.countries, (a, b) => a !== b)),
  countries: Object.fromEntries(
    places.countries.map((c) => {
      const f = countries50.find((x) => x.id === c.id);
      if (!f) throw new Error(`no country ${c.id} (${c.name}) in world-atlas`);
      // big countries use the coarser 110m outline (the same one the land is drawn
      // from, so the edges agree); small ones keep 50m detail
      const [[x0, y0], [x1, y1]] = geoBounds(main(f.geometry));
      const coarse = Math.max(x1 - x0, y1 - y0) > 7 && countries110.find((x) => x.id === c.id);
      const x = geom(near((coarse || f).geometry));
      return [c.id, x.coordinates.length ? x : null]; // too small to outline: its dot stands in
    }),
  ),
};
q = 0.05;
out.stateBorders = geom(mesh(us, us.objects.states, (a, b) => a !== b));
const stateRaw = Object.fromEntries(
  places.states.list.map((s) => {
    const f = states.find((x) => x.id === s.fips);
    if (!f) throw new Error(`no state ${s.fips} (${s.name}) in us-atlas`);
    return [s.fips, f.geometry];
  }),
);
// a state too small for the grid (D.C.) keeps no outline: its dot stands in
out.states = Object.fromEntries(
  Object.entries(stateRaw).map(([fips, g]) => {
    const x = geom(g);
    return [fips, x.coordinates.length ? x : null];
  }),
);

// Where the globe looks for each place: the center of its largest piece (so France
// isn't pulled toward French Guiana, or Chile toward Easter Island) and a zoom that
// fits that piece with its neighbors around it. Places under ~1.2° across also get
// a dot, so they can be seen at all (Vatican City, Luxembourg, Washington, D.C.).
const frame = (g) => {
  const m = main(g);
  const [lon, lat] = geoCentroid(m);
  const [[x0, y0], [x1, y1]] = geoBounds(m);
  const span = Math.max(y1 - y0, ((x1 - x0 + 360) % 360) * Math.cos((lat * Math.PI) / 180));
  return { lon: r(lon), lat: r(lat), span };
};
out.views = {};
out.dots = {};
for (const c of places.countries) {
  const id = c.id;
  const g = countries50.find((x) => x.id === id).geometry;
  const f = frame(g);
  out.views[id] = [f.lon, f.lat, r(Math.min(9, Math.max(1.2, 57 / (f.span * 2.6))))];
  if (f.span < 1.2) out.dots[id] = [f.lon, f.lat];
}
for (const [fips, g] of Object.entries(stateRaw)) {
  const f = frame(g);
  if (f.span < 1.2) out.dots[`us-${fips}`] = [f.lon, f.lat];
}

mkdirSync(new URL("../public/outside/", import.meta.url), { recursive: true });
const json = JSON.stringify(out);
writeFileSync(new URL("../public/outside/globe.json", import.meta.url), json);
console.log(`globe.json: ${(json.length / 1024).toFixed(0)} KB, ${places.countries.length} countries, ${places.states.list.length} states`);

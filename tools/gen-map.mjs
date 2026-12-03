// Generates tools/map.json (country outlines, pins, flight arcs) for the Places map.
// Setup: npm i --no-save world-atlas@2 topojson-client@3 d3-geo@3 && node tools/gen-map.mjs
import fs from 'fs';
import {feature, mesh} from 'topojson-client';
import {geoNaturalEarth1, geoPath} from 'd3-geo';
const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-110m.json','utf8'));
const countries = feature(topo, topo.objects.countries).features;
const W=960,H=500;
const proj = geoNaturalEarth1().fitExtent([[8,8],[W-8,H-8]], {type:'Sphere'});
const path = geoPath(proj).digits ? geoPath(proj).digits(1) : geoPath(proj);
const want = {'United Kingdom':'uk','Australia':'au','Switzerland':'ch','Netherlands':'nl','Israel':'il','Lithuania':'lt','South Africa':'za'};
const found = {};
let land = '';
for (const f of countries) {
  const n = f.properties.name;
  if (want[n]) { found[want[n]] = path(f); }
  else land += path(f);
}
console.log('found', Object.keys(found), 'missing', Object.values(want).filter(k=>!found[k]));
const pins = {
  uk:[-0.12,51.5], au:[144.96,-37.81], ch:[8.54,47.38], nl:[4.48,51.92],
  il:[34.84,32.16], lt:[25.28,54.69], za:[28.05,-26.2], mu:[57.55,-20.35]
};
const out = {W,H,land,countries:found,pins:{},arcs:{}};
for (const [k,v] of Object.entries(pins)) { const [x,y]=proj(v); out.pins[k]=[+x.toFixed(1),+y.toFixed(1)]; }
for (const k of Object.keys(pins)) if (k!=='ch') out.arcs[k]=path({type:'LineString',coordinates:[pins.ch,pins[k]]});
out.sphere = path({type:'Sphere'});
fs.writeFileSync('tools/map.json', JSON.stringify(out));
console.log('land chars', land.length, out.pins);
